import {get,onValue,ref,runTransaction} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js';

export function installConcurso({db,auth,slug,available,clock,stage}){
 const el=id=>document.getElementById('kt-concurso-'+id);
 const buttons=Object.fromEntries(['abrir','fechar','revelar','ocultar'].map(id=>[id,el(id)]));
 const root='kt-concurso-v1/'+slug;
 const publicRef=ref(db,root+'/publico');
 let data=null, loaded=false, busy=false, result=null, verify=0,lastDraw='';
 let tally=0,tallyEvent='',stopTally=null;
 const tallyNode=el('total');
 function tallyUi(){
  const wanted=available()&&data?.fase==='aberta'&&location.hash==='#concurso'?data.evento:'';
  if(wanted!==tallyEvent){
   stopTally?.();stopTally=null;tally=0;tallyEvent=wanted;
   if(wanted)stopTally=onValue(ref(db,root+'/votos/'+wanted),snap=>{
    if(tallyEvent!==wanted)return;
    tally=snap.size;
    tallyNode.textContent=tally+(tally===1?' voto recebido':' votos recebidos');
   },()=>{if(tallyEvent===wanted)tallyNode.textContent='Total de votos indisponível.';});
  }
  tallyNode.hidden=!wanted;
  const text=tally+(tally===1?' voto recebido':' votos recebidos');
  if(wanted&&tallyNode.textContent!==text)tallyNode.textContent=text;
 }
 const closed=v=>v?.fase==='fechada';
 let selectedEvent=null;
 const omitted=new Set();
 const key=name=>name.normalize('NFC').trim().toLocaleLowerCase('pt-PT');
 const state=()=>{
  const base=stage();
  if((base?.id||null)!==selectedEvent){selectedEvent=base?.id||null;omitted.clear();}
  return base?{...base,allNames:base.names,names:base.names.filter(n=>!omitted.has(key(n)))}:null;
 };
 const namesFor=v=>Object.entries(v?.nomes||{});
 const ranked=(v,r)=>namesFor(v).map(([id,name])=>[id,name,r?.[id]??0]).sort((a,b)=>b[2]-a[2]||a[1].localeCompare(b[1],'pt-PT'));
 const say=s=>{el('estado').textContent=s;};
 function paint(){
  const local=state(), ok=available()&&loaded&&!busy;
  const open=data?.fase==='aberta', published=data?.fase==='publicada', retired=data?.fase==='retirada';
  const same=!!(local&&local.id===data?.evento);
  const phase=open?1:closed(data)||(same&&(published||retired))?2:0;
  [...document.getElementById('kt-concurso-etapas').children].forEach((item,i)=>{
   item.toggleAttribute('data-done',i<phase);
   if(i===phase)item.setAttribute('aria-current','step');
   else item.removeAttribute('aria-current');
  });
  const canOpen=!open&&!closed(data)&&!same&&!!local&&local.names.length>=2&&local.names.length<=100;
  el('sessao').textContent=local?.name||'Sem sessão selecionada';
  el('info').textContent=!available()?'Liga a conta no Palco Principal.':!loaded?'A confirmar a ligação ao concurso…':
   open?(clock()>=data.ate?'O prazo terminou. Fecha a votação para conferir o resultado.':'Votação aberta na Área de Participantes. O mesmo QR continua a funcionar.'):
   closed(data)?'Votação fechada. Confirma o resultado antes de o revelar.':
   published?'Resultado visível na Área de Participantes.':
   retired&&same?'Resultado retirado. Cria outra sessão para abrir um novo concurso.':
   !local?'Cria uma sessão no Palco Principal.':local.names.length>100?'Esta versão aceita até 100 participantes por votação.':local.names.length<2?'São precisos dois participantes com atuações terminadas.':'Confirma que estes participantes aceitam aparecer na página do evento.';
  buttons.abrir.hidden=open||closed(data)||(same&&(published||retired));buttons.abrir.disabled=!ok||!canOpen;
  buttons.fechar.hidden=!open;buttons.fechar.disabled=!ok;
  buttons.revelar.hidden=!closed(data);buttons.revelar.disabled=!ok||result===null;
  buttons.ocultar.hidden=!published;buttons.ocultar.disabled=!ok;
  tallyUi();
  const names=open||closed(data)||(published&&(!local||same))?ranked(data,result??data?.resultados):((local?.names||[]).map((name,i)=>['n'+i,name,0]));
  const editable=!!(local&&!open&&!closed(data)&&!same);
  el('limpar').hidden=!editable||!local.names.length;
  el('repor').hidden=!editable||!omitted.size;
  const drawing=JSON.stringify([names,editable,closed(data),published,result]);
  if(drawing===lastDraw)return;
  lastDraw=drawing;
  el('lista').replaceChildren(...names.map(([,name,n])=>{
   const li=document.createElement('li');
   const label=document.createElement('span');
   label.textContent=name+(closed(data)&&result||published?' · '+n+(n===1?' voto':' votos'):'');
   li.append(label);
   if(editable){
    const remove=document.createElement('button');remove.type='button';remove.className='btn';remove.textContent='Eliminar';
    remove.setAttribute('aria-label','Retirar '+name+' apenas do Concurso');
    remove.onclick=()=>{if(confirm('Retirar este participante apenas do Concurso?')){omitted.add(key(name));paint();(el('repor').hidden?el('limpar'):el('repor')).focus();}};
    li.append(remove);
   }
   return li;
  }));
 }
 async function refresh(v){
  const token=++verify;result=null;paint();
  if(!closed(v)||!available())return;
  try{
   const snap=await get(ref(db,root+'/votos/'+v.evento));
   if(token!==verify||!closed(data)||data.evento!==v.evento)return;
   const counts=Object.fromEntries(namesFor(v).map(([id])=>[id,0]));
   snap.forEach(row=>{const id=row.val();if(Object.hasOwn(counts,id))counts[id]++;});
   result=counts;
  }catch{if(token===verify)say('Não foi possível ler os votos. Volta a abrir o menu para tentar novamente.');}
  paint();
 }
 onValue(publicRef,s=>{loaded=true;data=s.val();void refresh(data);},()=>{loaded=false;paint();say('Concurso ainda não ligado.');});
 auth.onAuthStateChanged(()=>{queueMicrotask(()=>{paint();if(closed(data))void refresh(data);});});
 for(const e of ['kt-session-update','kt-concurso-stage'])document.addEventListener(e,paint);
 window.addEventListener('hashchange',()=>{paint();if(location.hash==='#concurso'&&closed(data))void refresh(data);});
 window.setInterval(()=>{if(location.hash==='#concurso')paint();},1500);
 async function change(label,make){
  if(busy||!available()||!loaded)return;
  busy=true;say('');paint();
  try{
   const change=await runTransaction(publicRef,make,{applyLocally:false});
   if(!change.committed)throw new Error('O estado entretanto mudou. Revê o concurso e volta a tentar.');
   say(label);
  }catch(error){say(error?.message?.includes('PERMISSION_DENIED')?'Não foi possível guardar. Confirma a ligação e as permissões do concurso.':'Não foi possível concluir. Revê o estado e tenta novamente.');}
  finally{busy=false;paint();}
 }
 el('limpar').onclick=()=>{
  const local=state();
  if(!local||!confirm('Limpar apenas a lista do Concurso? O histórico da sessão fica intacto.'))return;
  for(const name of local.allNames)omitted.add(key(name));
  paint();el('repor').focus();
 };
 el('repor').onclick=()=>{omitted.clear();paint();el('limpar').focus();};
 buttons.abrir.onclick=()=>{
  const local=state();if(!local||local.names.length<2||local.names.length>100||data?.evento===local.id||data?.fase==='aberta'||closed(data))return;
  if(!confirm('Abrir a votação e mostrar estes nomes ao público?'))return;
  const nomes=Object.fromEntries(local.names.map((name,i)=>['n'+i,name]));
  const ate=Math.floor(clock()+30*60000);
  void change('Votação aberta por até 30 minutos.',old=>!old||(old.evento!==local.id&&['publicada','retirada'].includes(old.fase))?{evento:local.id,fase:'aberta',ate,nomes}:undefined);
 };
 buttons.fechar.onclick=()=>{
  const wanted=data?.evento;
  void change('Votação fechada.',old=>old?.evento===wanted&&old.fase==='aberta'?{...old,fase:'fechada'}:undefined);
 };
 buttons.revelar.onclick=()=>{
  if(result===null||!closed(data))return;
  const counts=result,wanted=data.evento;
  void change('Resultado publicado na página do evento.',old=>old?.evento===wanted&&old.fase==='fechada'?{...old,fase:'publicada',ate:Math.floor(clock()+8*3600000),resultados:counts}:undefined);
 };
 buttons.ocultar.onclick=()=>{
  const wanted=data?.evento;
  void change('Resultado retirado da página pública.',old=>old?.evento===wanted&&old.fase==='publicada'?{evento:wanted,fase:'retirada',ate:old.ate}:undefined);
 };
 paint();
}
