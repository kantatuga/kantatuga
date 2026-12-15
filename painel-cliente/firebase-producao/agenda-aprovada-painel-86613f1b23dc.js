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
 let events=read(), selected=key(new Date()), focusMonth=date(selected), editing=null, pending=null, wholeMonth=true;
 focusMonth.setDate(1);
 const monthText=el('month'), days=el('days'), list=el('list'), form=el('form'), mini=el('mini-days');
 const status=msg=>{el('status').textContent=msg;};
 function persist(next){
  try{ktLocalStorage.setItem(storageKey,JSON.stringify(next));events=next;return true;}
  catch{status('Não foi possível guardar a Agenda neste navegador.');return false;}
 }
 const onDay=day=>events.filter(r=>r.day===day);
 function select(day,focus=false,month=false){
  if(!validDate(day))return;
  selected=day;wholeMonth=month;
  focusMonth=date(day);focusMonth.setDate(1);
  closeForm();cancelRemove();status('');render();
  if(focus)days.querySelector('[data-ag-day="'+day+'"]')?.focus();
 }
 function monthBy(diff){
  const at=new Date(focusMonth.getFullYear(),focusMonth.getMonth()+diff,1,12);
  if(!validDate(key(at)))return;
  select(key(at),false,true);
 }
 function render(){
  const today=key(new Date());
  monthText.textContent=upperFirst(fmtMonth.format(focusMonth));
  el('mini-month').textContent=upperFirst(fmtMonth.format(focusMonth));
  el('day-title').textContent=wholeMonth?'Eventos do mês':upperFirst(fmtDay.format(date(selected)));
  el('whole-month').hidden=wholeMonth;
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
  const items=(wholeMonth?events.filter(r=>r.day.startsWith(key(focusMonth).slice(0,7))):onDay(selected)).sort((a,b)=>a.day.localeCompare(b.day)||(a.time||'~').localeCompare(b.time||'~')||a.name.localeCompare(b.name,'pt-PT'));
  el('empty').textContent=wholeMonth?'Nenhum evento marcado neste mês.':'Nenhum evento marcado neste dia.';
  el('empty').hidden=!!items.length;list.hidden=!items.length;
  list.replaceChildren(...items.map(r=>{
   const row=document.createElement('li'),text=document.createElement('div'),name=document.createElement('strong'),meta=document.createElement('small'),actions=document.createElement('div');
   const badge=document.createElement('time');badge.className='ag-date-badge';badge.dateTime=r.day;badge.textContent=r.day.slice(8);badge.setAttribute('aria-label',fmtDay.format(date(r.day)));
   name.textContent=r.name;meta.textContent=[r.time,r.place].filter(Boolean).join(' · ');
   text.append(name);if(meta.textContent)text.append(meta);
   actions.className='ag-actions';
   for(const [label,action] of [['Editar',()=>openForm(r)],['Eliminar',()=>askRemove(r)]]){
    const button=document.createElement('button');button.type='button';button.className='btn';button.textContent=label;button.dataset.action=label.toLowerCase();
    button.addEventListener('click',action);actions.append(button);
   }
   row.append(badge,text,actions);return row;
  }));
 }
 function closeForm(){editing=null;form.hidden=true;}
 function cancelRemove(){pending=null;el('confirm').hidden=true;}
 function openForm(r){
  cancelRemove();status('');editing=r?.id||null;
  el('form-title').textContent=r?'Editar evento':'Criar evento';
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
 el('whole-month').onclick=()=>{select(key(focusMonth),false,true);el('new').focus();};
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

/* KantaTuga: resumo de leitura do Palco, independente da Agenda. */
/* Resumo de leitura. Não escreve na fila, armazenamento ou Firebase. */
(() => {
  'use strict';
  function mount() {
    const grid = document.querySelector('#stage-view > .grid');
    const queue = document.querySelector('#stage-view #rows');
    const processed = document.querySelector('#stage-view #processed');
    if (!grid || !queue || !processed || document.getElementById('kt-percurso-pedidos')) return;

    const card = document.createElement('section');
    card.id = 'kt-percurso-pedidos';
    card.setAttribute('aria-labelledby', 'kt-percurso-title');
    card.innerHTML = `<header class="kt-percurso-head">
      <div><p>Resumo da sessão</p><h3 id="kt-percurso-title">Percurso dos pedidos</h3></div>
      <strong data-total>0 pedidos</strong>
    </header><div class="kt-percurso-bar" aria-hidden="true">
      <span class="done" hidden></span><span class="playing" hidden></span><span class="waiting" hidden></span>
    </div><dl class="kt-percurso-nums">
      <div class="done"><dt>Concluídos</dt><dd>0</dd></div>
      <div class="playing"><dt>Em palco</dt><dd>0</dd></div>
      <div class="waiting"><dt>Em espera</dt><dd>0</dd></div>
    </dl>`;
    grid.append(card);

    const counts = Array.from(card.querySelectorAll('dd'));
    const segments = Array.from(card.querySelectorAll('.kt-percurso-bar > span'));
    const total = card.querySelector('[data-total]');
    let previous = '';
    function sync() {
      if (typeof rows === 'undefined' || typeof history === 'undefined' || typeof current !== 'function' ||
        !Array.isArray(rows) || !Array.isArray(history)) return;
      const active = current();
      const numbers = [history.length, active ? 1 : 0, rows.filter(row => row.id !== active?.id).length];
      const key = numbers.join('/');
      if (key === previous) return;
      previous = key;
      const n = numbers.reduce((a, b) => a + b, 0);
      total.textContent = n + (n === 1 ? ' pedido' : ' pedidos');
      numbers.forEach((value, i) => {
        counts[i].textContent = String(value);
        segments[i].style.flexGrow = String(value);
        segments[i].hidden = value === 0;
      });
    }
    const observer = new MutationObserver(sync);
    observer.observe(queue, {childList:true});
    observer.observe(processed, {childList:true, characterData:true, subtree:true});
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once:true});
  else mount();
})();

