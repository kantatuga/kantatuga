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
 search:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 5 5',
 play:'m6 3 15 9-15 9z',dot:'M12 12h.01'
};
const doc=document;
const el=id=>doc.getElementById(id);
function node(tag,cls='',content){const n=doc.createElement(tag);if(cls)n.className=cls;if(content!==undefined)n.textContent=content;return n;}
function icon(key){const n=doc.createElementNS(svgNS,'svg');n.setAttribute('viewBox','0 0 24 24');n.setAttribute('aria-hidden','true');n.setAttribute('focusable','false');if(key==='mic')n.classList.add('tg-mic-solid');const p=doc.createElementNS(svgNS,'path');p.setAttribute('d',glyphs[key]);n.append(p);return n;}
function button(text,fn,{glyph,cls='',label}={}){const b=node('button','tg-button '+cls);b.type='button';b.setAttribute('aria-label',label||text);b.title=label||text;if(glyph)b.append(icon(glyph));if(text)b.append(node('span','',text));b.addEventListener('click',fn);return b;}
function text(n,value){if(n.textContent!==value)n.textContent=value;}
const fmt=s=>[Math.floor((Number(s)||0)/60),Math.max(0,Math.floor(Number(s)||0))%60].map((n,i)=>i?String(n).padStart(2,'0'):String(n)).join(':');
const fold=s=>String(s).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('pt-PT');
async function loadStyle(){
 const link=node('link');link.rel='stylesheet';link.href=new URL('./tugamaster-palco-android-r3.css',import.meta.url);
 await new Promise((ok,no)=>{const timeout=setTimeout(()=>{link.remove();no(Error('Não foi possível carregar o visual.'));},3000);link.onload=()=>{clearTimeout(timeout);ok();};link.onerror=()=>{clearTimeout(timeout);link.remove();no(Error('Estilo indisponível.'));};doc.head.append(link);});
}
export async function installTugamasterLayout(accountName,api){
 if(installed){installed.enable(accountName);return;}
 await loadStyle();
 if(!api.authorized())return;
 const main=el('inicio'), oldStage=el('stage-view'), oldFooter=el('panel-copyright');
 const top=node('header','tg-top'), nav=node('nav','tg-nav');nav.setAttribute('aria-label','Menu da tugamaster');
 const brand=node('span','tg-brand','KantaTuga'), account=node('span','tg-account'), accountText=node('span','',accountName);
 account.append(icon('user'),accountText);top.append(brand,nav,account);main.prepend(top);
 const groups=[
  ['mic','Palco principal',[['Palco principal','#inicio']]],
  ['music','Catálogos',[['Catálogo interno','#catalogo-interno'],['Catálogo externo','#catalogo-externo'],['Sugestões pedidas','#sugestoes-pedidas']]],
  ['people','Concurso',[['Concurso','#concurso']]],
  ['calendar','Agenda',[['Agenda','#agenda']]],
  ['stats','Estatísticas',[['Estatísticas','#estatisticas-evento']]],
  ['settings','Definições',[['Conteúdos Página','#conteudos-pagina'],['Acesso','#acesso'],['Suporte','#suporte'],['Sair da conta',null]]]
 ];
 const chooser=[];
 for(const [glyph,label,links] of groups){
  let trigger,wrapper;
  if(links.length===1){
   trigger=node('a','tg-button tg-nav-button');trigger.href=links[0][1];trigger.setAttribute('aria-label',label);trigger.title=label;trigger.append(icon(glyph));wrapper=trigger;
  } else {
   wrapper=node('details','tg-pop');
   trigger=node('summary','tg-button tg-nav-button');trigger.setAttribute('aria-label',label);trigger.title=label;trigger.append(icon(glyph));
   const list=node('div','tg-poplist');
   for(const [caption,url] of links){
    if(url){const a=node('a','',caption);a.href=url;a.addEventListener('click',()=>{wrapper.open=false;});list.append(a);}
    else list.append(button(caption,()=>{wrapper.open=false;api.logout();}));
   }
   wrapper.append(trigger,list);
   wrapper.addEventListener('toggle',()=>{if(wrapper.open)for(const d of nav.querySelectorAll('details'))if(d!==wrapper)d.open=false;});
   wrapper.addEventListener('keydown',e=>{if(e.key==='Escape'){wrapper.open=false;trigger.focus();}});
  }
  nav.append(wrapper);chooser.push({trigger,links});
 }
 doc.addEventListener('pointerdown',e=>{for(const popup of nav.querySelectorAll('details[open]'))if(!popup.contains(e.target))popup.open=false;});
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
 const cues=node('div','tg-cues');
 function cue(kind,heading,glyph){
  const n=node('section','tg-cue tg-'+kind), emblem=node('div','tg-emblem'), caption=node('div','tg-cue-copy');
  const h=node('h2','',heading), person=node('p','tg-person'), song=node('p','tg-song');
  emblem.append(icon(glyph));caption.append(h,person,song);n.append(emblem,caption);cues.append(n);
  return {n,h,person,song};
 }
 const current=cue('current','A cantar agora','mic'), following=cue('next','A seguir','next');
 const progress=node('div','tg-progress'), bar=node('progress'), time=node('span'), total=node('span');
 bar.setAttribute('aria-label','Progresso da atuação');progress.append(time,bar,total);
 const stop=button('',()=>run('stop'),{glyph:'stop',cls:'tg-stop',label:'Terminar atuação'});
 const resume=button('Retomar',()=>run('resume'),{glyph:'play'});
 const upcoming=node('span','tg-pill','Aguarda chamada');
 current.n.append(progress,stop,resume);following.n.append(upcoming);
 const work=node('div','tg-work'), tools=node('div','tg-tools'), tabs=node('div','tg-tabs');
 tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Listas do Palco');
 const panes={fila:'Fila de pedidos',reserva:'Reserva',concluidas:'Concluídas'}, labels={};
 let selected='fila', stamp='', routed=false, enabled=false;
 for(const [id,title] of Object.entries(panes)){
  const b=button(title,()=>{selected=id;draw(true);},{cls:'tg-tab'});
  const count=node('span','tg-count');b.append(count);tabs.append(b);labels[id]={b,count};
 }
 const searchLabel=node('label','tg-search'), search=node('input');search.type='search';search.placeholder='Procurar pedido';search.setAttribute('aria-label','Procurar pedido');
 searchLabel.append(icon('search'),search);search.addEventListener('input',()=>draw(true));
 tools.append(tabs,searchLabel);
 const table=node('table','tg-table'), head=node('thead'), headRow=node('tr'), body=node('tbody');
 table.setAttribute('aria-label','Fila de pedidos do novo Palco');
 for(const label of ['#','Participante','Música','Artista','Estado','Ações']){const th=node('th','',label);th.scope='col';headRow.append(th);}
 head.append(headRow);table.append(head,body);
 const tableArea=node('div','tg-tableframe');tableArea.setAttribute('role','region');tableArea.setAttribute('aria-label','Tabela de pedidos');tableArea.tabIndex=0;tableArea.append(table);
 const scrollHint=node('p','tg-scroll-hint','Desliza a tabela para ver as ações →');
 const notice=node('div','tg-notice'), noticeText=node('span');noticeText.setAttribute('role','status');
 const undo=button('Desfazer',()=>run('undo'),{cls:'tg-undo'});
 notice.append(icon('check'),noticeText,undo);work.append(tools,scrollHint,tableArea,notice);
 const status=node('div','tg-status'), limits=node('div','tg-limits'), segment=node('div','tg-segments'), choices=[];
 segment.setAttribute('role','group');segment.setAttribute('aria-label','Limite por pessoa');
 for(const n of [0,1,2,3,4,5]){const b=button(n===0?'Sem limite':String(n),()=>run('limit',{max:n}),{label:n===0?'Sem limite':n+' músicas por pessoa'});choices.push(b);segment.append(b);}
 limits.append(node('span','','Limite por pessoa:'),segment);
 const manual=node('div','tg-manual');manual.append(icon('play'),node('span','','Início manual (sem reprodução automática)'));
 const connected=node('span','tg-connected'), totals=node('span','tg-totals');
 status.append(limits,manual,connected,totals);
 const confirmation=node('div','tg-confirm'), confirmText=node('span');confirmText.setAttribute('role','status');
 confirmation.append(confirmText,button('Cancelar',()=>run('cancelEnd')),button('Confirmar e guardar PDF',()=>run('confirmEnd'),{cls:'tg-primary'}));
 const options=node('details','tg-options');
 const fields=node('div','tg-fields'), checkboxes=new Map();
 options.append(node('summary','','Mais opções'),fields);
 for(const [key,label] of [['enabled','Limites ativos'],['pendingOnly','Contar só pedidos em espera'],['duplicates','Impedir músicas duplicadas'],['approval','Exigir aprovação prévia']]){
  const cb=node('input');cb.type='checkbox';cb.addEventListener('change',()=>run('limit',{[key]:cb.checked}));
  const lab=node('label');lab.append(cb,' '+label);fields.append(lab);checkboxes.set(key,cb);
 }
 const delayLabel=node('label','','Intervalo entre pedidos '), delay=node('select');
 for(const n of [0,2,5,10,15,20,30]){const option=node('option','',n===0?'Sem espera':n+' min');option.value=String(n);delay.append(option);}
 delay.addEventListener('change',()=>run('limit',{delay:Number(delay.value)}));delayLabel.append(delay);fields.append(delayLabel);
 const clear=button('Limpar fila',()=>run('clear'),{glyph:'trash'}), clearFinished=button('Limpar concluídas',()=>run('clearFinished'),{glyph:'trash'});
 fields.append(clear,clearFinished);
 const approvals=node('div','tg-approvals'), approvalsTitle=node('h3','','Pedidos a aguardar aprovação');
 approvals.append(approvalsTitle);
 const approvalsList=node('ul');approvals.append(approvalsList);
 options.append(approvals);
 stage.append(session,confirmation,cues,work,options,status);
 function run(action,arg){
  if(!enabled||!routed||!api.authorized())return;
  api.command(action,arg);draw();requestAnimationFrame(()=>draw());
 }
 function drawRows(s){
  const pending=s.queue,reserved=s.reserve,finished=s.finished, list={fila:pending,reserva:reserved,concluidas:finished}[selected];
  const query=selected==='fila'?fold(search.value.trim()):'';
  scrollHint.hidden=!list.length;
  const display=list.filter(r=>!query||fold([r.person,r.song,r.artist].join(' ')).includes(query));
  const signature=JSON.stringify([selected,query,display,s.current?.id,s.active]);
  if(signature===stamp)return;
  stamp=signature;
  const focused=doc.activeElement?.dataset?.tgFocus;
  const fragment=doc.createDocumentFragment();
  for(const entry of display){
   const i=list.indexOf(entry),first=i===0&&selected==='fila';
   const tr=node('tr',first?'tg-first':'');tr.dataset.id=String(entry.id);
   for(const [label,value] of [['N.º',String(i+1).padStart(2,'0')],['Participante',entry.person],['Música',entry.song],['Artista',entry.artist]]){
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
  if(!display.length){const tr=node('tr','tg-empty'), td=node('td','',query?'Não foram encontrados pedidos.':selected==='reserva'?'Ainda não há pedidos em reserva.':selected==='concluidas'?'Ainda não há atuações concluídas.':'Ainda não há pedidos na fila.');td.colSpan=6;tr.append(td);fragment.append(tr);}
  body.replaceChildren(fragment);
  if(focused)Array.from(body.querySelectorAll('button:not(:disabled)')).find(b=>b.dataset.tgFocus===focused)?.focus({preventScroll:true});
 }
 let approvalsKey='';
 function draw(){
  if(!enabled||!routed||!api.authorized())return;
  const s=api.snapshot();
  text(eventText,s.session||'Nenhuma sessão em curso');text(live,s.active?(s.receiving?'Em direto':'Sessão aberta'):'Sem sessão');
  live.dataset.on=String(s.active&&s.receiving);
  create.hidden=s.active;create.disabled=!s.canCreate;end.hidden=!s.active;end.disabled=!s.canEnd;
  confirmation.hidden=!s.confirm;text(confirmText,s.confirm||'');
  text(current.person,s.current?.person||'Palco livre');
  text(current.song,s.current?.song||'Aguardam-se pedidos na fila');
  text(following.person,s.queue[0]?.person||'Sem pedido a seguir');
  text(following.song,s.queue[0]?.song||'');
  current.h.dataset.on=String(!!s.current);upcoming.hidden=!s.queue.length;
  progress.hidden=!s.current;stop.hidden=!s.current;resume.hidden=!s.recover;
  if(s.current){bar.max=Math.max(1,s.total);bar.value=Math.min(s.time,bar.max);text(time,fmt(s.time));text(total,fmt(s.total));}
  const sizes={fila:s.queue.length,reserva:s.reserve.length,concluidas:s.finished.length};
  for(const [id,{b,count}] of Object.entries(labels)){b.setAttribute('aria-pressed',String(selected===id));count.hidden=id==='fila';text(count,String(sizes[id]));}
  searchLabel.hidden=selected!=='fila';drawRows(s);
  notice.hidden=!(s.notice||s.undo);text(noticeText,s.undo||s.notice||'');undo.hidden=!s.undo;
  for(let i=0;i<choices.length;i++){choices[i].setAttribute('aria-pressed',String(s.rules.enabled&&s.rules.max===i));choices[i].disabled=!s.rules.enabled;}
  for(const [key,cb] of checkboxes){cb.checked=!!s.rules[key];cb.disabled=key!=='enabled'&&!s.rules.enabled;}
  if(doc.activeElement!==delay)delay.value=String(s.rules.delay);
  delay.disabled=!s.rules.enabled;clear.disabled=!s.active||!s.queue.length||!!s.current;clearFinished.disabled=!s.finished.length;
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
  routed=!oldStage.hidden;
  stage.hidden=!routed||!enabled;
  for(const {trigger,links} of chooser){const active=links.some(l=>l[1]===hash)||(trigger.tagName==='A'&&trigger.hash==='#inicio'&&routed);
   if(active)trigger.setAttribute('aria-current','page');else trigger.removeAttribute('aria-current');}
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
