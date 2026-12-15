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
 plus:'M12 5v14M5 12h14',
 edit:'m4 16-1 5 5-1L20 8l-4-4L4 16zm10-10 4 4',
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
export function songClock(time,total,verified){
 const elapsed=Math.max(0,Number(time)||0),length=Math.max(0,Number(total)||0);
 return verified&&length?{label:fmt(Math.min(elapsed,length))+' / '+fmt(length),fraction:Math.min(1,elapsed/length)}:{label:fmt(elapsed),fraction:null};
}
export function nearSongEnd(elapsed,total,verified){
 const remaining=Number(total)-Number(elapsed);
 return !!verified&&Number.isFinite(remaining)&&remaining>0&&remaining<=30;
}
async function loadStyle(){
 const link=node('link');link.rel='stylesheet';link.href=new URL('./tugamaster-palco-android-r7.css',import.meta.url);
 await new Promise((ok,no)=>{const timeout=setTimeout(()=>{link.remove();no(Error('Não foi possível carregar o visual.'));},3000);link.onload=()=>{clearTimeout(timeout);ok();};link.onerror=()=>{clearTimeout(timeout);link.remove();no(Error('Estilo indisponível.'));};doc.head.append(link);});
}
export async function installTugamasterLayout(accountName,api){
 if(installed){installed.enable(accountName);return;}
 await loadStyle();
 if(!api.authorized())return;
 const main=el('inicio'), oldStage=el('stage-view');
 const top=node('header','tg-top'), nav=node('nav','tg-nav');nav.setAttribute('aria-label','Menu da tugamaster');
 const account=node('span','tg-account'), accountText=node('span','',accountName);
 const leave=button('',()=>api.logout(),{glyph:'power',cls:'tg-logout',label:'Sair da conta'});
 account.append(icon('user'),accountText,leave);top.append(nav,account);main.prepend(top);
 const stageLink=node('a','tg-button tg-nav-button');stageLink.href='#inicio';stageLink.title='Palco principal';stageLink.setAttribute('aria-label','Palco principal');stageLink.setAttribute('aria-current','page');stageLink.append(icon('mic'));nav.append(stageLink);
 const stage=node('section','tg-stage');stage.id='tugamaster-palco';stage.setAttribute('aria-label','Palco principal');
 oldStage.after(stage);
 const catalogLink=node('a','tg-button tg-nav-button');catalogLink.href='#catalogo-interno';catalogLink.title='Catálogos';catalogLink.setAttribute('aria-label','Catálogos');catalogLink.append(icon('music'));nav.append(catalogLink);
 const catNav=node('nav','tg-catalog-tabs');catNav.setAttribute('aria-label','Menus dos catálogos');catNav.hidden=true;
 const catalogRoutes=[['#catalogo-interno','Catálogo Interno'],['#catalogo-externo','Catálogo Externo'],['#sugestoes-pedidas','Sugestões pedidas']];
 const catalogTabs=catalogRoutes.map(([href,label])=>{const link=node('a','',label);link.href=href;catNav.append(link);return link;});
 top.after(catNav);
 const external=el('external-view'),extTotal=el('ext-total'),extRows=el('ext-rows'),extTable=extRows.closest('table');
 const extHead=node('div','tg-session tg-cat-header');
 const extTitle=node('h1','tg-cat-title','Catálogo Externo');
 const extCounts=node('div','tg-cat-totals'),extBadge=node('span');
 extCounts.append(extBadge);extHead.append(extTitle,extCounts);
 const extWrap=node('div','tg-cat-tablewrap tg-ext-tablewrap');
 extWrap.setAttribute('role','region');extWrap.setAttribute('aria-label','Tabela do catálogo externo');extWrap.tabIndex=0;
 const extLabels=Array.from(extTable.tHead.rows[0].cells);
 const extColumns=Array.from(extTable.querySelectorAll('col'));
 const extNumber=node('th','','#');extNumber.scope='col';
 const extNumberColumn=node('col','tg-ext-number-col');
 const extOriginalTitle=el('external-list-heading'),extList=extOriginalTitle.closest('section'),extEditor=external.querySelector('.external-editor');
 const extListTitle=node('h2','tg-cat-heading','Empresas e músicas');
 const pdfCard=node('section','tg-cat-card tg-ext-pdf'),pdfTitle=node('h2','tg-cat-heading','Importação de PDF'),pdfBar=node('div','tg-cat-file');
 pdfCard.append(pdfTitle,pdfBar);
 const extImport=el('kt-external-import'),extExport=el('kt-ext-export'),extPager=el('ext-pagination');
 const extImportOpen=button('Importar PDF',()=>{extImport.open=!extImport.open;if(extImport.open)el('ext-pdf-company').focus();},{cls:'tg-primary'});
 extImportOpen.setAttribute('aria-controls',extImport.id);
 const updateImport=()=>extImportOpen.setAttribute('aria-expanded',String(extImport.open));
 extImport.addEventListener('toggle',updateImport);updateImport();
 const extSearch=el('ext-search'),extFilter=el('ext-filter'),extClear=el('kt-externo-limpar'),extOrder=el('kt-ext-ordem');
 const extFilters=node('div','tg-cat-filters tg-ext-filters');
 const moveCompany=step=>{
  const i=extFilter.selectedIndex+step;if(i<0||i>=extFilter.options.length)return;
  extFilter.selectedIndex=i;extFilter.dispatchEvent(new Event('change'));
 };
 const companyPrev=button('',()=>moveCompany(-1),{glyph:'up',label:'Empresa anterior'});
 const companyNext=button('',()=>moveCompany(1),{glyph:'down',label:'Empresa seguinte'});
 const extOptions=node('div','tg-cat-more tg-ext-options');
 const extMoves=[extSearch,extFilter,extClear,extOrder,extExport,extImport,extPager].map(item=>{
  const anchor=doc.createComment(item.id);item.before(anchor);return {item,anchor};
 });
 const manualForm=el('external-manual'),manualBlock=manualForm.parentElement,manualAnchor=doc.createComment('external manual');
 const coverInput=el('ext-cover'),coverAnchor=doc.createComment('external cover');
 const coverPicker=node('span','tg-cat-pick tg-ext-cover-pick'),coverName=node('span','tg-cat-pick-name');
 coverPicker.append(node('span','tg-cat-pick-button','Escolher imagem'),coverName);
 function syncCoverName(){text(coverName,coverInput.files[0]?.name||'Nenhum ficheiro');}
 coverInput.addEventListener('change',syncCoverName);
 manualForm.addEventListener('reset',()=>queueMicrotask(syncCoverName));
 manualBlock.before(manualAnchor);coverInput.before(coverAnchor);
 const formBar=node('div','tg-cat-file tg-ext-form-bar');
 const addMusic=button('Adicionar música',()=>{setManualOpen(manualBlock.hidden);if(!manualBlock.hidden)el('ext-artist').focus();},{glyph:'plus'});
 addMusic.setAttribute('aria-controls','tg-ext-inline-editor');
 formBar.append(addMusic);
 function setManualOpen(open){
  manualBlock.hidden=!open;addMusic.setAttribute('aria-expanded',String(open));
 }
 extRows.addEventListener('click',e=>{
  if(external.classList.contains('tg-external')&&e.target.closest('button[data-ext-action=edit]')){setManualOpen(true);syncCoverName();}
 },true);
 const orderedRows=new WeakSet();
 function syncExternal(){
  text(extBadge,extTotal.textContent||'0 músicas');
  companyPrev.disabled=extFilter.selectedIndex<=0;companyNext.disabled=extFilter.selectedIndex>=extFilter.options.length-1;
  // The existing external catalogue paginates ten songs at a time.
  const page=Math.max(1,parseInt(el('ext-range').textContent,10)||1);
  for(const [i,row] of Array.from(extRows.rows).entries())if(row.cells.length===6&&!orderedRows.has(row)){
   row.cells[1].before(row.cells[2]);row.cells[2].dataset.label='Música';
   row.prepend(node('td','tg-ext-number',String((page-1)*10+i+1)));
   const cover=row.cells[1];
   cover.classList.add('tg-cat-cover');
   if(!cover.querySelector('img')){
    const image=node('img','tg-ext-neutral');image.alt='';image.src=new URL('../../assets/capa-musica-neutra.svg',import.meta.url);cover.append(image);
   }
   orderedRows.add(row);
  }
 }
 const extObserver=new MutationObserver(syncExternal);
 function setupExternal(active){
  if(active){
   if(external.classList.contains('tg-external'))return;
   external.classList.add('tg-stage','tg-catalog','tg-external');
   external.prepend(extHead,pdfCard,extList);
   pdfBar.append(extImportOpen,extExport);pdfCard.append(extImport);
   extOriginalTitle.after(extListTitle,extFilters,extOptions);
   extFilters.append(extSearch,extFilter,companyPrev,companyNext);
   extOptions.append(extClear,extOrder,extPager);
   extOptions.after(formBar,manualBlock);manualBlock.id='tg-ext-inline-editor';setManualOpen(false);
   coverAnchor.after(coverPicker);coverPicker.append(coverInput);syncCoverName();
   extList.classList.add('tg-cat-card');
   extTable.classList.add('tg-table','tg-cat-table');
   extTable.before(extWrap);extWrap.append(extTable);
   extLabels[1].before(extLabels[2]);extLabels[1].textContent='Música';extLabels[0].before(extNumber);
   extColumns[1].before(extColumns[2]);extColumns[0].before(extNumberColumn);
   extObserver.observe(extRows,{childList:true});
   extObserver.observe(extTotal,{childList:true,characterData:true,subtree:true});
   extObserver.observe(extFilter,{childList:true});
   syncExternal();
  }else if(external.classList.contains('tg-external')){
   extObserver.disconnect();
   manualBlock.hidden=false;manualBlock.removeAttribute('id');manualAnchor.after(manualBlock);formBar.remove();
   coverAnchor.after(coverInput);coverPicker.remove();
   for(const {item,anchor} of extMoves)anchor.after(item);
   extEditor.after(extList);extHead.remove();pdfCard.remove();extListTitle.remove();extFilters.remove();extOptions.remove();
   extWrap.replaceWith(extTable);extNumber.remove();extNumberColumn.remove();
   extTable.classList.remove('tg-table','tg-cat-table');extList.classList.remove('tg-cat-card');
   extLabels[2].before(extLabels[1]);extLabels[1].textContent='Título';extColumns[2].before(extColumns[1]);
   for(const row of extRows.rows)if(orderedRows.has(row)){
    row.cells[0].remove();row.cells[0].classList.remove('tg-cat-cover');row.querySelector('.tg-ext-neutral')?.remove();
    row.cells[1].before(row.cells[2]);delete row.cells[1].dataset.label;orderedRows.delete(row);
   }
   external.classList.remove('tg-stage','tg-catalog','tg-external');
  }
 }
 const sug=el('kt-sugestoes-view'),sugOriginalHeading=el('kt-sugestoes-heading'),sugCard=sugOriginalHeading.parentElement;
 const sugStatus=el('kt-sugestoes-status'),sugSource=el('ext-aprovadas-lista'),sugPage=el('ext-aprovadas-pagina');
 const sugHead=node('div','tg-session tg-cat-header'),sugTitle=node('h1','tg-cat-title','Sugestões pedidas');sugHead.append(sugTitle);
 const sugWrap=node('div','tg-cat-tablewrap tg-sug-tablewrap');
 const sugTable=node('table','tg-table tg-cat-table tg-sug-table'),sugThead=node('thead'),sugTr=node('tr'),sugRows=node('tbody');
 sugTable.setAttribute('aria-label','Sugestões aprovadas');
 for(const name of ['#','Artista','Música']){const th=node('th','',name);th.scope='col';sugTr.append(th);}
 sugThead.append(sugTr);sugTable.append(sugThead,sugRows);sugWrap.append(sugTable);
 function syncSuggestions(){
  const data=Array.from(sugSource.children,li=>[li.firstElementChild?.textContent||'',li.lastElementChild?.textContent||'']);
  const page=Number(sugPage.textContent.match(/Página (\d+)/)?.[1])||1;
  if(data.length){
   // The existing Suggestions screen displays ten entries per page.
   sugRows.replaceChildren(...data.map(([artist,title],i)=>{
    const row=node('tr');row.append(node('td','',String((page-1)*10+i+1)),node('td','',artist),node('td','',title));return row;
   }));
  }else{
   const row=node('tr','tg-empty'),cell=node('td','',sugStatus.textContent||'A consultar as sugestões…');cell.colSpan=3;cell.setAttribute('role','status');
   row.append(cell);sugRows.replaceChildren(row);
  }
 }
 const sugObserver=new MutationObserver(syncSuggestions);
 function setupSuggestions(active){
  if(active){
   if(sug.classList.contains('tg-suggestions'))return;
   sug.classList.add('tg-stage','tg-catalog','tg-suggestions');
   sugCard.classList.add('tg-cat-card');sug.prepend(sugHead);sugOriginalHeading.after(sugWrap);
   for(const n of [sugSource,sugStatus,sugPage])sugObserver.observe(n,{childList:true,subtree:true,characterData:true});
   syncSuggestions();
  }else{
   sugObserver.disconnect();sugRows.replaceChildren();sugHead.remove();sugWrap.remove();sugCard.classList.remove('tg-cat-card');
   sug.classList.remove('tg-stage','tg-catalog','tg-suggestions');
  }
 }
 const cat=node('section','tg-stage tg-catalog');cat.id='tugamaster-catalogo';cat.setAttribute('aria-label','Catálogo Interno');cat.hidden=true;
 const catHead=node('div','tg-session tg-cat-header'),catTitle=node('h1','tg-cat-title','Catálogo Interno');
 const counts=node('div','tg-cat-totals');
 const fmtCount=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
 catHead.append(catTitle,counts);
 const monthlyCard=node('section','tg-cat-card'),monthlyHeading=node('h2','tg-cat-heading','Importação mensal');
 const monthlyControls=node('div','tg-cat-file'),monthlyMessages=node('div','tg-cat-message');
 const monthlyWidgets=['monthly-pdf','monthly-send','download-listing-pdf','monthly-status','export-status'].map(el);
 const filePick=node('label','tg-cat-pick'),fileButton=node('span','tg-cat-pick-button','Escolher PDF'),fileName=node('span','tg-cat-pick-name');
 filePick.append(fileButton,fileName);monthlyControls.append(filePick);
 const syncFile=()=>text(fileName,monthlyWidgets[0].files[0]?.name||'Nenhum ficheiro selecionado');syncFile();
 monthlyWidgets[0].addEventListener('change',syncFile);
 const originals=monthlyWidgets.map(item=>({item,anchor:doc.createComment(item.id)}));
 for(const {item,anchor} of originals)item.before(anchor);
 function moveMonthly(show){for(const [i,{item,anchor}] of originals.entries()){
  if(show)(i===0?filePick:i<3?monthlyControls:monthlyMessages).append(item);else anchor.after(item);
 }}
 monthlyCard.append(monthlyHeading,monthlyControls,monthlyMessages);
 const collection=node('section','tg-cat-card'),collectionTitle=node('h2','tg-cat-heading','Packs e músicas');
 const filters=node('div','tg-cat-filters'),query=node('input','tg-cat-query'),packs=node('select','tg-cat-select');
 query.type='search';query.setAttribute('aria-label','Pesquisar no Catálogo Interno');query.placeholder='Pesquisar artista, música ou código';
 packs.setAttribute('aria-label','Escolher pack');packs.append(node('option','','Todos os packs'));packs.options[0].value='';
 const packPrev=button('',()=>shiftPack(-1),{glyph:'up',label:'Pack anterior'}),packNext=button('',()=>shiftPack(1),{glyph:'down',label:'Pack seguinte'});
 filters.append(query,packs,packPrev,packNext);
 const catTableWrap=node('div','tg-cat-tablewrap'),catTable=node('table','tg-table tg-cat-table'),catHeadGroup=node('thead'),catHeaders=node('tr'),catRows=node('tbody');
 catTable.setAttribute('aria-label','Músicas do Catálogo Interno');
 for(const name of ['#','Capa','Artista','Música','Código','Pack']){const header=node('th','',name);header.scope='col';catHeaders.append(header);}
 catHeadGroup.append(catHeaders);catTable.append(catHeadGroup,catRows);catTableWrap.append(catTable);
 catTableWrap.setAttribute('role','region');catTableWrap.setAttribute('aria-label','Tabela do catálogo');catTableWrap.tabIndex=0;
 const moreArea=node('div','tg-cat-more'),more=button('Ver mais músicas',()=>{limit+=12;renderCatalogView();},{cls:'tg-primary'});
 moreArea.append(more);collection.append(collectionTitle,filters,catTableWrap,moreArea);cat.append(catHead,monthlyCard,collection);stage.after(cat);
 let limit=12,catalogStamp='',catalogVisible=false;
 const clean=s=>String(s).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('pt-PT');
 const placeholder=new URL('../../assets/capa-musica-neutra.svg',import.meta.url).href;
 function shiftPack(step){const i=packs.selectedIndex+step;if(i>=0&&i<packs.options.length){packs.selectedIndex=i;limit=12;renderCatalogView();}}
 function renderCatalogView(){
  if(!catalogVisible||!api.authorized())return;
  const data=api.internalCatalog();
  if(packs.options.length!==data.packs.length+1){const wanted=packs.value;packs.length=1;
   for(const name of data.packs){const o=node('option','',name);o.value=name;packs.append(o);}
   if(data.packs.includes(wanted))packs.value=wanted;
  }
  packPrev.disabled=packs.selectedIndex===0;packNext.disabled=packs.selectedIndex>=packs.options.length-1;
  const terms=clean(query.value.trim()).split(/\s+/).filter(Boolean);
  const hits=data.songs.filter(track=>(!packs.value||track.pack===packs.value)&&terms.every(word=>track.filter.includes(word)));
  if(packs.value)hits.sort((a,b)=>(a.pos||0)-(b.pos||0));
  const stamp=JSON.stringify([data.songs.length,query.value,packs.value,limit]);
  if(catalogStamp===stamp)return;catalogStamp=stamp;
  counts.replaceChildren(...[[data.songs.length,'músicas'],[data.packs.length,'packs']].map(([n,label])=>node('span','',fmtCount(n)+' '+label)));
  const out=doc.createDocumentFragment();
  for(const [i,t] of hits.slice(0,limit).entries()){
   const row=node('tr'),cell=node('td','tg-cat-cover'),img=node('img');img.alt='';img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';
   img.addEventListener('error',()=>{img.src=placeholder;},{once:true});img.src=t.cover||placeholder;cell.append(img);
   row.append(node('td','',String(packs.value&&t.pos?t.pos:i+1).padStart(2,'0')),cell,node('td','',t.artist),node('td','',t.song),node('td','',t.code),node('td','',t.pack||'—'));out.append(row);
  }
  if(!hits.length){const row=node('tr','tg-empty'),cell=node('td','','Não foram encontradas músicas.');cell.colSpan=6;row.append(cell);out.append(row);}
  catRows.replaceChildren(out);moreArea.hidden=hits.length<=limit;
 }
 query.addEventListener('input',()=>{limit=12;renderCatalogView();});packs.addEventListener('change',()=>{limit=12;renderCatalogView();});
 const monthlyWatch=new MutationObserver(()=>{syncFile();renderCatalogView();});
 monthlyWatch.observe(el('monthly-status'),{childList:true,subtree:true,characterData:true});
 const footer=node('footer','tg-legal');footer.setAttribute('aria-label','Direitos de autor e suporte');
 const support=node('div','tg-support');support.append('Suporte: ');
 for(const [url,label] of [['mailto:somosanimasom@gmail.com','somosanimasom@gmail.com'],['tel:+351962185556','962185556']]){
  if(url.startsWith('tel:'))support.append(' | Telemóvel: ');
  const a=node('a','',label);a.href=url;support.append(a);
 }
 const footerName=node('span','',accountName);
 footer.append(node('span','','© 2026 KantaTuga · Todos os direitos reservados'),footerName,support);main.append(footer);
 const session=node('div','tg-session'), title=node('h1','','Palco principal'), event=node('div','tg-event'), eventText=node('span'), live=node('span','tg-live');
 event.append(icon('layers'),eventText);
 const end=button('Terminar sessão',()=>run('end'),{glyph:'power',cls:'tg-end'}), create=button('Criar sessão',()=>run('create'),{glyph:'calendar'});
 session.append(title,event,live,create,end);
 const metrics=node('section','tg-metrics');metrics.setAttribute('aria-label','Indicadores da sessão');
 const metricValues=['Participantes nesta sessão','Pedidos processados','Tempo da sessão'].map((label,i)=>{
  const card=node('div','tg-metric'),graphic=node('span','tg-metric-icon'),copy=node('div','tg-metric-text'),value=node('span','tg-metric-value');
  graphic.append(icon(['people','check','clock'][i]));copy.append(node('span','tg-metric-label',label),value);card.append(graphic,copy);metrics.append(card);return value;
 });
 const cueArea=node('div','tg-cues-area'),cues=node('div','tg-cues');
 function makeClock(label,classes=''){
  const box=node('div','tg-song-time '+classes),value=node('span','tg-song-time-text'),bar=node('progress','tg-song-progress');
  box.setAttribute('role','timer');box.setAttribute('aria-label',label);
  bar.max=1;bar.setAttribute('aria-hidden','true');box.append(bar,value);
  return {box,value,bar};
 }
 const clockNow=makeClock('Tempo decorrido e duração da música'),clockNext=makeClock('Tempo da próxima música','tg-next-time');
 const countdownLine=node('div','tg-song-time-text'),last30=node('span','tg-last30');
 last30.setAttribute('role','status');last30.setAttribute('aria-atomic','true');
 clockNow.value.classList.remove('tg-song-time-text');
 clockNow.box.append(countdownLine);countdownLine.append(clockNow.value,last30);
 let wasEnding=false;
 function paintSongClock(clock,available,t){
  clock.box.hidden=!available;
  if(available){text(clock.value,t.label);clock.bar.hidden=t.fraction===null;if(t.fraction!==null)clock.bar.value=t.fraction;}
 }
 cueArea.append(cues,clockNow.box,clockNext.box);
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
  return {n,h,head,body,cover,person,song,artist,updateCover};
 }
 const current=cue('current','A cantar agora'), following=cue('next','A seguir');
 const controls=node('div','tg-player-controls');
 controls.setAttribute('role','group');controls.setAttribute('aria-label','Comandos da atuação');
 const stop=button('',()=>run('stop'),{glyph:'stop',cls:'tg-stop',label:'Terminar atuação'});
 const resume=button('',()=>run('resume'),{glyph:'play',cls:'tg-resume',label:'Retomar atuação'});
 const upcoming=node('span','tg-pill tg-next-status','Aguarda chamada'),nextReady=node('span','tg-next-ready','A seguir');
 const wave=node('span','tg-wave');wave.setAttribute('aria-hidden','true');
 for(const height of [3,5,8,12,16,24,17,11,8,13,22,29,17,11,5,13,24,19,10,7,5]){const bar=node('i');bar.style.height=height+'px';wave.append(bar);}
 current.body.append(wave);following.body.append(nextReady);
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
 const limits=node('section','tg-limits'), segment=node('div','tg-segments'), choices=[];
 segment.setAttribute('role','group');segment.setAttribute('aria-label','Limite por pessoa');
 for(const n of [0,1,2,3,4,5]){const b=button(n===0?'Sem limite':String(n),()=>run('limit',{max:n}),{label:n===0?'Sem limite':n+' músicas por pessoa'});choices.push(b);segment.append(b);}
 const limitTitle=node('h2','tg-limit-title','Limite por pessoa');limitTitle.id='tg-limit-title';limits.setAttribute('aria-labelledby',limitTitle.id);limits.append(limitTitle,segment);
 const confirmation=node('div','tg-confirm'), confirmText=node('span');confirmText.setAttribute('role','status');
 confirmation.append(confirmText,button('Cancelar',()=>run('cancelEnd')),button('Confirmar e guardar PDF',()=>run('confirmEnd'),{cls:'tg-primary'}));
 const approvals=node('div','tg-approvals'), approvalsTitle=node('h3','','Pedidos a aguardar aprovação');
 approvals.append(approvalsTitle);
 const approvalsList=node('ul');approvals.append(approvalsList);
 stage.append(session,confirmation,metrics,cueArea,work,approvals,limits);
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
   const actionsCell=node('td','tg-action-cell'), actions=node('div',selected==='fila'?'tg-actions tg-actions-queue':'tg-actions');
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
  current.h.dataset.on=String(!!s.current);wave.hidden=!s.current;upcoming.hidden=nextReady.hidden=!s.queue.length;
  controls.hidden=!s.current;stop.hidden=!s.current;resume.hidden=!s.recover;
  paintSongClock(clockNow,!!s.current,songClock(s.time,s.total,s.totalVerified));
  paintSongClock(clockNext,!!next,songClock(0,s.nextDuration,!!s.nextDuration));
  const ending=!!s.current&&nearSongEnd(s.time,s.total,s.totalVerified);
  if(ending!==wasEnding){
   wasEnding=ending;clockNow.box.dataset.ending=String(ending);
   text(last30,ending?'Últimos 30 segundos':'');last30.hidden=!ending;
  }else if(!ending)last30.hidden=true;
  const sizes={fila:s.queue.length,reserva:s.reserve.length,concluidas:s.finished.length};
  for(const [id,{b,count}] of Object.entries(labels)){b.setAttribute('aria-pressed',String(selected===id));count.hidden=id==='fila';text(count,String(sizes[id]));}
  drawRows(s);
  notice.hidden=!(s.notice||s.undo);text(noticeText,s.undo||s.notice||'');undo.hidden=!s.undo;
  for(let i=0;i<choices.length;i++){choices[i].setAttribute('aria-pressed',String(s.rules.enabled&&s.rules.max===i));choices[i].disabled=!s.rules.enabled;}
  approvals.hidden=!s.approvals.length;
  const k=JSON.stringify(s.approvals);
  if(k!==approvalsKey){approvalsKey=k;approvalsList.replaceChildren(...s.approvals.map(r=>{
   const li=node('li','',r.person+' · '+r.song);
   li.append(button('Aprovar',()=>run('approve',{id:r.id,allow:true})),button('Recusar',()=>run('approve',{id:r.id,allow:false})));return li;
  }));}
 }
 function route(){
  const hash=location.hash||'#inicio';
  const inCatalog=enabled&&catalogRoutes.some(([href])=>href===hash);
  if(enabled&&hash!=='#inicio'&&!inCatalog&&!hash.startsWith('#ativar=')){location.replace('#inicio');return;}
  catalogVisible=enabled&&hash==='#catalogo-interno';
  if(inCatalog){
   const container=catalogVisible?collection:hash==='#catalogo-externo'?extList:sugCard;
   if(catNav.parentElement!==container){
    const keepFocus=catNav.contains(doc.activeElement)?doc.activeElement:null;
    container.prepend(catNav);keepFocus?.focus({preventScroll:true});
   }
  }
  catNav.hidden=!inCatalog;cat.hidden=!catalogVisible;main.classList.toggle('tg-catalog-route',inCatalog);
  for(const [link,current] of [[stageLink,!inCatalog],[catalogLink,inCatalog],...catalogTabs.map((tab,i)=>[tab,inCatalog&&catalogRoutes[i][0]===hash])]){
   if(current)link.setAttribute('aria-current',link===catalogLink&&hash!=='#catalogo-interno'?'location':'page');else link.removeAttribute('aria-current');
  }
  if(catalogVisible)renderCatalogView();
  routed=!oldStage.hidden&&!inCatalog;
  stage.hidden=!routed||!enabled;
  draw();
 }
 const watcher=new MutationObserver(route);watcher.observe(oldStage,{attributes:true,attributeFilter:['hidden']});
 addEventListener('hashchange',()=>queueMicrotask(route));
 doc.addEventListener('kt-session-update',()=>queueMicrotask(draw));
 const timer=setInterval(draw,300);
 addEventListener('pagehide',e=>{if(!e.persisted){clearInterval(timer);watcher.disconnect();monthlyWatch.disconnect();extObserver.disconnect();sugObserver.disconnect();}});
 const enable=name=>{enabled=true;moveMonthly(true);setupExternal(true);setupSuggestions(true);text(accountText,name);text(footerName,name);top.hidden=false;footer.hidden=false;doc.documentElement.classList.add('tugamaster-v3');route();};
 installed={enable,disable:()=>{enabled=false;catalogVisible=false;moveMonthly(false);setupExternal(false);setupSuggestions(false);main.classList.remove('tg-catalog-route');top.hidden=catNav.hidden=stage.hidden=cat.hidden=footer.hidden=true;doc.documentElement.classList.remove('tugamaster-v3');}};
 enable(accountName);
}
export function clearTugamasterLayout(){installed?.disable();}
