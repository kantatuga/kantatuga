import {EmailAuthProvider,reauthenticateWithCredential,updatePassword} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';

export function installOwnPasswordChange({auth,available,confirmedUid}){
 const demoTitle=document.getElementById('ac-users-title');
 const demo=demoTitle?.closest('section');
 if(!demo||document.getElementById('kt-own-password'))return;
 const view=document.createElement('section');view.className='cat-section kt-acesso';view.id='kt-own-password';
 view.setAttribute('aria-labelledby','kt-own-password-title');
 view.innerHTML=`<h2 class="panel-heading ac-heading" id="kt-own-password-title">
 <span class="icon-cell" aria-hidden="true"><svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/></svg></span>
 <span class="panel-label">Alterar palavra-passe</span></h2>
 <p class="ac-note">Altera a palavra-passe da tua conta. A nova palavra-passe deve ter pelo menos 10 caracteres.</p>
 <div class="ac-linha ac-utilizador"><span>Nome de utilizador</span><span data-own-username></span></div>
 <form id="kt-own-password-form">
  <div class="ac-fields">
   <div class="ac-linha"><label for="kt-own-current">Palavra-passe atual</label><span class="ac-campo"><input id="kt-own-current" type="password" name="current" autocomplete="current-password" required><button class="ac-olho" type="button" aria-controls="kt-own-current" aria-pressed="false" aria-label="Mostrar: Palavra-passe atual"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/><path class="ac-risco" d="M4 20 20 4"/></svg></button></span></div>
   <div class="ac-linha"><label for="kt-own-next">Nova palavra-passe</label><span class="ac-campo"><input id="kt-own-next" type="password" name="next" autocomplete="new-password" minlength="10" required><button class="ac-olho" type="button" aria-controls="kt-own-next" aria-pressed="false" aria-label="Mostrar: Nova palavra-passe"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/><path class="ac-risco" d="M4 20 20 4"/></svg></button></span></div>
   <div class="ac-linha"><label for="kt-own-repeat">Repetir palavra-passe</label><span class="ac-campo"><input id="kt-own-repeat" type="password" name="repeat" autocomplete="new-password" minlength="10" required><button class="ac-olho" type="button" aria-controls="kt-own-repeat" aria-pressed="false" aria-label="Mostrar: Repetir palavra-passe"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/><path class="ac-risco" d="M4 20 20 4"/></svg></button></span></div>
  </div>
  <div class="ac-toolbar">
   <button type="submit" class="btn purple">Guardar nova palavra-passe</button>
   <button type="button" class="btn" data-cancel>Limpar campos</button>
  </div>
 </form>
 <div class="ac-toolbar"><output role="status" aria-live="polite"></output></div>`;
 demo.closest('#access-view').prepend(view);demo.hidden=true;
 const form=view.querySelector('form'), cancel=view.querySelector('[data-cancel]'), msg=view.querySelector('output');
 const fields=[form.elements.current,form.elements.next,form.elements.repeat];
 const eyes=[...form.querySelectorAll('.ac-olho')];
 const username=view.querySelector('[data-own-username]');
 function showField(i,shown){
  const field=fields[i],button=eyes[i];
  field.type=shown?'text':'password';
  button.setAttribute('aria-pressed',String(shown));
  button.setAttribute('aria-label',(shown?'Ocultar: ':'Mostrar: ')+field.labels[0].textContent);
 }
 function resetFields(){fields.forEach((_,i)=>showField(i,false));form.reset();}
 eyes.forEach((button,i)=>button.addEventListener('click',()=>{if(currentUser()&&!busy&&location.hash==='#acesso')showField(i,fields[i].type==='password');}));
 let busy=false,version=0,actingUid='';
 const currentUser=()=>available()&&auth.currentUser?.email&&auth.currentUser.providerData.some(p=>p.providerId==='password')?auth.currentUser:null;
 function status(text){msg.textContent=text;}
 function clear(focus=false){
  ++version;actingUid='';resetFields();
  if(focus)fields[0].focus();
 }
 function lock(value){
  busy=value;
  for(const node of [...fields,...form.querySelectorAll('button')])node.disabled=value;
 }
 cancel.addEventListener('click',()=>{if(!busy){status('');clear(true);}});
 window.addEventListener('hashchange',()=>{if(location.hash!=='#acesso'){status('');clear();}});
 let displayUid='';
 function renderUsername(){
  const user=currentUser(),email=user?.email||'';
  const uid=user?.uid||'';
  if(displayUid&&uid!==displayUid){status('');clear();}
  displayUid=uid;
  username.textContent=available()&&/@[^@]+[.]login[.]kantatuga[.]invalid$/i.test(email)?email.split('@')[0]:'';
 }
 renderUsername();
 auth.onAuthStateChanged(u=>{if(!u||(actingUid&&actingUid!==u.uid)){status('');clear();}renderUsername();});
 window.addEventListener('hashchange',renderUsername);
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  const user=currentUser();if(busy||location.hash!=='#acesso')return;
  if(!user){status('Volta a entrar na tua conta para alterar a palavra-passe.');return;}
  const [old,next,repeat]=fields.map(x=>x.value);
  if(next.length<10){status('Usa pelo menos 10 caracteres.');fields[1].focus();return;}
  if(next!==repeat){status('As novas palavras-passe não coincidem.');fields[2].focus();return;}
  if(next===old){status('Escolhe uma palavra-passe diferente da atual.');fields[1].focus();return;}
  const turn=++version;actingUid=user.uid;
  const same=()=>turn===version&&currentUser()?.uid===user.uid&&location.hash==='#acesso';
  resetFields();lock(true);status('A confirmar a palavra-passe atual…');
  try{
   if(await confirmedUid()!==user.uid||!same()){if(same())status('Volta a entrar na tua conta.');return;}
   await reauthenticateWithCredential(user,EmailAuthProvider.credential(user.email,old));
   if(!same())return;
   await updatePassword(user,next);
   if(same()){clear();status('Palavra-passe alterada. Usa a nova palavra-passe no próximo início de sessão.');}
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
