import {ref,onValue,set,query,orderByChild,limitToLast,serverTimestamp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js';
const valid = /^[a-z0-9][a-z0-9-]{0,40}$/;
const path = slug => 'kt-clientes-suporte-v1/' + slug;
const maxLength=1200;
const timestamp=new Intl.DateTimeFormat('pt-PT',{dateStyle:'short',timeStyle:'short'});
const id=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');

// Used after the existing account verification in both panels. Firebase remains the authority.
export function installSupport({db, auth, element, author}){
 if(author!=='master'&&author!=='cliente')throw Error('Autor inválido.');
 const list=element.querySelector('[data-kt-support-list]'),form=element.querySelector('form');
 const field=form.elements.mensagem, submit=form.querySelector('button[type=submit]');
 const status=element.querySelector('[data-kt-support-status]');
 const state=element.querySelector('[data-kt-support-state]');
 let slug='', stop=null, generation=0, ready=false, busy=false, awaiting=null;
 field.maxLength=maxLength;
 const updateControls=()=>{submit.disabled=!ready||busy||!auth.currentUser;field.disabled=!ready||busy;};
 const disable=()=>{
  generation++;stop?.();stop=null;ready=false;busy=false;slug='';awaiting=null;
  field.value='';status.textContent='';state.textContent='';list.replaceChildren();updateControls();
 };
 function open(next){
  disable();
  if(!valid.test(next)||next==='kantatuga'||!auth.currentUser){status.textContent='Entra na tua conta para ver as mensagens.';return;}
  slug=next;
  const revision=generation;
  status.textContent='A carregar as mensagens…';
  const recent=query(ref(db,path(next)),orderByChild('quando'),limitToLast(50));
  stop=onValue(recent,snapshot=>{
   if(revision!==generation)return;
   ready=true;updateControls();
   status.textContent=snapshot.exists()?'A mostrar até 50 mensagens recentes.':'Ainda não há mensagens.';
   const fragment=document.createDocumentFragment();
   snapshot.forEach(message=>{
    const row=message.val();
    if(!row||typeof row.texto!=='string'||!Number.isFinite(row.quando))return;
    const item=document.createElement('li'), by=document.createElement('strong'), time=document.createElement('time'), text=document.createElement('p');
    by.textContent=row.autor==='master'?'Suporte Master':'Cliente';
    time.dateTime=new Date(row.quando).toISOString();
    time.textContent=timestamp.format(row.quando);
    text.textContent=row.texto;item.append(by,time,text);fragment.append(item);
   });
   list.replaceChildren(fragment);
  },()=>{
   if(revision!==generation)return;
   ready=false;updateControls();
   status.textContent='Não foi possível abrir esta conversa.';
   list.replaceChildren();
  });
 }
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(!slug||!ready||busy||!auth.currentUser)return;
  const texto=field.value.trim();
  if(!texto||texto.length>maxLength){state.textContent='Escreve uma mensagem com até 1 200 caracteres.';return;}
  const revision=generation;
  const messageId=awaiting?.texto===texto?awaiting.id:id();
  awaiting={id:messageId,texto};
  busy=true;updateControls();state.textContent='A enviar…';
  try{
   await set(ref(db,path(slug)+'/'+messageId),{autor:author,texto,quando:serverTimestamp()});
   if(revision!==generation)return;
   awaiting=null;field.value='';state.textContent='Mensagem enviada.';
  }catch{
   if(revision!==generation)return;
   state.textContent='Não foi possível confirmar o envio. Podes tentar novamente.';
  }finally{
   if(revision===generation){busy=false;updateControls();}
  }
 });
 updateControls();
 return {open,close:disable};
}
