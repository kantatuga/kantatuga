import {installConcurso} from './concurso-master-painel-86613f1b23dc.js?v=1';
import {installOwnPasswordChange} from './palavra-passe-aprovada-painel-86613f1b23dc.js?v=1';
import {installCustomerContent} from './editor-conteudos.js';
import {installSupport} from './mensagens.js';
import {installApprovedSongs} from './aprovadas-menu-painel-86613f1b23dc.js';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {getAuth,browserSessionPersistence,setPersistence,signInWithEmailAndPassword,createUserWithEmailAndPassword,signOut} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {criarProjecao} from './palco-publico-lk-piloto-painel-86613f1b23dc.js';
import {getDatabase,ref,onValue,get,set} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js';
import {firebaseConfig} from './config.js';
const getEl=id=>document.getElementById(id);
const shell=document.querySelector('.shell'), entry=getEl('operador-entrada');
const entryNotice=getEl('operador-estado'), entryForm=getEl('operador-login');
// A página pública tem o formulário normal. No painel autónomo, só um convite
// deve mostrar o formulário local; nas restantes entradas mostra-se o estado.
const showLocalForm=ktActivationHash.startsWith('#ativar=')||window.top!==window;
entry.dataset.ktEntryMode=showLocalForm?'form':'loading';
const revealEntry=()=>document.documentElement.classList.remove('kt-opening-direct');
let tugamasterPresentation;
const showStage=show=>{
 if(!show)tugamasterPresentation?.clearTugamasterLayout();
 if(show)revealEntry();
 shell.hidden=!show; shell.inert=!show; entry.hidden=show;
 if(!show)window.scrollTo(0,0);
};
const authNotice=s=>{entryNotice.textContent=s;revealEntry();};
const app=initializeApp(firebaseConfig,'kantatuga-operador'), auth=getAuth(app), db=getDatabase(app);
const editor=installCustomerContent({db,auth,slug:ktTenantSlug});
const support=installSupport({db,auth,element:getEl('kt-operador-support'),author:'cliente'});
const routeSupport=()=>{if(ready&&location.hash==='#suporte')support.open(ktTenantSlug);else support.close();};
const at=p=>ref(db,(ktTenantRaw===null?'kt-v1/kantatuga':'kt-clientes-v1/'+(ktTenantSlug||'invalido'))+'/'+p);
const loginPath=id=>ref(db,'kt-clientes-login-v1/'+ktTenantSlug+'/'+id);
const activation=ktActivationHash.match(/^#ativar=([a-f0-9]{64})\.([a-f0-9]{32})$/);
let activationPending=false;
const validName=/^[a-z0-9][a-z0-9._-]{2,29}$/;
const emailFor=(username,realm)=>username+'@'+realm+'.login.kantatuga.invalid';
const sharedCatalog=ref(db,'kt-v1/kantatuga/catalogo');
const clientProfile=k=>ref(db,'kt-clientes-registo-v1/'+k);
let stageName='';
const sessionLabel=getEl('kt-stage-session-label');
if(ktTenantRaw!==null)sessionLabel.textContent=ktTenantSlug==='lkmusic'?'Sessão do LK Music':'Sessão do cliente';
const publicURL='https://kantatuga.github.io/kantatuga/';
const status=s=>{if(getEl('kt-fb-status').textContent!==s)getEl('kt-fb-status').textContent=s;};
const reception=getEl('kt-online-reception');
function receptionState(label){
 const event=evActive();
 const show=!!event?.managed&&!rqRead().ended;
 if(reception.hidden!==!show)reception.hidden=!show;
 if(show&&reception.textContent!==label)reception.textContent=label;
}

const form=entryForm,catForm=getEl('kt-fb-catalogo');
let catalog={},busy=false,eventId='',lastGate='',lastWrite=0,offset=0,ready=false,dbOnline=false,armed=false,recovering=false;
const recorded=new Map(), tabKey=ktTenantKey+'kantatuga.firebase.online.evento.v1';
const now=()=>Date.now()+offset;
const pilotoPublico=ktTenantSlug==='lkmusic'&&new URL(location.href).searchParams.get('palco')==='novo';
let publicoPendente=false, publicoUltimo='', publicoAte=0;
function publicarFilaResumo(evento,aberto,limite){
 if(!pilotoPublico||publicoPendente||!ready||!dbOnline)return;
 if(!aberto&&!publicoUltimo)return;
 // Only submitted display alias, artist and title are published, never raw request records.
 const resumo=aberto?criarProjecao(evento,limite,current(),rows):null;
 if(aberto&&!resumo)return;
 const assinatura=JSON.stringify(resumo);
 if(assinatura===publicoUltimo)return;
 publicoPendente=true;
 void set(at('palco_publico_v1'),resumo).then(()=>{publicoUltimo=aberto?assinatura:'';})
  .catch(()=>{/* A fila privada mantém-se operacional se a projeção ainda não estiver autorizada. */})
  .finally(()=>{publicoPendente=false;});
}

const getMarker=()=>{try{return sessionStorage.getItem(tabKey)||'';}catch{return '';}};
const setMarker=v=>{try{if(v)sessionStorage.setItem(tabKey,v);else sessionStorage.removeItem(tabKey);}catch{}};
if(ktTenantSlug)installConcurso({db,auth,slug:ktTenantSlug,available:()=>ready&&dbOnline&&!!auth.currentUser,clock:now,stage:ktConcursoStage});
const action=getEl('kt-fb-sair');
const logout=getEl('kt-admin-logout');
onValue(ref(db,'.info/serverTimeOffset'),s=>{offset=Number(s.val())||0;});
async function restore(){
 if(recovering||ready||activationPending||!auth.currentUser)return;
 recovering=true;
 try{
  // Leitura protegida: comprova o UID de mestre sem abrir nem fechar outra sessão.
  if(ktTenantRaw!==null){
   if(!ktTenantSlug){authNotice('Este endereço não identifica um cliente.');return;}
   const uid=auth.currentUser.uid;
   const [profileSnap,roleSnap]=await Promise.all([get(clientProfile(ktTenantSlug)),get(loginPath('uid'))]);
   const profile=profileSnap.val();
   if(roleSnap.val()!==uid){
    await signOut(auth); authNotice('Esta conta não tem acesso ao painel deste cliente.');return;
   }
   if(!profile?.nome){await signOut(auth);authNotice('Este cliente ainda não está ativo.');return;}
   stageName=ktTenantSlug==='lkmusic'&&profile.nome==='lkmusic'?'LK Music':profile.nome;
   const footerName=getEl('kt-footer-client');
   if(stageName&&footerName)footerName.textContent=stageName;
   sessionLabel.textContent='Sessão do '+stageName;
   document.title='Palco · '+stageName;
   getEl('kt-fb-status').closest('details').querySelector('summary').textContent='Pedidos online · '+stageName;
  }
  const [ignored, songs, snapshot]=await Promise.all([get(at('recibo/sem-evento')),get(sharedCatalog),get(at('estado'))]);
  if(!auth.currentUser)return;
  catalog=songs.val()||{};
  const gate=snapshot.val(), state=rqRead(), key=getMarker();
  armed=!!(key&&state.open&&state.id===key&&gate?.evento===key&&gate.aberto&&gate.ate>now());
  if(!armed&&key&&state.id===key&&state.open&&!gate?.aberto)rqSet(false);
  if(!armed)setMarker('');
  // The shared layout is the default for any authenticated tenant. The same
  // UID and profile checks above remain the sole authority for operator access.
  if(ktTenantSlug){
   const tenant=ktTenantSlug;
   try{
    const uid=auth.currentUser?.uid;
    tugamasterPresentation=await import('./painel-clientes-r51.js');
    if(!uid||auth.currentUser?.uid!==uid)return;
    const track=r=>({id:r.id,person:r.person,song:r.song,artist:r.artist});
    const covers=new Map();
    const coverKey=(song,artist)=>JSON.stringify([norm(song),norm(artist)]);
    for(const [code,artist,song] of catalogTracks){
     const key=coverKey(song,artist), imageCode=String(code).replace(/^#/,'');
     if(!/^\d+$/.test(imageCode))continue;
     covers.set(key,covers.has(key)?'':imageCode);
    }
    const catalogDurationKnown=c=>!!c&&!/externo/i.test(c.origin||'')&&covers.has(coverKey(c.song,c.artist))&&Number.isFinite(c.length)&&c.length>0;
    const currentCover=c=>{
     const key=coverKey(c.song,c.artist);
     if(/externo/i.test(c.origin||'')){
      const matches=externalSongs.filter(x=>coverKey(x.title,x.artist)===key&&coverOK(x.cover));
      return matches.length===1?matches[0].cover:'';
     }
     const code=covers.get(coverKey(c.song,c.artist));
     return code?ktCatalogCovers+code+'.png':'';
    };
    const metadata=new Map(catalogTracks.map(t=>[codeKey(String(t[0]).replace(/^#/,'')),t]));
    let previousListing,viewCatalog;
    function internalCatalog(){
     if(previousListing===listingData)return viewCatalog;
     const songs=listingData.map(({row:[code,artist,song]})=>{
      const t=metadata.get(codeKey(code)),pack=t?.[3]||'', coverId=t?String(t[0]).replace(/^#/,''):'';
      return {code:'#'+code,artist,song,pack,pos:t?ktPackPositions.get(t):null,
       cover:/^\d+$/.test(coverId)?ktCatalogCovers+coverId+'.png':'',
       filter:[artist,song,code,pack].map(norm).join(' ')};
     });
     viewCatalog={songs,artists:new Set(songs.map(t=>norm(t.artist))).size,packs:packLabels};
     previousListing=listingData;return viewCatalog;
    }
    const ownsView=()=>auth.currentUser?.uid===uid&&ktTenantSlug===tenant;
    await tugamasterPresentation.installTugamasterLayout(stageName,{
     authorized:ownsView,showClientDemo:tenant==='tugamaster',internalCatalog,
     logout:()=>{if(ready&&ownsView())void leave(true);},
     snapshot:()=>{
      const e=evActive(), r=rqRead(), c=current();
      const active=!!(e?.managed&&!r.ended);
      const completed=active?histState.live.filter(x=>x.eventId===e.id):[];
      const waiting=active?rqWaiting(e.id):[];
      const queue=rows.filter(x=>x.id!==c?.id);
      const participants=active?new Set([...rows,...ktReserva,...waiting,...completed].map(x=>norm(x.person)).filter(Boolean)).size:0;
      const sessionSeconds=active?Math.max(0,Math.floor((Date.now()-enteredAt)/1000)):0;
      const confirmation=getEl('session-confirm');
      const undo=getEl('chamada-restauro');
      const feedback=getEl('feedback').textContent.trim(), alert=getEl('ac-live-bar');
      return {current:c?{...track(c),cover:currentCover(c)}:null,queue:queue.map(track),nextCover:queue[0]?currentCover(queue[0]):'',nextDuration:catalogDurationKnown(queue[0])?queue[0].length:0,reserve:ktReserva.map(track),
       finished:history.filter(x=>!ktSungHidden.has(x.id)).map(track),
       approvals:waiting.map(x=>({...track(x),id:x.pendingId})),participants,processed:completed.length,sessionSeconds,
       time:elapsed(),total:duration(),totalVerified:!!c&&((audioId===c.id&&Number.isFinite(audio.duration)&&audio.duration>0)||catalogDurationKnown(c)),recover:!!(c&&ktQueueRecovered),rules:rqLimitRead(),
       session:active?e.name:'',active,online:dbOnline,
       receiving:!!(ready&&dbOnline&&armed&&r.open),
       canCreate:!getEl('session-new').disabled,canEnd:!getEl('session-end').disabled,
       notice:feedback||(!alert.hidden?alert.textContent:'')||getEl('session-status').textContent,
       undo:undo.hidden?'':getEl('chamada-restauro-texto').textContent,
       confirm:confirmation.hidden?'':getEl('session-confirm-text').textContent};
     },
     command:(type,arg={})=>{
      if(!ready||!ownsView())return;
      const e=evActive(), active=e?.managed&&!rqRead().ended;
      if(type==='create'||type==='end'||type==='confirmEnd'||type==='cancelEnd'){
       getEl({create:'session-new',end:'session-end',confirmEnd:'session-confirm-end',cancelEnd:'session-cancel-end'}[type]).click();return;
      }
      if(type==='resume'){getEl('kt-fila-retomar').click();return;}
      if(type==='stop'){if(current())finish();return;}
      if(type==='limit'){rqLimitSave({...rqLimitRead(),...arg});return;}
      if(type==='undo'){getEl('chamada-anular').click();return;}
      if(type==='clearFinished'){getEl('kt-clear-sung').click();return;}
      if(!active)return;
      if(type==='clear'){
       if(current())return;
       getEl('queue-clear').click();
       if(window.confirm('Limpar os pedidos em espera da sessão?'))getEl('queue-clear-yes').click();
       else getEl('queue-clear-no').click();
      }else if(type==='call')chamadaStart(arg.id);
      else if(type==='reserve')ktReservaEnviar(arg.id);
      else if(type==='remove')chamadaRemove(arg.id);
      else if(type==='move')chamadaMove(arg.id,arg.dir);
      else if(type==='restore'){
       const input=[...getEl('kt-piloto-reserva-lista').querySelectorAll('input')].find(x=>x.value===String(arg.id));
       if(input){input.checked=true;input.dispatchEvent(new Event('change'));getEl('kt-piloto-reserva-voltar').click();}
      }else if(type==='approve'){
       const i=rqWaiting(e.id).findIndex(x=>x.pendingId===arg.id);
       if(i>=0)getEl('rules-approval-list').children[i]?.querySelectorAll('button')[arg.allow?0:1]?.click();
      }
     }
    });
    if(!ownsView())return;
   }catch(error){console.warn('Painel · visual novo indisponível; a apresentar o painel anterior',error);}
  }
  ready=true;catForm.hidden=true;action.hidden=false;showStage(true);
  if(ktTenantSlug)installOwnPasswordChange({auth,available:()=>ready&&!shell.hidden,confirmedUid:async()=>(await get(loginPath('uid'))).val()});

  if(ktTenantSlug)void import('./estatisticas-cartaz-aprovado-painel-86613f1b23dc.js?v=1').then(({installCustomerStatsPoster})=>{
   if(ready&&auth.currentUser)installCustomerStatsPoster({slug:ktTenantSlug,name:stageName,publicURL});
  }).catch(error=>console.warn('Estatísticas · cartaz indisponível',error));
  getEl('kt-operador-support-nav').hidden=false;editor.open();routeSupport();
  if(location.hash==='#clientes')location.hash='#inicio';
  getEl('kt-fb-ficticio').hidden=ktTenantRaw!==null||Object.keys(catalog).length>0;
  status(armed?'Ligação restabelecida. A retomar os pedidos.':'Ligação estabelecida.');
  sync();
 }catch(e){
  if(e?.code==='PERMISSION_DENIED'||String(e?.message).includes('Permission denied')){
   await signOut(auth).catch(()=>{});setMarker('');
   authNotice('Esta conta não tem acesso ao painel deste cliente.');
  }else authNotice('Não foi possível verificar o acesso. A tentar restabelecer a ligação…');
 }finally{recovering=false;}
}
onValue(ref(db,'.info/connected'),s=>{
 dbOnline=s.val()===true;
 if(dbOnline){if(ready)sync();else if(auth.currentUser)restore();}
 else if(ready)status('Sem ligação ao Firebase. Se não regressar, os pedidos online fecham por segurança.');
});
function shortCustomerURL(id){
 const reservado=new Set('admin catalogo catalogo-externo externo pedir-externo pesquisa painel-cliente assets c'.split(' '));
 return new URL(id&&id!=='kantatuga'?(reservado.has(id)?'c/'+encodeURIComponent(id)+'-kt':encodeURIComponent(id))+'/':'',publicURL);
}
let sessionKept=true;
try{await setPersistence(auth,browserSessionPersistence);}
catch{sessionKept=false;}
await auth.authStateReady();
if(window.top===window&&ktTenantSlug&&!ktActivationHash.startsWith('#ativar=')&&!auth.currentUser){
 const publicEntry=shortCustomerURL(ktTenantSlug);
 publicEntry.searchParams.set('login','1');
 showStage(false);form.hidden=true;
 location.replace(publicEntry.href);
}
if(!ktTenantSlug){form.hidden=true;authNotice('Abre o escudo na página pública do teu estabelecimento.');}
else if(auth.currentUser){void restore();}
else if(showLocalForm)authNotice('');
if(activation){
 getEl('operador-titulo').textContent='Ativar acesso';
 form.querySelector('[type=submit]').textContent='Criar acesso e entrar';
 form.elements.password.autocomplete='new-password';
 form.elements.password.minLength=10;
 authNotice('Escolhe o teu nome de utilizador e uma palavra-passe com pelo menos 10 caracteres.');
}
const back=getEl('operador-voltar');
back.href=shortCustomerURL(ktTenantSlug).href;
getEl('operador-inicio').href=back.href;getEl('operador-catalogo').href=back.href+'#catalogo';getEl('operador-pesquisa').href=back.href+'#pesquisa';getEl('operador-externo').href=back.href+'#catalogo-externo';
getEl('operador-mostrar').addEventListener('click',e=>{
 const field=form.elements.password, show=field.type==='password';
 field.type=show?'text':'password';
 e.currentTarget.setAttribute('aria-pressed',String(show));
 e.currentTarget.setAttribute('aria-label',show?'Ocultar palavra-passe':'Mostrar palavra-passe');
});
form.addEventListener('submit',async e=>{
 e.preventDefault();
 const username=form.elements.username.value.trim().toLowerCase(), p=form.elements.password, password=p.value;
 if(!validName.test(username)){authNotice('Usa 3 a 30 caracteres: letras sem acentos, números, ponto, hífen ou sublinhado.');return;}
 const button=form.querySelector('[type=submit]');button.disabled=true;p.value='';p.type='password';
 getEl('operador-mostrar').setAttribute('aria-pressed','false');
 getEl('operador-mostrar').setAttribute('aria-label','Mostrar palavra-passe');
 authNotice('A verificar o acesso…');
 try{
  const realm=(await get(loginPath('realm'))).val();
  if(activation&&!realm){
   activationPending=true;
   const addr=emailFor(username,activation[2]); let created;
   try{created=await createUserWithEmailAndPassword(auth,addr,password);}
   catch(error){
    if(error.code!=='auth/email-already-in-use')throw error;
    created=await signInWithEmailAndPassword(auth,addr,password);
   }
   try{
    await set(ref(db,'kt-clientes-login-v1/'+ktTenantSlug),{uid:created.user.uid,realm:activation[2],token:activation[1],utilizador:username});
   }catch(error){
    await signOut(auth).catch(()=>{});
    if(String(error.code).toLowerCase()==='permission_denied')authNotice('Link inválido, expirado ou já usado. Pede um novo ao administrador.');
    else authNotice('Não deu para confirmar a ativação. Se o link ainda estiver válido, tenta novamente.');
    return;
   }finally{activationPending=false;}
  }else if(realm){
   await signInWithEmailAndPassword(auth,emailFor(username,realm),password);
  }else{authNotice('O acesso ainda não foi ativado. Pede o link de ativação ao administrador.');return;}
  await restore();
  if(ready&&!sessionKept)status('Firebase ligado. Este navegador não permitiu manter a sessão ao atualizar.');
 }catch{authNotice('Não foi possível entrar. Confirma o nome de utilizador e a palavra-passe.');}
 finally{activationPending=false;button.disabled=false;}
});
for(const id of ['rq-open','rq-close']){
 getEl(id).addEventListener('click',()=>{
  if(!ready)return;
  armed=true;setMarker(rqRead().open?rqRead().id:'');void sync();
 });
}
async function leave(fromMenu=false){
 if(action.disabled)return;
 action.disabled=true;logout.disabled=true;
 getEl('kt-admin-menu').open=false;
 const closeGate=armed;ktAutoAssign('');
 armed=false;
 try{
  if(closeGate){
   rqSet(false);
   const current=evActive()?.id||'sem-evento';
   if(dbOnline)await Promise.race([set(at('estado'),{evento:current,aberto:false,ate:0}).catch(()=>{}),new Promise(resolve=>setTimeout(resolve,3000))]);
  }

  await signOut(auth);editor.close();support.close();ready=false;armed=false;lastGate='';setMarker('');
  if(fromMenu&&ktTenantSlug&&window.top===window){
   // O escudo continua a abrir o login, mas sair regressa ao catálogo do mesmo cliente.
   const publicEntry=shortCustomerURL(ktTenantSlug);
   shell.inert=true;shell.hidden=true;
   location.replace(publicEntry.href);
   return;
  }
  action.hidden=true;form.hidden=false;catForm.hidden=true;getEl('kt-fb-ficticio').hidden=true;
  showStage(false);form.reset();form.elements.password.type='password';
  form.elements.password.autocomplete='current-password';form.elements.password.removeAttribute('minlength');
  getEl('operador-titulo').textContent='Entrar no painel';
  form.querySelector('[type=submit]').textContent='Entrar no Painel';
  authNotice('Sessão terminada.');
 }catch{status('Não foi possível desligar em segurança. Fecha primeiro os pedidos e tenta de novo.');}
 finally{action.disabled=false;logout.disabled=false;}
}
action.addEventListener('click',()=>leave(false));
logout.addEventListener('click',()=>leave(true));
installApprovedSongs(db,auth,at('catalogo_externo_aprovado'));
const extOnlineButton=getEl('ext-online-publish');
const extOnlineStatus=getEl('ext-online-status');
let extOnlinePublishing=false;
function refreshExtOnline(){
 const linked=!!(ready&&dbOnline&&auth.currentUser);

 const hasSongs=externalSongs.length>0;
 getEl('ext-publish-online').hidden=!hasSongs;
 extOnlineButton.disabled=!linked||!hasSongs||extOnlinePublishing;
 if(!linked&&!extOnlinePublishing)extOnlineStatus.textContent='Sem ligação para publicar o catálogo.';
 else if(extOnlineStatus.textContent==='Sem ligação para publicar o catálogo.')extOnlineStatus.textContent='';

}
function externalPayload(rows){
 const tracks=Object.create(null);
 for(const row of rows){
  const key='ext-'+row.id;
  const titulo=extPlain(row.title,250),artista=extPlain(row.artist,180),codigo=extPlain(row.code,40);
  if(!/^ext-[a-z0-9-]{1,56}$/.test(key)||Object.hasOwn(tracks,key)||!titulo||!artista)throw Error('Entrada inválida');
  // The PDF, imported company and images remain in the private draft.
  tracks[key]={titulo,artista,duracao:180,...(codigo?{codigo}:{})};
 }
 if(Object.keys(tracks).length>8000||JSON.stringify(tracks).length>2500000)throw Error('Catálogo demasiado grande');
 return Object.fromEntries(Object.entries(tracks));
}
extOnlineButton.addEventListener('click',async ()=>{
 if(extOnlineButton.disabled||!ready||!dbOnline)return;
 if(!externalSongs.length){
  extOnlineStatus.textContent='Nenhuma música neste navegador. O catálogo online não foi alterado.';
  return;
 }
 // Upload the current deliberate snapshot, not an automatic update on private PDF import.
 if(!window.confirm('Publicar '+externalSongs.length+' músicas? Só o título, artista e código ficam visíveis no site deste cliente.'))return;
 extOnlinePublishing=true;refreshExtOnline();extOnlineStatus.textContent='A publicar o Catálogo Externo…';
 let data;
 try{data=externalPayload(externalSongs);}
 catch{extOnlineStatus.textContent='O catálogo contém dados inválidos ou excede o limite de publicação.';extOnlinePublishing=false;refreshExtOnline();return;}
 try{
  await set(at('catalogo_externo'),data);
  const count=Object.keys(data).length;extOnlineStatus.textContent=count===1?"1 música do Catálogo Externo publicada.":count.toLocaleString("pt-PT")+" músicas do Catálogo Externo publicadas.";
 }catch{extOnlineStatus.textContent='O catálogo não foi publicado. Confirma a ligação e as regras do Firebase.';}
 finally{extOnlinePublishing=false;refreshExtOnline();}
});
setInterval(refreshExtOnline,500);
async function sync(){
 if(!ready||!dbOnline){receptionState('À espera da ligação ao Palco.');return;}
 if(busy)return;
 const e=evActive(), state=rqRead(), key=e?.id||'sem-evento';
 if(!/^[A-Za-z0-9_-]{1,80}$/.test(key))return;
 const automatic=e?.rececaoAuto===true;
 const owns=automatic&&ktAutoOwner()===key;
 const eligible=!!(e?.managed&&state.verified&&!state.ended&&state.id===key&&Object.keys(catalog).length);
 if(!armed&&!(owns&&eligible)){receptionState('Esta janela não está a receber pedidos.');return;}
 busy=true;
 try{
  if(owns&&eligible&&!state.open)rqSet(true);
  const open=eligible&&(automatic?owns&&rqRead().open:state.open);
  if(open&&automatic)armed=true;
  const gate=key+'|'+open;
  if(gate!==lastGate||open&&now()-lastWrite>=15000){
   const gateAte=open?Math.round(now()+45000):0;
   await set(at('estado'),{evento:key,aberto:open,ate:gateAte});
   publicoAte=gateAte;
   lastGate=gate;lastWrite=now();
   setMarker(open?key:"");
   receptionState(open?'A receber pedidos automaticamente.':'Sem receção de pedidos nesta sessão.');

   status(open?'Firebase ligado · A receber pedidos automaticamente.':'Firebase ligado · A aguardar uma sessão ativa.');
  }
  if(!open){publicarFilaResumo(key,false,0);if(automatic)armed=false;return;}
  if(eventId!==key){recorded.clear();eventId=key;}
  const [incomingSnap,receiptsSnap]=await Promise.all([get(at('entrada/'+key)),get(at('recibo/'+key))]);
  const receipts=receiptsSnap.val()||{};
  const incoming=Object.entries(incomingSnap.val()||{}).sort((a,b)=>a[1].criado-b[1].criado);
  for(const [uid,p] of incoming) {
   if(receipts[uid]?.id===p.id)continue;
   const receipt=at('recibo/'+key+'/'+uid);
   if(!rqRead().open||evActive()?.id!==key)break;
   const exterior=/^ext-[a-z0-9-]{1,56}$/.test(p.tema);
   const song=exterior?(await get(at((/^ext-sug-[a-f0-9]{32}$/.test(p.tema)?'catalogo_externo_aprovado/':'catalogo_externo/')+p.tema))).val():catalog[p.tema];
   if(!ready||!rqRead().open||evActive()?.id!==key)break;
   if(!recorded.has(p.id)){
    const feedback=song?rqAdmit({person:p.nome,artist:song.artista,song:song.titulo,length:song.duracao,origin:exterior?'Catálogo Externo online · '+stageName:'Pedidos online '+stageName}):'';
    recorded.set(p.id,feedback.startsWith('Pedido acrescentado')?'aceite':feedback.startsWith('Pedido recebido')?'aprovar':'recusado');
   }
   await set(receipt,{id:p.id,estado:recorded.get(p.id)});
   if(recorded.size>1000)recorded.delete(recorded.keys().next().value);
  }
  publicarFilaResumo(key,true,publicoAte);
 }catch{status('Interrupção na ligação Firebase. Confirma o estado dos pedidos.');receptionState('Ligação interrompida. Os pedidos ainda não foram confirmados.');}
 finally{busy=false;}
}
setInterval(()=>{
 if(!ready&&dbOnline&&auth.currentUser)restore();
 else sync();
},2000);
window.addEventListener('hashchange',()=>{if(location.hash==='#clientes')location.hash='#inicio';routeSupport();});
auth.onAuthStateChanged(u=>{if(!u&&ready&&!action.disabled){editor.close();support.close();ready=false;armed=false;ktAutoAssign('');setMarker('');showStage(false);}});
document.addEventListener('kt-session-update',sync);
window.addEventListener('focus',sync);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync();});


