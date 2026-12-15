/* Tugamaster standalone presentation. No Firebase, storage or public routes here. */
let installed;
const svgNS='http://www.w3.org/2000/svg';
const glyphs={
 mic:'M15.9 1.8a5.8 5.8 0 0 1 5 8.7l-8.6-5a5.8 5.8 0 0 1 3.6-3.7ZM11.9 6.7l8.4 4.9a5.8 5.8 0 0 1-8.4-4.9Zm-.5 4.1a7 7 0 0 0 3.6 3.5l-9.8 8a1.8 1.8 0 0 1-2.5-2.4z',
 music:'M9 17V5l11-2v12M9 17a3 2 0 1 1-6 0 3 2 0 1 1 6 0Zm11-2a3 2 0 1 1-6 0 3 2 0 1 1 6 0Z',
 people:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7-8a4 4 0 0 1 0 8',
 calendar:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4',
 stats:'M3 21h18M6 17v-6m6 6V7m6 10V3',
 settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM9 3h6l.5 2.5 2 .9 2.4-1 2.1 3.8-1.6 1.8v2l1.6 1.8-2.1 3.8-2.4-1-2 .9L15 21H9l-.5-2.5-2-.9-2.4 1L2 14.8 3.6 13v-2L2 9.2l2.1-3.8 2.4 1 2-.9z',
 user:'M4 21v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
 layers:'m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5M3 16l9 5 9-5',
 power:'M12 2v10m5-7a8 8 0 1 1-10 0',
 next:'m5 5 8 7-8 7Zm8 0 8 7-8 7Z',
 stop:'M5 5h14v14H5z', check:'m4 12 5 5L20 6',
 trash:'M3 6h18M10 10v7m4-7v7M6 6l1 14h10l1-14M9 6V3h6v3',
 up:'M12 20V4m-6 6 6-6 6 6',down:'M12 4v16m-6-6 6 6 6-6',
 clock:'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Zm0 4v5l3 2',
 play:'m6 3 15 9-15 9z',dot:'M12 12h.01'
};
const doc=document;
const el=id=>doc.getElementById(id);
function node(tag,cls='',content){const n=doc.createElement(tag);if(cls)n.className=cls;if(content!==undefined)n.textContent=content;return n;}
function icon(key){const n=doc.createElementNS(svgNS,'svg');n.setAttribute('viewBox','0 0 24 24');n.setAttribute('aria-hidden','true');n.setAttribute('focusable','false');if(key==='mic')n.classList.add('tg-mic-solid');const p=doc.createElementNS(svgNS,'path');p.setAttribute('d',glyphs[key]);n.append(p);return n;}
function button(text,fn,{glyph,cls='',label}={}){const b=node('button','tg-button '+cls);b.type='button';b.setAttribute('aria-label',label||text);b.title=label||text;if(glyph)b.append(icon(glyph));if(text)b.append(node('span','',text));b.addEventListener('click',fn);return b;}
function text(n,value){if(n.textContent!==value)n.textContent=value;}
const fmt=s=>[Math.floor((Number(s)||0)/60),Math.max(0,Math.floor(Number(s)||0))%60].map((n,i)=>i?String(n).padStart(2,'0'):String(n)).join(':');
async function loadStyle(){
 const link=node('link');link.rel='stylesheet';link.href=new URL('./tugamaster-palco-android-r5.css',import.meta.url);
 await new Promise((ok,no)=>{const timeout=setTimeout(()=>{link.remove();no(Error('Não foi possível carregar o visual.'));},3000);link.onload=()=>{clearTimeout(timeout);ok();};link.onerror=()=>{clearTimeout(timeout);link.remove();no(Error('Estilo indisponível.'));};doc.head.append(link);});
}
export async function installTugamasterLayout(accountName,api){
 if(installed){installed.enable(accountName);return;}
 await loadStyle();
 if(!api.authorized())return;
 const main=el('inicio'), oldStage=el('stage-view'), oldFooter=el('panel-copyright');
 const top=node('header','tg-top'), nav=node('nav','tg-nav');nav.setAttribute('aria-label','Menu da tugamaster');
 const brand=node('span','tg-brand','KantaTuga'), account=node('span','tg-account'), accountText=node('span','',accountName);
 const leave=button('',()=>api.logout(),{glyph:'power',cls:'tg-logout',label:'Sair da conta'});
 account.append(icon('user'),accountText,leave);top.append(brand,nav,account);main.prepend(top);
 const stageLink=node('a','tg-button tg-nav-button');stageLink.href='#inicio';stageLink.title='Palco principal';stageLink.setAttribute('aria-label','Palco principal');stageLink.setAttribute('aria-current','page');stageLink.append(icon('mic'));nav.append(stageLink);
 const stage=node('section','tg-stage');stage.id='tugamaster-palco';stage.setAttribute('aria-label','Palco principal');
 oldStage.after(stage);
 const footer=node('footer','tg-legal');footer.setAttribute('aria-label','Direitos de autor e suporte');
 const support=node('div','tg-support');support.append('Suporte: ');
 for(const [url,label] of [['mailto:somosanimasom@gmail.com','somosanimasom@gmail.com'],['tel:+351962185556','962185556']]){
  if(url.startsWith('tel:'))support.append(' | Telemóvel: ');
  const a=node('a','',label);a.href=url;support.append(a);
 }
 const footerName=node('span','',accountName);
 footer.append(node('span','','© 2026 KantaTuga · Todos os direitos reservados'),footerName,support);oldFooter.after(footer);
 const session=node('div','tg-session'), title=node('h1','','Palco principal'), event=node('div','tg-event'), eventText=node('span'), live=node('span','tg-live');
 event.append(icon('layers'),eventText);
 const end=button('Terminar sessão',()=>run('end'),{glyph:'power'}), create=button('Criar sessão',()=>run('create'),{glyph:'calendar'});
 session.append(title,event,live,create,end);
 const metrics=node('section','tg-metrics');metrics.setAttribute('aria-label','Indicadores da sessão');
 const metricValues=['Participantes nesta sessão','Pedidos processados','Tempo da sessão'].map((label,i)=>{
  const card=node('div','tg-metric'),graphic=node('span','tg-metric-icon'),copy=node('div','tg-metric-text'),value=node('span','tg-metric-value');
  graphic.append(icon(['people','check','clock'][i]));copy.append(node('span','tg-metric-label',label),value);card.append(graphic,copy);metrics.append(card);return value;
 });
 const cueArea=node('div','tg-cues-area'),cues=node('div','tg-cues'),songTime=node('div','tg-song-time');
 songTime.setAttribute('role','timer');songTime.setAttribute('aria-label','Tempo decorrido e duração da música');
 cueArea.append(cues,songTime);
 function cue(kind,heading){
  const n=node('section','tg-cue tg-'+kind),head=node('header','tg-cue-head'),body=node('div','tg-cue-body'),caption=node('div','tg-cue-copy');
  const h=node('h2','',heading),person=node('p','tg-person'),song=node('p','tg-song'),artist=node('p','tg-artist');
  const cover=node('div','tg-cover'),art=node('img'),fallback=node('img');
  art.alt='';art.referrerPolicy='no-referrer';art.decoding='async';art.hidden=true;
  fallback.alt='';fallback.src=new URL('../../assets/capa-musica-neutra.svg',import.meta.url);
  art.addEventListener('load',()=>{if(art.naturalWidth){art.hidden=false;fallback.hidden=true;}});
  art.addEventListener('error',()=>{art.hidden=true;fallback.hidden=false;});
  let shown='';
  function updateCover(url){
   if(url===shown)return;shown=url;art.hidden=true;fallback.hidden=false;if(url)art.src=url;else art.removeAttribute('src');
  }
  cover.append(fallback,art);caption.append(person,song,artist);
  head.append(h);body.append(cover,caption);n.append(head,body);cues.append(n);
  return {n,h,head,cover,person,song,artist,updateCover};
 }
 const current=cue('current','A cantar agora'), following=cue('next','A seguir');
 const controls=node('div','tg-player-controls');
 controls.setAttribute('role','group');controls.setAttribute('aria-label','Comandos da atuação');
 const stop=button('',()=>run('stop'),{glyph:'stop',cls:'tg-stop',label:'Terminar atuação'});
 const resume=button('',()=>run('resume'),{glyph:'play',cls:'tg-resume',label:'Retomar atuação'});
 const upcoming=node('span','tg-pill tg-next-status','Aguarda chamada');
 controls.append(stop,resume);session.insertBefore(controls,create);following.head.append(upcoming);
 const work=node('div','tg-work'), tools=node('div','tg-tools'), tabs=node('div','tg-tabs');
 tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Listas do Palco');
 const panes={fila:'Fila de pedidos',reserva:'Reserva',concluidas:'Concluídas'}, labels={};
 let selected='fila', stamp='', routed=false, enabled=false;
 for(const [id,title] of Object.entries(panes)){
  const b=button(title,()=>{selected=id;draw(true);},{cls:'tg-tab'});
  const count=node('span','tg-count');b.append(count);tabs.append(b);labels[id]={b,count};
 }
 tools.append(tabs);
 const table=node('table','tg-table'), head=node('thead'), headRow=node('tr'), body=node('tbody');
 table.setAttribute('aria-label','Fila de pedidos do novo Palco');
 for(const label of ['#','Participante','Artista','Música','Estado','Ações']){const th=node('th','',label);th.scope='col';headRow.append(th);}
 head.append(headRow);table.append(head,body);
 const tableArea=node('div','tg-tableframe');tableArea.setAttribute('role','region');tableArea.setAttribute('aria-label','Tabela de pedidos');tableArea.tabIndex=0;tableArea.append(table);
 const scrollHint=node('p','tg-scroll-hint','Desliza a tabela para ver as ações →');
 const notice=node('div','tg-notice'), noticeText=node('span');noticeText.setAttribute('role','status');
 const undo=button('Desfazer',()=>run('undo'),{cls:'tg-undo'});
 notice.append(icon('check'),noticeText,undo);work.append(tools,scrollHint,tableArea,notice);
 const status=node('div','tg-status'), limits=node('section','tg-limits'), segment=node('div','tg-segments'), choices=[];
 segment.setAttribute('role','group');segment.setAttribute('aria-label','Limite por pessoa');
 for(const n of [0,1,2,3,4,5]){const b=button(n===0?'Sem limite':String(n),()=>run('limit',{max:n}),{label:n===0?'Sem limite':n+' músicas por pessoa'});choices.push(b);segment.append(b);}
 const limitTitle=node('h2','tg-limit-title','Limite por pessoa');limitTitle.id='tg-limit-title';limits.setAttribute('aria-labelledby',limitTitle.id);limits.append(limitTitle,segment);
 const manual=node('div','tg-manual');manual.append(icon('play'),node('span','','Sem reprodução automática'));
 const connected=node('span','tg-connected'), totals=node('span','tg-totals');
 const startCard=node('section','tg-start-card'),startTitle=node('h2','tg-start-title','Início manual'), connectionCell=node('div','tg-connection-cell');
 startTitle.id='tg-start-title';startCard.setAttribute('aria-labelledby',startTitle.id);
 connectionCell.append(connected);status.append(manual,connectionCell,totals);startCard.append(startTitle,status);
 const confirmation=node('div','tg-confirm'), confirmText=node('span');confirmText.setAttribute('role','status');
 confirmation.append(confirmText,button('Cancelar',()=>run('cancelEnd')),button('Confirmar e guardar PDF',()=>run('confirmEnd'),{cls:'tg-primary'}));
 const approvals=node('div','tg-approvals'), approvalsTitle=node('h3','','Pedidos a aguardar aprovação');
 approvals.append(approvalsTitle);
 const approvalsList=node('ul');approvals.append(approvalsList);
 stage.append(session,confirmation,metrics,cueArea,work,approvals,limits,startCard);
 function run(action,arg){
  if(!enabled||!routed||!api.authorized())return;
  api.command(action,arg);draw();requestAnimationFrame(()=>draw());
 }
 function drawRows(s){
  const pending=s.queue,reserved=s.reserve,finished=s.finished, list={fila:pending,reserva:reserved,concluidas:finished}[selected];
  scrollHint.hidden=!list.length;
  const signature=JSON.stringify([selected,list,s.current?.id,s.active]);
  if(signature===stamp)return;
  stamp=signature;
  const focused=doc.activeElement?.dataset?.tgFocus;
  const fragment=doc.createDocumentFragment();
  for(const entry of list){
   const i=list.indexOf(entry),first=i===0&&selected==='fila';
   const tr=node('tr',first?'tg-first':'');tr.dataset.id=String(entry.id);
   for(const [label,value] of [['N.º',String(i+1).padStart(2,'0')],['Participante',entry.person],['Artista',entry.artist],['Música',entry.song]]){
    const c=node('td','',value);c.dataset.label=label;tr.append(c);
   }
   const state=node('td','tg-state-cell');state.dataset.label='Estado';
   state.append(node('span','tg-pill',selected==='reserva'?'Em reserva':selected==='concluidas'?'Concluída':first?(s.current?'A seguir':'Pronto a chamar'):'Na fila'));
   const actionsCell=node('td','tg-action-cell'), actions=node('div','tg-actions');
   const add=(name,glyph,action,arg,disabled=false,visible='',cls='')=>{
    const b=button(visible,()=>run(action,arg),{glyph,label:name,cls});b.disabled=disabled;b.dataset.tgFocus=selected+'-'+entry.id+'-'+action+(arg?.dir||'');actions.append(b);
   };
   if(selected==='fila'){
    add('Chamar '+entry.person,'check','call',{id:entry.id},!s.active||!!s.current,first?'Chamar':'','tg-primary tg-call');
    add('Enviar para a reserva: '+entry.person,'calendar','reserve',{id:entry.id},!s.active);
    add('Eliminar pedido: '+entry.person,'trash','remove',{id:entry.id},!s.active);
    add('Subir pedido: '+entry.person,'up','move',{id:entry.id,dir:-1},i===0||!s.active);
    add('Descer pedido: '+entry.person,'down','move',{id:entry.id,dir:1},i===list.length-1||!s.active);
   }else if(selected==='reserva')add('Voltar à fila: '+entry.person,'next','restore',{id:entry.id},!s.active,'Voltar à fila');
   actionsCell.append(actions);tr.append(state,actionsCell);fragment.append(tr);
  }
  if(!list.length){const tr=node('tr','tg-empty'), td=node('td','',selected==='reserva'?'Ainda não há pedidos em reserva.':selected==='concluidas'?'Ainda não há atuações concluídas.':'Ainda não há pedidos na fila.');td.colSpan=6;tr.append(td);fragment.append(tr);}
  body.replaceChildren(fragment);
  if(focused)Array.from(body.querySelectorAll('button:not(:disabled)')).find(b=>b.dataset.tgFocus===focused)?.focus({preventScroll:true});
 }
 let approvalsKey='';
 function draw(){
  if(!enabled||!routed||!api.authorized())return;
  const s=api.snapshot();
  const secs=s.sessionSeconds||0;
  text(metricValues[0],String(s.participants||0));text(metricValues[1],String(s.processed||0));
  text(metricValues[2],[Math.floor(secs/3600),Math.floor(secs/60)%60,secs%60].map(n=>String(n).padStart(2,'0')).join(':'));
  text(eventText,s.session||'Nenhuma sessão em curso');text(live,s.active?(s.receiving?'Em direto':'Sessão aberta'):'Sem sessão');
  live.dataset.on=String(s.active&&s.receiving);
  create.hidden=s.active;create.disabled=!s.canCreate;end.hidden=!s.active;end.disabled=!s.canEnd;
  confirmation.hidden=!s.confirm;text(confirmText,s.confirm||'');
  text(current.person,s.current?.person||'Palco livre');
  text(current.song,s.current?.song||'Aguardam-se pedidos na fila');
  text(current.artist,s.current?.artist||'');current.artist.hidden=!s.current;current.cover.hidden=!s.current;current.updateCover(s.current?.cover||'');
  const next=s.queue[0];
  text(following.person,next?.person||'Sem pedido a seguir');
  text(following.song,next?.song||'');text(following.artist,next?.artist||'');
  following.artist.hidden=!next;following.cover.hidden=!next;following.updateCover(s.nextCover||'');
  current.h.dataset.on=String(!!s.current);upcoming.hidden=!s.queue.length;
  controls.hidden=!s.current;songTime.hidden=!s.current;stop.hidden=!s.current;resume.hidden=!s.recover;
  if(s.current){const seconds=Math.max(0,Number(s.time)||0),length=Math.max(0,Number(s.total)||0);text(songTime,length?fmt(Math.min(seconds,length))+' / '+fmt(length):fmt(seconds));}
  const sizes={fila:s.queue.length,reserva:s.reserve.length,concluidas:s.finished.length};
  for(const [id,{b,count}] of Object.entries(labels)){b.setAttribute('aria-pressed',String(selected===id));count.hidden=id==='fila';text(count,String(sizes[id]));}
  drawRows(s);
  notice.hidden=!(s.notice||s.undo);text(noticeText,s.undo||s.notice||'');undo.hidden=!s.undo;
  for(let i=0;i<choices.length;i++){choices[i].setAttribute('aria-pressed',String(s.rules.enabled&&s.rules.max===i));choices[i].disabled=!s.rules.enabled;}
  text(connected,s.online?'Ligado':'Sem ligação');connected.dataset.on=String(s.online);
  text(totals,sizes.fila+' na fila  ·  '+sizes.reserva+' em reserva');
  approvals.hidden=!s.approvals.length;
  const k=JSON.stringify(s.approvals);
  if(k!==approvalsKey){approvalsKey=k;approvalsList.replaceChildren(...s.approvals.map(r=>{
   const li=node('li','',r.person+' · '+r.song);
   li.append(button('Aprovar',()=>run('approve',{id:r.id,allow:true})),button('Recusar',()=>run('approve',{id:r.id,allow:false})));return li;
  }));}
 }
 function route(){
  const hash=location.hash||'#inicio';
  if(enabled&&hash!=='#inicio'&&!hash.startsWith('#ativar=')){location.replace('#inicio');return;}
  routed=!oldStage.hidden;
  stage.hidden=!routed||!enabled;
  draw();
 }
 const watcher=new MutationObserver(route);watcher.observe(oldStage,{attributes:true,attributeFilter:['hidden']});
 addEventListener('hashchange',()=>queueMicrotask(route));
 doc.addEventListener('kt-session-update',()=>queueMicrotask(draw));
 const timer=setInterval(draw,300);
 addEventListener('pagehide',e=>{if(!e.persisted){clearInterval(timer);watcher.disconnect();}});
 const enable=name=>{enabled=true;text(accountText,name);text(footerName,name);top.hidden=false;footer.hidden=false;doc.documentElement.classList.add('tugamaster-v3');route();};
 installed={enable,disable:()=>{enabled=false;top.hidden=stage.hidden=footer.hidden=true;doc.documentElement.classList.remove('tugamaster-v3');}};
 enable(accountName);
}
export function clearTugamasterLayout(){installed?.disable();}
