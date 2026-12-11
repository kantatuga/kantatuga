import {ref,onValue,update} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js';

export function installCustomerContent({db,auth,slug}){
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
  for(const k of ['purple','black'])if(Array.isArray(data[k]))data[k]=JSON.stringify(data[k]);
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
    try{const values=JSON.parse(p[k]);p[k]=Array.isArray(values)?values:[];}catch{p[k]=[];}
   }
   return p;
  },
  colors:()=>({...colors}),
  publish,
 };
 return {open,close};
}
