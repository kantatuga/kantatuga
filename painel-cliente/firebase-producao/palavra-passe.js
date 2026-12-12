import {EmailAuthProvider,reauthenticateWithCredential,updatePassword} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';

export function installOwnPasswordChange({auth,available,confirmedUid}){
 const demoTitle=document.getElementById('ac-users-title');
 const demo=demoTitle?.closest('section');
 if(!demo||document.getElementById('kt-own-password'))return;
 const view=document.createElement('section');view.className='cat-section';view.id='kt-own-password';
 view.setAttribute('aria-labelledby','kt-own-password-title');
 view.innerHTML=`<h2 class="panel-heading ac-heading" id="kt-own-password-title">
 <span class="icon-cell" aria-hidden="true"><svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/></svg></span>
 <span class="panel-label">Segurança da conta</span></h2>
 <p class="ac-note">Altera a palavra-passe da tua conta. A nova palavra-passe deve ter pelo menos 10 caracteres.</p>
 <form id="kt-own-password-form" hidden>
  <div class="ac-fields">
   <label>Palavra-passe atual<input type="password" name="current" autocomplete="current-password" required></label>
   <label>Nova palavra-passe<input type="password" name="next" autocomplete="new-password" minlength="10" required></label>
   <label>Confirmar nova palavra-passe<input type="password" name="repeat" autocomplete="new-password" minlength="10" required></label>
  </div>
  <div class="ac-toolbar">
   <button type="submit" class="btn purple">Guardar nova palavra-passe</button>
   <button type="button" class="btn" data-cancel>Cancelar</button>
  </div>
 </form>
 <div class="ac-toolbar"><button type="button" class="btn purple" data-open aria-expanded="false" aria-controls="kt-own-password-form">Alterar palavra-passe</button><output role="status" aria-live="polite"></output></div>`;
 demo.before(view);demo.hidden=true;
 const form=view.querySelector('form'), open=view.querySelector('[data-open]'), cancel=view.querySelector('[data-cancel]'), msg=view.querySelector('output');
 const fields=[form.elements.current,form.elements.next,form.elements.repeat];
 let busy=false,version=0,actingUid='';
 const currentUser=()=>available()&&auth.currentUser?.email&&auth.currentUser.providerData.some(p=>p.providerId==='password')?auth.currentUser:null;
 function status(text){msg.textContent=text;}
 function close(focus=false){
  ++version;actingUid='';form.reset();form.hidden=true;open.hidden=false;open.setAttribute('aria-expanded','false');
  if(focus)open.focus();
 }
 function lock(value){
  busy=value;
  for(const node of [...fields,...form.querySelectorAll('button'),open])node.disabled=value;
 }
 open.addEventListener('click',()=>{
  if(!currentUser()){status('Volta a entrar na tua conta para alterar a palavra-passe.');return;}
  status('');form.reset();form.hidden=false;open.hidden=true;open.setAttribute('aria-expanded','true');fields[0].focus();
 });
 cancel.addEventListener('click',()=>{if(!busy){status('');close(true);}});
 window.addEventListener('hashchange',()=>{if(location.hash!=='#acesso'){status('');close();}});
 auth.onAuthStateChanged(u=>{if(!u||(actingUid&&actingUid!==u.uid)){status('');close();}});
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  const user=currentUser();if(busy||form.hidden||!user||location.hash!=='#acesso')return;
  const [old,next,repeat]=fields.map(x=>x.value);
  if(next.length<10){status('Usa pelo menos 10 caracteres.');fields[1].focus();return;}
  if(next!==repeat){status('As novas palavras-passe não coincidem.');fields[2].focus();return;}
  if(next===old){status('Escolhe uma palavra-passe diferente da atual.');fields[1].focus();return;}
  const turn=++version;actingUid=user.uid;
  const same=()=>turn===version&&currentUser()?.uid===user.uid&&location.hash==='#acesso';
  form.reset();lock(true);status('A confirmar a palavra-passe atual…');
  try{
   if(await confirmedUid()!==user.uid||!same()){if(same())status('Volta a entrar na tua conta.');return;}
   await reauthenticateWithCredential(user,EmailAuthProvider.credential(user.email,old));
   if(!same())return;
   await updatePassword(user,next);
   if(same()){close();status('Palavra-passe alterada. Usa a nova palavra-passe no próximo início de sessão.');}
  }catch(err){
   if(!same())return;
   const code=err?.code;
   if(['auth/invalid-credential','auth/wrong-password','auth/invalid-login-credentials'].includes(code))status('A palavra-passe atual está incorreta.');
   else if(code==='auth/too-many-requests')status('Demasiadas tentativas. Espera um pouco antes de voltares a tentar.');
   else if(['auth/weak-password','auth/password-does-not-meet-requirements'].includes(code))status('Escolhe uma palavra-passe mais forte.');
   else status('Não foi possível confirmar a alteração. Confirma a ligação e volta a tentar.');
  }finally{lock(false);}
 });
}
