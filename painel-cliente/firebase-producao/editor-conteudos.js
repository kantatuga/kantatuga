import {ref,onValue,update} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js';

const countLine=/^(?:\+?\s*\d+(?:(?:[.,]|\s)\d{3})*\s+m[uú]sicas?(?:\s+(?:no catálogo (?:interno|externo)|no total|disponíveis?))?|catálogo\s+(?:interno|externo)\s*:\s*\d+(?:(?:[.,]|\s)\d{3})*)[.!\s]*$/iu;
const hasManualCount=value=>typeof value==='string'&&value.split('•').some(line=>countLine.test(line.trim()));
const removeManualCount=value=>hasManualCount(value)?value.split('•').filter(line=>!countLine.test(line.trim())).map(line=>line.trim()).filter(Boolean).join(' • '):value;
const countMessage='O número de músicas é calculado pelos dois catálogos e não pode ser escrito ou alterado aqui.';

function installCountNotice(){
 const form=document.getElementById('contents-editor');
 const panel=form?.querySelector('.cp-strip-settings');
 if(!panel||form.querySelector('#cp-contagem-protegida'))return;
 const note=document.createElement('p');
 note.id='cp-contagem-protegida';
 note.className='cp-how-guide';
 note.textContent='🔒 Contagem automática de músicas. O total dos dois catálogos é calculado na faixa inferior do site e não é editável. As outras frases podem ser alteradas.';
 panel.before(note);
 // Remove contagens antigas da edição sem publicar nem mudar as outras frases.
 function tidyDraft(){
  for(const kind of ['purple','black']){
   const values=cpDraft[kind];
   if(values.some(hasManualCount)){
    cpDraft[kind]=values.map(removeManualCount).filter(Boolean);
    cpPhraseRows(kind);
   }
  }
 }
 if(typeof cpDraft!=='undefined'){
  tidyDraft();
  document.addEventListener('kt-client-content-data',event=>{
   if(event.detail?.key==='pagina')tidyDraft();
  });
 }
 function reject(event,input){
  if(!input||!hasManualCount(input.value))return;
  event.preventDefault();
  event.stopImmediatePropagation();
  const status=document.getElementById('cp-status');
  if(status)status.textContent=countMessage;
  input.focus();
 }
 form.addEventListener('click',event=>{
  const id=event.target.closest('button')?.id;
  if(id==='cp-addPurple'||id==='cp-addBlack')
   reject(event,document.getElementById(id==='cp-addPurple'?'cp-purpleNew':'cp-blackNew'));
 },true);
 form.addEventListener('keydown',event=>{
  if(event.key==='Enter'&&event.target.matches('#cp-purpleNew,#cp-blackNew'))reject(event,event.target);
 },true);
 form.addEventListener('submit',event=>{
  if(panel.closest('.cat-section')?.hidden)return;
  for(const input of panel.querySelectorAll('#cp-purpleLines input,#cp-blackLines input')){
   if(hasManualCount(input.value)){reject(event,input);break;}
  }
 },true);
}

export function installCustomerContent({db,auth,slug}){
 installCountNotice();
 let confirmed=false,locked=false,localDrafts=false,page={},colors={},stops=[],generation=0;
 const record=key=>ref(db,'kt-clientes-conteudos-v1/'+slug+'/'+key);
 function changed(){
  document.dispatchEvent(new CustomEvent('kt-client-content-change',{detail:{confirmed,locked,localDrafts}}));
 }
 function close(){
  generation++;for(const stop of stops)stop();stops=[];
  confirmed=false;locked=false;localDrafts=false;page={};colors={};changed();
 }
 function open(){
  close();const seq=generation;
  stops.push(onValue(record('bloqueado'),s=>{
   if(seq!==generation)return;
   confirmed=true;locked=s.val()===true;localDrafts=false;changed();
  },error=>{if(seq===generation){confirmed=false;localDrafts=String(error?.code||error?.message).toLowerCase().includes("permission");changed();}}));
  for(const key of ['pagina','cores'])stops.push(onValue(record(key),s=>{
   if(seq!==generation)return;
   if(key==='pagina')page=s.val()||{};else colors=s.val()||{};
   document.dispatchEvent(new CustomEvent('kt-client-content-data',{detail:{key}}));
  },()=>{/* Preserve the local draft if published data cannot be read. */}));
 }
 async function publish(key,patch){
  if(!confirmed)throw Error('Não foi possível confirmar se a edição está desbloqueada.');
  if(locked)throw Error('Edição bloqueada pelo Master. Pede a alteração no Suporte.');
  if(!auth.currentUser||!['pagina','cores'].includes(key))throw Error('Inicia sessão para guardar.');
  const seq=generation;
  const data={...patch};
  if(key==='pagina')for(const k of ['purple','black'])if(Object.hasOwn(data,k)){
   const values=Array.isArray(data[k])?data[k]:typeof data[k]==='string'?JSON.parse(data[k]):[];
   if(!Array.isArray(values)||values.some(hasManualCount))throw Error(countMessage);
   data[k]=JSON.stringify(values);
  }
  try{await update(record(key),data);}
  catch{throw Error('Não foi possível guardar. Confirma a ligação e se o Master desbloqueou a edição.');}
  if(seq!==generation)return;
  if(key==='pagina')page={...page,...data};else colors={...colors,...data};
 }
 window.ktClientContent={
  status:()=>({confirmed,locked,localDrafts}),
  page:()=>{
   const p={...page};
   for(const k of ['purple','black'])if(typeof p[k]==='string'){
    try{const values=JSON.parse(p[k]);p[k]=Array.isArray(values)?values.map(removeManualCount).filter(Boolean):[];}catch{p[k]=[];}
   }
   return p;
  },
  colors:()=>({...colors}),
  publish,
 };
 return {open,close};
}
