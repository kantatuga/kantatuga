import {onValue} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js';
const get=id=>document.getElementById(id);
export function installApprovedSongs(db,auth,path){
 const section=get('ext-aprovadas'),list=get('ext-aprovadas-lista'),nav=get('ext-aprovadas-setas'),preview=get('ext-aprovadas-pagina'),prev=get('ext-aprovadas-prev'),next=get('ext-aprovadas-next');
 const status=get('kt-sugestoes-status');
 let stop=null, rows=[],page=0; const size=10;
 function render(){
  const pages=Math.max(1,Math.ceil(rows.length/size));page=Math.max(0,Math.min(pages-1,page));
  const fragment=document.createDocumentFragment();
  for(const entry of rows.slice(page*size,(page+1)*size)){
   const li=document.createElement('li'),artist=document.createElement('span'),song=document.createElement('strong');
   artist.textContent=entry.artista;song.textContent=entry.titulo;li.append(artist,song);fragment.append(li);
  }
  list.replaceChildren(fragment);nav.hidden=!rows.length;
  preview.textContent='Página '+(page+1)+' de '+pages;prev.disabled=page<=0;next.disabled=page>=pages-1;
 }
 prev.addEventListener('click',()=>{--page;render();});next.addEventListener('click',()=>{++page;render();});
 function check(){
  if(!auth.currentUser||location.hash!=='#sugestoes-pedidas'){
   stop?.();stop=null;rows=[];page=0;render();return;
  }
  if(stop)return;
  status.hidden=false;status.textContent='A consultar este estabelecimento…';
  stop=onValue(path,snapshot=>{
   rows=[];
   snapshot.forEach(child=>{const x=child.val();if(x&&typeof x.artista==='string'&&typeof x.titulo==='string')rows.push(x);});
   rows.sort((a,b)=>a.titulo.localeCompare(b.titulo,'pt-PT')||a.artista.localeCompare(b.artista,'pt-PT'));status.hidden=rows.length>0;status.textContent='Ainda não há sugestões aprovadas para este estabelecimento.';render();
  },()=>{rows=[];status.hidden=false;status.textContent='Não foi possível consultar as sugestões aprovadas.';render();});
 }
 auth.onAuthStateChanged(check);
 window.addEventListener('hashchange',check);
 check();
}
