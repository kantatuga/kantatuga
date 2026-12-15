/* Presentation only. The operator bridge calls this after validating the customer UID. */
let installed;
export function installTugamasterLayout(name,api) {
 if(installed){installed.account.textContent=name;installed.enable();return;}
 const el=id=>document.getElementById(id);
 const make=(tag,cls,label)=>{const n=document.createElement(tag);n.className=cls;if(label)n.textContent=label;return n;};
 const main=el('inicio'), oldNav=el('navigation'), menu=oldNav.querySelector('nav');
 const stage=el('stage-view'), grid=stage.querySelector(':scope > .grid');
 const footer=el('panel-copyright');
 const sessionTitle=stage.querySelector('.kt-event-intro > span');
 sessionTitle.classList.add('tuga-session-title');sessionTitle.textContent='Palco principal';sessionTitle.setAttribute('role','heading');sessionTitle.setAttribute('aria-level','1');
 const eventLabel=el('kt-event-state');
 const live=make('span','tuga-live');live.hidden=true;eventLabel.after(live);
 const sessionEnd=el('session-end');
 sessionEnd.querySelector('span').textContent='Terminar sessão';
 sessionEnd.title='Terminar sessão e guardar o PDF';
 const now=el('current'), next=el('next'), nextPanel=next.closest('section');
 const stop=make('button','tuga-stop','■');stop.type='button';stop.setAttribute('aria-label','Terminar atuação');stop.title='Terminar atuação';stop.hidden=true;
 stop.addEventListener('click',()=>{if(api.executing())api.stop();});
 now.after(stop);
 const badge=make('span','tuga-next-badge','Aguarda chamada');badge.hidden=true;
 next.after(badge);
 const rules=el('queue-rules-card'), limits=el('rules-max');
 for(const button of limits.querySelectorAll('button[data-value]')){
  button.setAttribute('aria-label',button.textContent);
  if(Number(button.dataset.value))button.textContent=button.dataset.value;
 }

 const statusbar=make('div','tuga-statusbar'), limitBlock=make('div','tuga-limit-block');
 limitBlock.append(make('span','tuga-limit-title','Limite por pessoa:'),limits);
 const manual=make('span','tuga-manual','▷ Início manual (sem reprodução automática)');
 const online=make('span','tuga-online');
 online.setAttribute('role','status');
 const totals=make('span','tuga-totals');
 statusbar.append(limitBlock,manual,online,totals);
 const advanced=make('details','tuga-settings');
 const advancedLabel=make('summary','','Mais opções');
 el('kt-sung').after(advanced,statusbar);
 advanced.append(advancedLabel,rules);
 const clear=el('queue-clear');advanced.append(clear);
 const queueHeader=el('queue-title');queueHeader.classList.add('tuga-former-queue-head');
 // Queue notifications stay in one place instead of adding a second bar above the stage.
 const alerts=el('ac-live-alerts');el('feedback').before(alerts);
 const eventNote=el('kt-online-reception');advanced.append(eventNote);
 const undo=el('chamada-anular');if(undo)undo.textContent='Desfazer';

 const mic=menu.querySelector('a[href="#inicio"] svg');
 mic.querySelector('path').setAttribute('d','M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3ZM5 11a7 7 0 0 0 14 0m-7 7v4m-3 0h6');
 const sheets={fila:el('pedidos'),reserva:el('kt-piloto-reserva'),concluidas:el('kt-sung')};
 const navPlaceholder=document.createComment('Posição original do menu');
 oldNav.insertBefore(navPlaceholder,menu);
 const header=make('div','tuga-header');
 const account=make('span','tuga-account',name);
 header.append(make('span','tuga-brand','KantaTuga'),menu,account);
 main.prepend(header);
 const toolbar=make('div','tuga-workbar'), buttons=make('div','tuga-worktabs');
 buttons.setAttribute('role','group');buttons.setAttribute('aria-label','Listas do Palco');
 const controls={};
 for(const [key,label] of Object.entries({fila:'Fila de pedidos',reserva:'Reserva',concluidas:'Concluídas'})){
  const button=make('button','tuga-tab',label);button.type='button';
  const count=make('span','tuga-count');button.append(count);
  button.setAttribute('aria-controls',sheets[key].id);
  button.addEventListener('click',()=>select(key));
  buttons.append(button);controls[key]={button,count};
 }
 const search=make('input','tuga-search');search.type='search';search.placeholder='Procurar pedido';search.setAttribute('aria-label','Procurar pedido');
 search.addEventListener('input',refresh);
 toolbar.append(buttons,search);
 grid.before(toolbar);
 let active='fila', scheduled=false;
 function select(key){
  active=key;stage.dataset.tugaList=key;
  for(const [k,{button}] of Object.entries(controls))button.setAttribute('aria-pressed',String(k===key));
  search.hidden=key!=='fila'; refresh();
 }
 const rows=el('rows');
 const searchState=make('p','tuga-search-state','Não foram encontrados pedidos.');
 searchState.hidden=true;searchState.setAttribute('role','status');rows.closest('.wrap').after(searchState);
 function refresh(){
  scheduled=false;
  const counts={fila:el('kt-wait-count').textContent.trim()||'0',reserva:String(el('kt-piloto-reserva-lista').children.length),concluidas:String(el('kt-sung-list').children.length)};
  for(const [key,{count}] of Object.entries(controls))if(count.textContent!==counts[key])count.textContent=counts[key];
  const heading=sheets.fila.querySelector('thead tr');
 if(!heading.querySelector('.tuga-number-head')){
  const cell=make('th','tuga-number-head','#');cell.scope='col';
  cell.setAttribute('aria-label','Número do pedido');heading.prepend(cell);
 }
 const onlineLabel=api.online()?'Ligado':'Sem ligação';
 if(online.textContent!==onlineLabel)online.textContent=onlineLabel;
 online.dataset.connected=String(api.online());
 live.hidden=!api.active();
 live.textContent=api.online()?'Em direto':'Sem ligação';
 const tally=counts.fila+' na fila  ·  '+counts.reserva+' em reserva';
 if(totals.textContent!==tally)totals.textContent=tally;
 stop.hidden=!api.executing();
 badge.hidden=!next.querySelector('.track-card');
 nextPanel.dataset.tugaNext=String(!badge.hidden);
 const progress=now.querySelector('.track-progress');
 if(progress&&!progress.querySelector('.tuga-elapsed'))progress.prepend(make('span','tuga-elapsed',api.elapsed()));

  const normalise=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('pt-PT');
  function reorder(tr,head=false){
   const artist=head?[...tr.cells].find(c=>c.textContent.trim()==='Artista'):tr.querySelector('[data-label="Artista"]');
   const song=head?[...tr.cells].find(c=>c.textContent.trim()==='Música'):tr.querySelector('[data-label="Música"]');
   if(artist&&song&&artist.nextElementSibling===song)tr.insertBefore(song,artist);
  }
  reorder(heading,true);
  const headers=[...heading.cells],actions=headers.at(-1);
  if(actions.textContent!=='Ações')actions.textContent='Ações';
  let matches=0;
  const q=normalise(search.value.trim());
  let position=0;
  for(const row of rows.querySelectorAll('tr[data-queue-id]')){
   const onStage=row.querySelector('.status.current')!==null;
   row.classList.toggle('tuga-on-stage',onStage);
   if(!onStage)position++;

   reorder(row);
   const person=row.querySelector('.queue-person-cell');
   if(person&&!row.querySelector('.tuga-number')){
    const num=person.querySelector('.queue-position');
    const printed=String(num.textContent.trim()).padStart(2,'0');
    const cell=make('td','tuga-number',printed);cell.dataset.label='N.º';row.prepend(cell);
   }

   const number=row.querySelector('.tuga-number');
   if(number&&!onStage)number.textContent=String(position).padStart(2,'0');
   const actions=row.querySelector('.queue-call-actions');
   if(!actions)continue;
   const order=['.queue-call-yes','.kt-piloto-reservar','.queue-call-no'];
   const sorted=[...order.map(s=>actions.querySelector(s)),...actions.querySelectorAll('.queue-call-move')].filter(Boolean);
   if(sorted.some((node,i)=>actions.children[i]!==node))actions.append(...sorted);
   const call=actions.querySelector('.queue-call-yes');
   const priority=row.querySelector('.status.next')!==null;
   row.classList.toggle('tuga-first',priority);
   if(priority&&!call.querySelector('.tuga-call-label'))call.append(make('span','tuga-call-label','Chamar'));
   const terms=normalise([...row.cells].slice(number?1:0,number?4:3).map(c=>c.textContent).join(' '));
   const matched=!q||terms.includes(q);
   row.classList.toggle('tuga-filtered',!matched);
   if(matched&&!onStage)matches++;
  }
  searchState.hidden=!q||matches>0;
 }
 const clock=setInterval(()=>{
  if(!document.documentElement.classList.contains('tugamaster-ensaio'))return;
  const t=now.querySelector('.tuga-elapsed');if(t){const text=api.elapsed();if(t.textContent!==text)t.textContent=text;}
  const conn=api.online()?'Ligado':'Sem ligação';
  if(online.textContent!==conn){online.textContent=conn;online.dataset.connected=String(api.online());if(!live.hidden)live.textContent=api.online()?'Em direto':'Sem ligação';}
 },500);
 addEventListener('pagehide',event=>{if(!event.persisted)clearInterval(clock);});
 const observer=new MutationObserver(()=>{if(!scheduled){scheduled=true;queueMicrotask(refresh);}});
 for(const node of [rows,el('kt-piloto-reserva-lista'),el('kt-sung-list'),el('kt-wait-count'),eventLabel,now,next])observer.observe(node,{childList:true});
 const style=make('link','');style.rel='stylesheet';style.href=new URL('./tugamaster-ensaio.css?v=2',import.meta.url);
 document.head.append(style);
 const enable=()=>{if(menu.parentNode!==header)header.insertBefore(menu,account);header.hidden=false;document.documentElement.classList.add('tugamaster-ensaio');};
 const disable=()=>{document.documentElement.classList.remove('tugamaster-ensaio');header.hidden=true;oldNav.insertBefore(menu,navPlaceholder.nextSibling);};
 installed={account,enable,disable};
 enable(); select('fila');
 footer.querySelector('.kt-footer-contact > span').firstChild.textContent=' | Telemóvel: ';
}
export function clearTugamasterLayout(){installed?.disable();}
