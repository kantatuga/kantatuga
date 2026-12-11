import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {getAuth,browserSessionPersistence,setPersistence,signInWithEmailAndPassword,signOut} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {getDatabase,ref,get} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js';
import {firebaseConfig} from './firebase-producao/config.js';

const byId=id=>document.getElementById(id);
const form=byId('login'), status=byId('status'), venue=byId('venue');
const say=text=>{status.textContent=text;};
let sameOriginFrame=false;
try{sameOriginFrame=window.parent!==window&&window.parent.location.origin===window.location.origin;}catch{}
const slug=new URLSearchParams(location.search).get('cliente')||'';
if(!sameOriginFrame||slug==='kantatuga'||!(/^[a-z0-9][a-z0-9-]{0,40}$/).test(slug)){
 say('Abre o escudo na página pública do teu estabelecimento.');
}else{
 try{
  const app=initializeApp(firebaseConfig,'kantatuga-operador'),auth=getAuth(app),db=getDatabase(app);
  const role=key=>ref(db,'kt-clientes-login-v1/'+slug+'/'+key);
  const profile=ref(db,'kt-clientes-registo-v1/'+slug);
  await setPersistence(auth,browserSessionPersistence);
  await auth.authStateReady();
  const who=async()=>{const p=(await get(profile)).val();return p?.nome;};
  const verified=async()=>{
   if(!auth.currentUser)return false;
   const [uid,name]=await Promise.all([get(role('uid')),who()]);
   if(auth.currentUser?.uid!==uid.val()||!name)return false;
   await get(ref(db,'kt-clientes-v1/'+slug+'/recibo/sem-evento'));
   window.parent.postMessage({type:'kt-admin-autenticado',cliente:slug},location.origin);
   return true;
  };
  if(auth.currentUser){
   try{if(!await verified())await signOut(auth);}
   catch{await signOut(auth).catch(()=>{});}
  }
  form.hidden=false;
  void who().then(name=>{if(name)venue.textContent=slug==='lkmusic'&&name==='lkmusic'?'LK Music':name;}).catch(()=>{});
  byId('toggle').onclick=()=>{
   const p=form.elements.password,t=byId('toggle'),show=p.type==='password';
   p.type=show?'text':'password';t.textContent=show?'Ocultar':'Ver';t.setAttribute('aria-pressed',String(show));t.setAttribute('aria-label',show?'Ocultar palavra-passe':'Mostrar palavra-passe');
  };
  form.addEventListener('submit',async e=>{
   e.preventDefault();
   const user=form.elements.username.value.trim().toLowerCase(), p=form.elements.password, pass=p.value;
   if(!/^[a-z0-9][a-z0-9._-]{2,29}$/.test(user)){say('Confirma o nome de utilizador.');return;}
   const submit=form.querySelector('button[type=submit]');
   p.value='';p.type='password';byId('toggle').textContent='Ver';byId('toggle').setAttribute('aria-pressed','false');byId('toggle').setAttribute('aria-label','Mostrar palavra-passe');
   say('A verificar o acesso…');submit.disabled=true;
   try{
    const realm=(await get(role('realm'))).val();
    if(!realm||!(/^[a-f0-9]{32}$/).test(realm)){say('O acesso ainda não foi ativado. Pede o link de ativação ao administrador.');return;}
    await signInWithEmailAndPassword(auth,user+'@'+realm+'.login.kantatuga.invalid',pass);
    if(!await verified()){await signOut(auth);say('Esta conta não tem acesso ao painel deste cliente.');}
   }catch{await signOut(auth).catch(()=>{});say('Não foi possível entrar. Confirma os dados de acesso e a ligação.');}
   finally{submit.disabled=false;}
  });
 }catch{say('Não foi possível iniciar o login. Abre o site diretamente no teu navegador e tenta de novo.');}
}