/* KantaTuga: dimensão do logótipo no respetivo campo. */
/* Formato para o campo Logótipo da app; não afeta banner, login ou outros formulários. */
(() => {
 'use strict';
 function mount(){
  const input=document.getElementById('cp-logoFile');
  if(!input||document.getElementById('kt-app-logo-upload-format')||typeof window.cpConvert!=='function')return;
  const hint=document.createElement('small');hint.id='kt-app-logo-upload-format';hint.className='kt-app-logo-format';
  hint.textContent='Recomendado: 250 × 250 px, em PNG transparente. Imagens retangulares ficam centradas, sem cortes. Até 10 MB.';
  input.closest('label').after(hint);
  input.setAttribute('aria-describedby', [input.getAttribute('aria-describedby'),hint.id].filter(Boolean).join(' '));
  const original=window.cpConvert;
  window.cpConvert=async function(file,type){
   const appLogo=type==='logo'&&file&&input.files?.[0]===file;
   const converted=await original.call(this,file,type);
   if(!appLogo)return converted;
   const image=new Image();image.src=converted;await image.decode();
   const size=250;
   if(image.naturalWidth===size&&image.naturalHeight===size)return converted;
   const canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;
   const ctx=canvas.getContext('2d');
   if(!ctx||!image.naturalWidth||!image.naturalHeight)throw new Error('Não foi possível preparar o logótipo.');
   const scale=size/Math.max(image.naturalWidth,image.naturalHeight);
   const w=Math.min(size,Math.max(1,Math.round(image.naturalWidth*scale))),h=Math.min(size,Math.max(1,Math.round(image.naturalHeight*scale)));
   ctx.drawImage(image,Math.floor((size-w)/2),Math.floor((size-h)/2),w,h);
   return canvas.toDataURL('image/png');
  };
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
