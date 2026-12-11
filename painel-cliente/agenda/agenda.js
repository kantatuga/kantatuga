(() => {
 const panel=document.getElementById('kt-agenda');
 if(!panel||typeof ktAgendaEnabled==="undefined"||!ktAgendaEnabled)return;
 const el=id=>document.getElementById('ag-'+id);
 const storageKey='kantatuga.mestre.agenda.v1';
 const fmtDay=new Intl.DateTimeFormat('pt-PT',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 const fmtMonth=new Intl.DateTimeFormat('pt-PT',{month:'long',year:'numeric'});
 const upperFirst=s=>s.charAt(0).toLocaleUpperCase('pt-PT')+s.slice(1);
 const pad=n=>String(n).padStart(2,'0');
 const key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
 const date=(s)=>{const [y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d,12);};
 const validDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&key(date(s))===s&&s>='1900-01-01'&&s<='2099-12-31';
 const timeOk=s=>!s||/^([01]\d|2[0-3]):[0-5]\d$/.test(s);
 const eventOk=v=>v&&typeof v.id==='string'&&typeof v.name==='string'&&v.name.trim()&&typeof v.day==='string'&&validDate(v.day)&&typeof v.time==='string'&&timeOk(v.time)&&typeof v.place==='string';
 function read(){try{const rows=JSON.parse(ktLocalStorage.getItem(storageKey)||'[]');return Array.isArray(rows)?rows.filter(eventOk):[];}catch{return [];}}
 let events=read(), selected=key(new Date()), focusMonth=date(selected), editing=null, pending=null;
 focusMonth.setDate(1);
 const monthText=el('month'), days=el('days'), list=el('list'), form=el('form'), mini=el('mini-days');
 const status=msg=>{el('status').textContent=msg;};
 function persist(next){
  try{ktLocalStorage.setItem(storageKey,JSON.stringify(next));events=next;return true;}
  catch{status('Não foi possível guardar a Agenda neste navegador.');return false;}
 }
 const onDay=day=>events.filter(r=>r.day===day);
 function select(day,focus=false){
  if(!validDate(day))return;
  selected=day;
  focusMonth=date(day);focusMonth.setDate(1);
  closeForm();cancelRemove();status('');render();
  if(focus)days.querySelector('[data-ag-day="'+day+'"]')?.focus();
 }
 function monthBy(diff){
  const at=new Date(focusMonth.getFullYear(),focusMonth.getMonth()+diff,1,12);
  if(!validDate(key(at)))return;
  select(key(at));
 }
 function render(){
  const today=key(new Date());
  monthText.textContent=upperFirst(fmtMonth.format(focusMonth));
  el('mini-month').textContent=upperFirst(fmtMonth.format(focusMonth));
  el('day-title').textContent=upperFirst(fmtDay.format(date(selected)));
  const first=new Date(focusMonth);
  first.setDate(1-((first.getDay()+6)%7));
  const frag=document.createDocumentFragment(), counts=new Map();
  for(const r of events)counts.set(r.day,1+(counts.get(r.day)||0));
  for(let i=0;i<42;i++){
   const d=new Date(first);d.setDate(first.getDate()+i);
   const id=key(d),num=counts.get(id)||0;
   const cell=document.createElement('button');
   cell.type='button';cell.className='ag-day';cell.dataset.agDay=id;
   cell.classList.toggle('ag-adjacent',d.getMonth()!==focusMonth.getMonth());
   cell.classList.toggle('ag-has-event',num>0);
   cell.setAttribute('aria-pressed',String(id===selected));
   if(id===today)cell.setAttribute('aria-current','date');
   cell.setAttribute('aria-label',fmtDay.format(d)+(num?' · '+num+(num===1?' evento':' eventos'):''));
   cell.tabIndex=id===selected?0:-1;cell.disabled=!validDate(id);
   const label=document.createElement('span');label.textContent=d.getDate();cell.append(label);
   if(num){const dot=document.createElement('small');dot.className='ag-count';dot.textContent=String(num);dot.setAttribute('aria-hidden','true');cell.append(dot);}
   frag.append(cell);
  }
  mini.replaceChildren(frag.cloneNode(true));
  days.replaceChildren(frag);
  const items=onDay(selected).sort((a,b)=>(a.time||'~').localeCompare(b.time||'~')||a.name.localeCompare(b.name,'pt-PT'));
  el('empty').hidden=!!items.length;list.hidden=!items.length;
  list.replaceChildren(...items.map(r=>{
   const row=document.createElement('li'),text=document.createElement('div'),name=document.createElement('strong'),meta=document.createElement('small'),actions=document.createElement('div');
   name.textContent=r.name;meta.textContent=[r.time,r.place].filter(Boolean).join(' · ');
   text.append(name);if(meta.textContent)text.append(meta);
   actions.className='ag-actions';
   for(const [label,action] of [['Editar',()=>openForm(r)],['Eliminar',()=>askRemove(r)]]){
    const button=document.createElement('button');button.type='button';button.className='btn';button.textContent=label;
    button.addEventListener('click',action);actions.append(button);
   }
   row.append(text,actions);return row;
  }));
 }
 function closeForm(){editing=null;form.hidden=true;}
 function cancelRemove(){pending=null;el('confirm').hidden=true;}
 function openForm(r){
  cancelRemove();status('');editing=r?.id||null;
  el('form-title').textContent=r?'Editar evento':'Novo evento';
  el('name').value=r?.name||'';el('date').value=r?.day||selected;el('time').value=r?.time||'';el('place').value=r?.place||'';
  form.hidden=false;el('name').focus();
 }
 function askRemove(r){
  closeForm();status('');pending=r.id;
  el('confirm-text').textContent='Eliminar «'+r.name+'» da Agenda?';
  el('confirm').hidden=false;el('confirm-no').focus();
 }
 el('prev').onclick=()=>monthBy(-1);
 el('next').onclick=()=>monthBy(1);
 el('mini-prev').onclick=()=>monthBy(-1);
 el('mini-next').onclick=()=>monthBy(1);
 el('today').onclick=()=>select(key(new Date()));
 el('new').onclick=()=>openForm();
 el('cancel').onclick=()=>{closeForm();el('new').focus();};
 el('confirm-no').onclick=()=>{cancelRemove();el('new').focus();};
 el('confirm-yes').onclick=()=>{
  if(pending&&persist(events.filter(r=>r.id!==pending))){cancelRemove();render();status('Evento removido da Agenda.');el('new').focus();}
 };
 days.addEventListener('click',e=>{const cell=e.target.closest('button[data-ag-day]');if(cell)select(cell.dataset.agDay,true);});
 mini.addEventListener('click',e=>{
  const cell=e.target.closest('button[data-ag-day]');
  if(!cell)return;
  select(cell.dataset.agDay);
  if(location.hash!=='#agenda')location.hash='#agenda';
  window.requestAnimationFrame(()=>days.querySelector('[data-ag-day="'+selected+'"]')?.focus());
 });
 for(const grid of [days,mini])grid.addEventListener('keydown',e=>{
  const diff={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
  const cell=e.target.closest('button[data-ag-day]');
  if(diff&&cell){e.preventDefault();const d=date(cell.dataset.agDay);d.setDate(d.getDate()+diff);select(key(d),grid===days);if(grid===mini)mini.querySelector(`[data-ag-day="${selected}"]`)?.focus();}
 });
 form.addEventListener('submit',e=>{
  e.preventDefault();
  const day=el('date').value,name=el('name').value.trim(),time=el('time').value;
  if(!name||!validDate(day)||!timeOk(time)){status('Confirma o nome e a data do evento.');return;}
  const place=el('place').value.trim(), id=editing||((crypto.randomUUID?.())||Date.now()+'-'+Array.from(crypto.getRandomValues(new Uint32Array(2))).join('-'));
  if(!persist([...events.filter(r=>r.id!==id),{id,day,name,time,place}]))return;
  select(day);
  status('Evento guardado na Agenda.');
  el('new').focus();
 });
 window.addEventListener('storage',e=>{if(e.key===storageKey){events=read();render();}});
 render();
})();
