/* Client panel presentation. Authentication and tenant data stay with the original controller. */
let installed;
const svgNS='http://www.w3.org/2000/svg';
const glyphs={
 mic:'M15.9 1.8a5.8 5.8 0 0 1 5 8.7l-8.6-5a5.8 5.8 0 0 1 3.6-3.7ZM11.9 6.7l8.4 4.9a5.8 5.8 0 0 1-8.4-4.9Zm-.5 4.1a7 7 0 0 0 3.6 3.5l-9.8 8a1.8 1.8 0 0 1-2.5-2.4z',
 music:'M9 17V5l11-2v12M9 17a3 2 0 1 1-6 0 3 2 0 1 1 6 0Zm11-2a3 2 0 1 1-6 0 3 2 0 1 1 6 0Z',
 people:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7-8a4 4 0 0 1 0 8',
 document:'M5 3h9l5 5v13H5zm9 0v5h5m-7 3v6m-3-3 3 3 3-3',
 calendar:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4',
 stats:'M3 21h18M6 17v-6m6 6V7m6 10V3',
 settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM9 3h6l.5 2.5 2 .9 2.4-1 2.1 3.8-1.6 1.8v2l1.6 1.8-2.1 3.8-2.4-1-2 .9L15 21H9l-.5-2.5-2-.9-2.4 1L2 14.8 3.6 13v-2L2 9.2l2.1-3.8 2.4 1 2-.9z',
 user:'M4 21v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
 key:'M21 7a5 5 0 0 1-6.1 4.9L8 19H4v-4l6.9-6.9A5 5 0 1 1 21 7Zm-4-1h.01',
 plus:'M12 5v14M5 12h14',
 edit:'m4 16-1 5 5-1L20 8l-4-4L4 16zm10-10 4 4',
 layers:'m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5M3 16l9 5 9-5',
 power:'M12 2v10m5-7a8 8 0 1 1-10 0',
 next:'m5 5 8 7-8 7Zm8 0 8 7-8 7Z',
 stop:'M5 5h14v14H5z', check:'m4 12 5 5L20 6',
 trash:'M3 6h18M10 10v7m4-7v7M6 6l1 14h10l1-14M9 6V3h6v3',
 up:'M12 20V4m-6 6 6-6 6 6',down:'M12 4v16m-6-6 6 6 6-6',
 clock:'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Zm0 4v5l3 2',
 support:'M4 5h16v12H9l-5 4zm4 4h8m-8 4h6',
 trophy:'M8 3h8v6a4 4 0 0 1-8 0V3zm0 2H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 2v6m-4 2h8',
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
 const link=node('link');link.rel='stylesheet';link.href=new URL('./tugamaster-palco-android-r48.css?v=menu-clientes-20261217',import.meta.url);
 await new Promise((ok,no)=>{const timeout=setTimeout(()=>{link.remove();no(Error('Não foi possível carregar o visual.'));},3000);link.onload=()=>{clearTimeout(timeout);ok();};link.onerror=()=>{clearTimeout(timeout);link.remove();no(Error('Estilo indisponível.'));};doc.head.append(link);});
}
export async function installTugamasterLayout(accountName,api){
 if(installed){installed.enable(accountName);return;}
 await loadStyle();
 if(!api.authorized())return;
 const main=el('inicio'), oldStage=el('stage-view');
 const contentNotice=el('contents-view')?.querySelector('.kt-editor-state');
 if(contentNotice){
  const syncEditorNotice=()=>contentNotice.toggleAttribute('data-tg-editor-neutral',
   contentNotice.textContent.trim().startsWith('Edição desbloqueada.'));
  new MutationObserver(syncEditorNotice).observe(contentNotice,{subtree:true,characterData:true,childList:true});
  syncEditorNotice();
 }
 const top=node('header','tg-top'), nav=node('nav','tg-nav');nav.setAttribute('aria-label','Menu do painel');
 const account=node('span','tg-account'), accountText=node('span','',accountName);
 const leave=button('',()=>api.logout(),{glyph:'power',cls:'tg-nav-button tg-logout',label:'Sair da conta'});
 account.append(icon('user'),accountText);top.append(nav,account);main.prepend(top);
 const banner=node('div','tg-brand-banner'), artwork=node('img');
 artwork.src=new URL('../../assets/modelo-palco.webp',import.meta.url).href;
 artwork.alt='';artwork.decoding='async';artwork.width=1536;artwork.height=1024;
 banner.append(artwork);top.after(banner);
 const stageLink=node('a','tg-button tg-nav-button');stageLink.href='#inicio';stageLink.title='Palco principal';stageLink.setAttribute('aria-label','Palco principal');stageLink.setAttribute('aria-current','page');stageLink.append(icon('mic'));nav.append(stageLink);
 const stage=node('section','tg-stage');stage.id='tugamaster-palco';stage.setAttribute('aria-label','Palco principal');
 oldStage.after(stage);
 const catalogLink=node('a','tg-button tg-nav-button');catalogLink.href='#catalogo-interno';catalogLink.title='Catálogos';catalogLink.setAttribute('aria-label','Catálogos');catalogLink.append(icon('music'));nav.append(catalogLink);
 const clientsHash='#clientes-ensaio';
 function buildClientsDemo(){
 const clientsLink=node('a','tg-button tg-nav-button');
 clientsLink.href=clientsHash;clientsLink.title='Clientes';clientsLink.setAttribute('aria-label','Clientes');clientsLink.append(icon('people'));catalogLink.after(clientsLink);
 const clients=node('section','tg-stage tg-catalog tg-client-demo');clients.id='tg-clientes-ensaio';clients.hidden=true;
 clients.setAttribute('aria-labelledby','tg-clientes-ensaio-title');
 const clientHead=node('div','tg-session tg-cat-header tg-client-head'),clientTitle=node('h1','tg-cat-title','Clientes');
 clientTitle.id='tg-clientes-ensaio-title';
 const demoForm=node('form','tg-client-form'),demoName=node('input');demoForm.hidden=true;demoName.required=true;demoName.maxLength=80;demoName.autocomplete='off';
 const nameLabel=node('label','','Nome do cliente fictício');nameLabel.append(demoName);
 const demoAdd=node('button','tg-button','Guardar no ensaio');demoAdd.type='submit';demoForm.append(nameLabel,demoAdd);
 let editing=false;
 const setForm=(edit=false)=>{editing=edit;demoForm.hidden=false;demoName.value=edit&&selectedDemo?selectedDemo.name:'';demoName.focus();};
 clientHead.append(clientTitle,button('Adicionar cliente',()=>setForm(),{glyph:'plus',cls:'tg-client-add'}));
 const demoStatus=node('p','tg-client-note');demoStatus.setAttribute('role','status');demoStatus.hidden=true;
 const sayDemo=message=>{demoStatus.textContent=message;demoStatus.hidden=false;};
 const clientLayout=node('div','tg-client-columns-layout'),sidebar=node('section','tg-client-sidebar');
 sidebar.setAttribute('aria-label','Lista de clientes');
 const filterDemo=node('input','tg-client-search');filterDemo.type='search';filterDemo.placeholder='Pesquisar cliente…';filterDemo.setAttribute('aria-label','Pesquisar cliente');
 const demoRows=node('div','tg-client-list');sidebar.append(filterDemo,demoRows);
 const sheet=node('section','tg-client-sheet');sheet.id='tg-client-ficha-ensaio';
 const profile=node('header','tg-client-profile'),art=node('div','tg-client-art'),profileInfo=node('div','tg-client-profile-info'),sheetTitle=node('h2'),profileState=node('span','tg-client-state'),profileEmail=node('span'),profilePhone=node('span'),profileSince=node('span');
 sheetTitle.id='tg-client-ficha-ensaio-title';sheet.setAttribute('aria-labelledby',sheetTitle.id);
 profileInfo.append(sheetTitle,profileState,profileEmail,profilePhone,profileSince);
 profile.append(art,profileInfo,button('Editar dados',()=>setForm(true),{glyph:'edit'}));
 const sheetTabs=node('div','tg-client-submenu'),content=node('section','tg-client-content'),contentTitle=node('h3','tg-client-section-title'),sheetDetails=node('dl','tg-client-detail');
 content.append(contentTitle,sheetDetails);
 const quick=node('div','tg-client-quick');quick.setAttribute('aria-label','Ações de ensaio');
 quick.append(
  button('Forçar atualização',()=>sayDemo('Atualização simulada. Nenhum conteúdo foi enviado.'),{glyph:'layers'}),
  button('Ver estatísticas',()=>activateDemoTab('Estatísticas'),{glyph:'stats'}),
  button('Responder mensagens',()=>activateDemoTab('Mensagens'),{glyph:'support'}),
  button('Desativar cliente',()=>sayDemo('Desativação apenas demonstrativa. Nenhuma conta foi suspensa.'),{glyph:'trash'})
 );
 const pager=node('div','tg-client-pager');pager.setAttribute('role','group');pager.setAttribute('aria-label','Navegar entre clientes');
 const prevClient=button('',()=>stepClient(-1),{glyph:'up',label:'Cliente anterior'});
 const nextClient=button('',()=>stepClient(1),{glyph:'down',label:'Cliente seguinte'});
 const clientPosition=node('span','tg-client-position');clientPosition.setAttribute('aria-live','polite');
 pager.append(prevClient,clientPosition,nextClient);
 sidebar.append(pager);
 sheet.append(profile,sheetTabs,content,quick);
 clientLayout.append(sidebar,sheet);
 const demoRecords=[];
 let selectedDemo=null, sequence=0;
 const subTabs=[['Personalizações','layers'],['Mensagens','support'],['Estatísticas','stats'],['Configurações','settings']].map(([label,glyph])=>{
  const b=button(label,()=>activateDemoTab(label),{glyph});sheetTabs.append(b);return [label,b];
 });
 function activateDemoTab(label){
  if(!selectedDemo)return;
  for(const [name,b] of subTabs)b.setAttribute('aria-pressed',String(name===label));
  const {name,status,number,date,sample}=selectedDemo;
  contentTitle.textContent=label==='Personalizações'?'Conteúdo personalizado':label;
  const details={
   'Personalizações':[['Logótipo da aplicação',sample?'Personalizado no ensaio · Bloqueado':'Não definido',sample],['Imagem de fundo',sample?'Personalizada no ensaio · Bloqueada':'Não definida',sample],['Texto de boas-vindas',sample?'Personalizado no ensaio · Bloqueado':'Não definido',sample]],
   'Mensagens':[['Mensagens de suporte','Sem mensagens no ensaio']],
   'Estatísticas':[['Acessos à aplicação',sample?'24 (exemplo)':'0'],['Entradas por QR',sample?'9 (exemplo)':'0'],['Pedidos recebidos',sample?'7 (exemplo)':'0']],
   'Configurações':[['Cliente',name],['Identificador','ensaio-'+number],['Estado',status],['Data de criação',date],['Acesso','Não altera utilizadores reais']]
  };
  sheetDetails.replaceChildren(...details[label].map(([key,value,locked])=>{
   const cell=node('div');cell.append(node('dt','',key),node('dd',locked?'tg-client-locked':'',value));return cell;
  }));
 }
 const filteredClients=()=>{const q=filterDemo.value.trim().toLocaleLowerCase('pt-PT');return demoRecords.filter(item=>item.name.toLocaleLowerCase('pt-PT').includes(q));};
 function syncDemoPager(){
  const rows=filteredClients(),idx=rows.indexOf(selectedDemo);
  prevClient.disabled=idx<=0;nextClient.disabled=!rows.length||idx>=rows.length-1;
  clientPosition.textContent=idx>=0?(idx+1)+' / '+rows.length:rows.length?'0 / '+rows.length:'0 / 0';
 }
 function stepClient(delta){
  const rows=filteredClients(),idx=rows.indexOf(selectedDemo),next=rows[idx+delta];
  if(next)pickDemo(next);
 }
 function pickDemo(data){
  selectedDemo=data;art.replaceChildren(icon(data.glyph));sheetTitle.textContent=data.name;profileState.textContent=data.status;
  profileEmail.textContent=data.sample?'ensaio-'+data.number+'@example.invalid':'Email não indicado';
  profilePhone.textContent=data.sample?'Telefone fictício · 000 000 000':'Telefone não indicado';
  profileSince.textContent='Cliente desde: '+data.date;
  for(const b of demoRows.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.demo===data.number));
  activateDemoTab('Personalizações');syncDemoPager();
 }
 function drawDemo(){
  const results=filteredClients();
  demoRows.replaceChildren(...results.map(item=>{
   const b=button('',()=>pickDemo(item),{cls:'tg-client-select',label:item.name});
   b.setAttribute('aria-controls',sheet.id);b.dataset.demo=item.number;b.setAttribute('aria-pressed',String(item===selectedDemo));
   const image=node('span','tg-client-avatar'),label=node('span'),chevron=node('span','','›');chevron.setAttribute('aria-hidden','true');
   image.append(icon(item.glyph));label.append(node('span','',item.name),node('span','tg-client-state',item.status));b.append(image,label,chevron);return b;
  }));
  if(!results.length)demoRows.append(node('p','tg-client-note','Não há clientes com esse nome.'));
  else if(!results.includes(selectedDemo))pickDemo(results[0]);
  syncDemoPager();
 }
 filterDemo.addEventListener('input',drawDemo);
 function demoRecord(name,glyph,sample=false){
  const number=String(++sequence).padStart(2,'0');
  return {name,glyph,number,sample,status:sample?'Ativo':'Por ativar',date:sample?'15/01/2025':new Intl.DateTimeFormat('pt-PT').format(new Date())};
 }
 function resetClientDemo(){
  sequence=0;demoStatus.hidden=true;demoForm.reset();demoForm.hidden=true;filterDemo.value='';
  demoRecords.splice(0,demoRecords.length,...[['Bar Karaoke Lux','mic'],['Restaurante da Música','music'],['Café Cantinho','support'],['Discoteca Eclipse','stats'],['Pub Melody','mic'],['Karaoke do Centro','trophy']].map(([name,glyph])=>demoRecord(name,glyph,true)));
  drawDemo();pickDemo(demoRecords[0]);
 }
 resetClientDemo();
 demoForm.addEventListener('submit',e=>{
  e.preventDefault();const name=demoName.value.trim();if(!name)return;
  if(demoRecords.some(x=>x.name.toLocaleLowerCase('pt-PT')===name.toLocaleLowerCase('pt-PT')&&(!editing||x!==selectedDemo))){sayDemo('Já existe um exemplo com esse nome.');return;}
  if(editing&&selectedDemo)selectedDemo.name=name;
  else{selectedDemo=demoRecord(name,'mic');demoRecords.push(selectedDemo);}
  filterDemo.value='';demoForm.reset();demoForm.hidden=true;drawDemo();pickDemo(selectedDemo);
  sayDemo('Guardado só neste ensaio. Nenhuma conta real foi alterada.');
 });
 const clientBody=node('div','tg-client-design');
 clientBody.append(demoForm,demoStatus,clientLayout);
 clients.append(clientHead,clientBody);stage.after(clients);
 return {clientsLink,clients,resetClientDemo};
 }
 // Only the designated rehearsal account can instantiate the purely local demo.
 const clientDemo=api.showClientDemo===true?buildClientsDemo():null;
 const agendaLink=node('a','tg-button tg-nav-button');agendaLink.href='#agenda';agendaLink.title='Agenda';agendaLink.setAttribute('aria-label','Agenda');agendaLink.append(icon('calendar'));nav.append(agendaLink);
 const agenda=el('agenda-view'),agendaCard=el('kt-agenda'),agendaForm=el('ag-form'),agendaCreate=el('ag-new');
 const agendaHeading=node('div','tg-session tg-cat-header');agendaHeading.append(node('h1','tg-cat-title','Agenda'));
 const updateAgendaDisclosure=()=>agendaCreate.setAttribute('aria-expanded',String(!agendaForm.hidden));
 const agendaObserver=new MutationObserver(updateAgendaDisclosure);
 function setupAgenda(active){
  if(active){
   if(agenda.classList.contains('tg-agenda'))return;
   agenda.classList.add('tg-stage','tg-catalog','tg-agenda');agendaCard.classList.add('tg-cat-card');agenda.prepend(agendaHeading);
   agendaCreate.setAttribute('aria-controls','ag-form');
   agendaObserver.observe(agendaForm,{attributes:true,attributeFilter:['hidden']});updateAgendaDisclosure();
  }else{
   agendaObserver.disconnect();agendaCreate.removeAttribute('aria-controls');agendaCreate.removeAttribute('aria-expanded');agendaHeading.remove();
   agenda.classList.remove('tg-stage','tg-catalog','tg-agenda');agendaCard.classList.remove('tg-cat-card');
  }
 }
 const contestLink=node('a','tg-button tg-tab tg-queue-contest');contestLink.href='#concurso';contestLink.title='Concurso';contestLink.setAttribute('aria-label','Concurso');contestLink.append(node('span','','Concurso'));
 const contest=el('kt-concurso-view'),contestHead=node('div','tg-session tg-cat-header');
 contestHead.append(node('h1','tg-cat-title','Concurso'));
 let releaseContest=null;
 function setupContest(active){
  if(active&&!releaseContest){
   contest.classList.add('tg-stage','tg-catalog','tg-extra');contest.prepend(contestHead);releaseContest=mountTugamasterConcurso(contest);
  }else if(!active&&releaseContest){
   releaseContest();releaseContest=null;contestHead.remove();contest.classList.remove('tg-stage','tg-catalog','tg-extra');
  }
 }
 const extraRoutes=[
  {hash:'#estatisticas-evento',label:'Estatísticas',glyph:'stats',viewId:'event-view',
   children:[['#historico','Histórico de sessões','history-view']]},
  {hash:'#conteudos-pagina',label:'Conteúdos Página',glyph:'settings',viewId:'contents-view',
   children:[['#pre-visualizacao-pagina','','cp-preview']]},
  {hash:'#acesso',label:'Acesso',glyph:'key',viewId:'access-view',children:[]},
  {hash:'#suporte',label:'Suporte',glyph:'support',viewId:'kt-operador-support',children:[]}
 ];
 const extraViews=[];
 for(const item of extraRoutes){
  const link=node('a','tg-button tg-nav-button');link.href=item.hash;link.title=item.label;link.setAttribute('aria-label',item.label);link.append(icon(item.glyph));item.link=link;

  for(const [hash,label,viewId] of [[item.hash,item.label,item.viewId],...item.children]){
   const view=el(viewId);
   if(!view||!label)continue;
   const head=node('div','tg-session tg-cat-header');head.append(node('h1','tg-cat-title',label));extraViews.push({view,head,hash});
  }
 }
 const menuLink=hash=>extraRoutes.find(item=>item.hash===hash).link;
 nav.append(stageLink,catalogLink,...(clientDemo?[clientDemo.clientsLink]:[]),menuLink('#conteudos-pagina'),agendaLink,
  menuLink('#estatisticas-evento'),menuLink('#suporte'),menuLink('#acesso'),leave);
 // Presentation only. Reuse the same eight navigation nodes for every real client.
 const compactClientMenu=api.showClientDemo!==true;
 if(compactClientMenu){
  top.classList.add('tg-client-account-only');
  const panelLabel=node('span','tg-client-panel-label');
  panelLabel.append(icon('mic'),node('span','','Painel de karaoke'));
  top.prepend(panelLabel);
  nav.classList.remove('tg-nav');
  nav.classList.add('tg-client-menu-compact');
  const menuNames=['Palco Principal','Catálogo','Conteúdos Página','Agenda','Estatísticas','Suporte','Acesso','Sair'];
  const colors=['green','green','green','blue','blue','green','amber','green'];
  Array.from(nav.children).forEach((item,i)=>{
   item.classList.remove('tg-button','tg-nav-button','tg-logout');
   item.classList.add('tg-client-menu-button');item.dataset.tone=colors[i];
   const picture=node('span','tg-client-menu-icon');picture.append(...item.childNodes);
   item.append(picture,node('span','tg-client-menu-label',menuNames[i]));
  });
  nav.hidden=true;banner.after(nav);
 }
 const statistics=el('event-view'),report=statistics?.querySelector('#ev-export'),historyShortcut=statistics?.querySelector('.kt-history-shortcut');
 const historyLink=historyShortcut?.querySelector('a[href="#historico"]'),reportActions=node('div','tg-report-actions');
 const reportAnchor=doc.createComment('Original report location');
 function setupReportActions(active){
  if(!report||!historyShortcut||!historyLink)return;
  if(active&&!reportActions.isConnected){
   report.before(reportAnchor,reportActions);reportActions.append(report,historyLink);historyShortcut.hidden=true;
  }else if(!active&&reportActions.isConnected){
   reportAnchor.replaceWith(report);historyShortcut.append(historyLink);historyShortcut.hidden=false;reportActions.remove();
  }
 }
 const statsTitle=statistics?.querySelector('.panel-heading>.panel-label');
 const recordsDetails=statistics?.querySelector('details.kt-event-settings');
 const recordsSummary=recordsDetails?.querySelector('summary');
 const recordsHeading=node('h3','','Gerir registos do evento');recordsHeading.id='tg-event-records-heading';
 const recordsCard=node('section','kt-event-settings tg-event-settings-fixed');
 recordsCard.setAttribute('aria-labelledby',recordsHeading.id);
 function setupStatsCard(active){
  statsTitle?.classList.toggle('btn',active);
  statsTitle?.classList.toggle('tg-event-title',active);
  if(!recordsDetails||!recordsSummary)return;
  if(active&&recordsDetails.isConnected){
   text(recordsHeading,recordsSummary.textContent.trim());
   recordsCard.append(recordsHeading,...Array.from(recordsDetails.childNodes).filter(n=>n!==recordsSummary));
   recordsDetails.replaceWith(recordsCard);
  }else if(!active&&recordsCard.isConnected){
   recordsDetails.append(...Array.from(recordsCard.childNodes).filter(n=>n!==recordsHeading));
   recordsCard.replaceWith(recordsDetails);
  }
 }
 const access=el('access-view');
 const headingDetail=node('span','tg-access-heading-detail');
 const identityAnchor=doc.createComment('Username in original position');
 const identityStrip=node('div','tg-access-identity');identityStrip.setAttribute('role','group');identityStrip.setAttribute('aria-label','Identificação da conta');
 function syncAccessIdentity(){
  const userRow=access?.querySelector('#kt-own-password .ac-utilizador');
  if(!userRow)return;
  const toolbar=access.querySelector('#kt-own-password-form > .ac-toolbar');
  if(toolbar&&!identityStrip.isConnected){userRow.before(identityAnchor);toolbar.prepend(identityStrip);identityStrip.append(userRow);toolbar.classList.add('tg-access-savebar');}
  const heading=el('kt-own-password-title'),note=access.querySelector('#kt-own-password>.ac-note');
  if(heading&&note&&!headingDetail.isConnected){text(headingDetail,note.textContent.trim());heading.append(headingDetail);note.hidden=true;}
 }
 const accessObserver=new MutationObserver(syncAccessIdentity);
 function setupAccessIdentity(active){
  if(!access)return;
  if(active){accessObserver.observe(access,{childList:true});syncAccessIdentity();}
  else{
   accessObserver.disconnect();
   const userRow=identityStrip.querySelector('.ac-utilizador');
   if(userRow)identityAnchor.replaceWith(userRow);
   identityStrip.parentElement?.classList.remove('tg-access-savebar');identityStrip.remove();
   headingDetail.remove();
   const note=access.querySelector('#kt-own-password>.ac-note');if(note)note.hidden=false;
  }
 }
 const preferenceDetails=access?.querySelector('details.kt-ac-settings');
 const preferenceSummary=preferenceDetails?.querySelector(':scope > summary');
 const preferenceCard=node('section','kt-ac-settings tg-ac-fixed');
 const preferenceTitle=node('h2','panel-heading ac-heading tg-ac-fixed-title');
 preferenceTitle.id='tg-ac-fixed-title';preferenceCard.setAttribute('aria-labelledby',preferenceTitle.id);
 preferenceTitle.append(node('span','panel-label',preferenceSummary?.textContent?.trim()||'Preferências do estabelecimento e alertas'));
 function setupAccessPreferences(active){
  if(!preferenceDetails||!preferenceSummary)return;
  if(active&&preferenceDetails.isConnected){
   preferenceCard.append(preferenceTitle,...[...preferenceDetails.childNodes].filter(n=>n!==preferenceSummary));
   preferenceDetails.replaceWith(preferenceCard);
  }else if(!active&&preferenceCard.isConnected){
   preferenceDetails.append(...[...preferenceCard.childNodes].filter(n=>n!==preferenceTitle));
   preferenceCard.replaceWith(preferenceDetails);
  }
 }
 function setupExtras(active){
  setupReportActions(active);setupStatsCard(active);setupAccessIdentity(active);setupAccessPreferences(active);
  for(const {view,head} of extraViews){
   if(active){view.classList.add('tg-stage','tg-catalog','tg-extra');view.prepend(head);}
   else{view.classList.remove('tg-stage','tg-catalog','tg-extra');head.remove();}
  }
 }
 const catNav=node('nav','tg-catalog-tabs');catNav.setAttribute('aria-label','Menus dos catálogos');catNav.hidden=true;
 const catalogRoutes=[['#catalogo-interno','Catálogo Interno'],['#catalogo-externo','Catálogo Externo'],['#sugestoes-pedidas','Sugestões pedidas']];
 const catalogTabs=catalogRoutes.map(([href,label])=>{const link=node('a','',label);link.href=href;catNav.append(link);return link;});
 banner.after(catNav);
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
 const formBar=node('h2','tg-cat-heading tg-ext-form-heading','Adicionar música');
 formBar.id='tg-ext-fixed-form-heading';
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
   extOptions.after(formBar,manualBlock);manualBlock.id='tg-ext-inline-editor';manualBlock.hidden=false;manualForm.setAttribute('aria-labelledby',formBar.id);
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
   manualBlock.hidden=false;manualBlock.removeAttribute('id');manualForm.removeAttribute('aria-labelledby');manualAnchor.after(manualBlock);formBar.remove();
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
 footer.append(node('span','','© 2026 KantaTuga · Todos os direitos reservados'),support);main.append(footer);
 const session=node('div','tg-session'), title=node('h1','tg-cat-title','Palco principal'), event=node('div','tg-event'), eventText=node('span'), live=node('span','tg-live');
 event.append(icon('layers'),eventText);
 const end=button('Terminar sessão',()=>{session.after(confirmation);run('end');},{glyph:'power',cls:'tg-end'}), create=button('Criar sessão',()=>run('create'),{glyph:'calendar',cls:'tg-primary'});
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
  const b=button(title,()=>{
   if(id!=='concluidas'&&confirmation.parentElement===work&&!confirmation.hidden)run('cancelEnd');
   selected=id;draw(true);
  },{cls:'tg-tab'});
  const count=node('span','tg-count');b.append(count);tabs.append(b);labels[id]={b,count};
 }
 const exportTools=node('div','tg-night-export');
 const exportHistory=button('Guardar PDF da noite',()=>{
  if(selected!=='concluidas')return;
  exportTools.after(confirmation);run('end');if(!confirmation.hidden)confirmation.querySelector('button').focus({preventScroll:true});
 },{glyph:'document',cls:'tg-primary'});
 exportTools.hidden=true;exportTools.append(exportHistory);
 tools.append(tabs,contestLink);
 const table=node('table','tg-table'), head=node('thead'), headRow=node('tr'), body=node('tbody');
 table.setAttribute('aria-label','Fila de pedidos do novo Palco');
 for(const label of ['#','Participante','Artista','Música','Estado','Ações']){const th=node('th','',label);th.scope='col';headRow.append(th);}
 head.append(headRow);table.append(head,body);
 const tableArea=node('div','tg-tableframe');tableArea.setAttribute('role','region');tableArea.setAttribute('aria-label','Tabela de pedidos');tableArea.tabIndex=0;tableArea.append(table);
 const scrollHint=node('p','tg-scroll-hint','Desliza a tabela para ver as ações →');
 const notice=node('div','tg-notice'), noticeText=node('span');noticeText.setAttribute('role','status');
 const undo=button('Desfazer',()=>run('undo'),{cls:'tg-undo'});
 notice.append(icon('check'),noticeText,undo);work.append(tools,exportTools,scrollHint,tableArea,notice);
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
  text(eventText,s.session||'Nenhuma sessão em curso');text(live,s.active?(s.receiving?'A receber pedidos':'Receção indisponível'):'Sem sessão');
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
  exportTools.hidden=selected!=='concluidas';exportHistory.disabled=!s.active||!s.canEnd;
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
 const titleIcons=new Map();
 function alignTitleIcons(){
  for(const heading of main.querySelectorAll('.tg-stage .panel-heading')){
   const picture=heading.querySelector(':scope>.icon-cell');
   const label=heading.querySelector(':scope>.panel-label');
   if(!picture||!label)continue;
   const anchor=doc.createComment('Original heading icon position');
   picture.before(anchor);label.prepend(picture);
   titleIcons.set(picture,anchor);
  }
 }
 function restoreTitleIcons(){
  for(const [picture,anchor] of titleIcons)if(anchor.isConnected)anchor.replaceWith(picture);
  titleIcons.clear();
 }
 function route(){
  if(enabled)alignTitleIcons();
  const hash=location.hash||'#inicio';
  const inCatalog=enabled&&catalogRoutes.some(([href])=>href===hash);
  const inClients=enabled&&!!clientDemo&&hash===clientsHash;if(clientDemo)clientDemo.clients.hidden=!inClients;
  const inAgenda=enabled&&hash==='#agenda',inContest=enabled&&hash==='#concurso';
  const extra=enabled?extraRoutes.find(item=>item.hash===hash||item.children.some(([child])=>child===hash)):null;
  if(enabled&&hash!=='#inicio'&&!inAgenda&&!inContest&&!inClients&&!inCatalog&&!extra&&!hash.startsWith('#ativar=')){location.replace('#inicio');return;}
  catalogVisible=enabled&&hash==='#catalogo-interno';
  if(inCatalog){
   const container=catalogVisible?collection:hash==='#catalogo-externo'?extList:sugCard;
   if(catNav.parentElement!==container){
    const keepFocus=catNav.contains(doc.activeElement)?doc.activeElement:null;
    container.prepend(catNav);keepFocus?.focus({preventScroll:true});
   }
  }
  catNav.hidden=!inCatalog;cat.hidden=!catalogVisible;main.classList.toggle('tg-catalog-route',inCatalog);
  for(const [link,current] of [[stageLink,!inCatalog&&!inAgenda&&!inContest&&!inClients&&!extra],...(clientDemo?[[clientDemo.clientsLink,inClients]]:[]),[catalogLink,inCatalog],[agendaLink,inAgenda],[contestLink,inContest],...extraRoutes.map(item=>[item.link,item===extra]),...catalogTabs.map((tab,i)=>[tab,inCatalog&&catalogRoutes[i][0]===hash])]){
   if(current)link.setAttribute('aria-current',link===catalogLink&&hash!=='#catalogo-interno'?'location':'page');else link.removeAttribute('aria-current');
  }
  if(catalogVisible)renderCatalogView();
  routed=!oldStage.hidden&&!inCatalog&&!inAgenda&&!inContest&&!inClients&&!extra;
  stage.hidden=!routed||!enabled;
  draw();
 }
 const watcher=new MutationObserver(route);watcher.observe(oldStage,{attributes:true,attributeFilter:['hidden']});
 addEventListener('hashchange',()=>queueMicrotask(route));
 doc.addEventListener('kt-session-update',()=>queueMicrotask(draw));
 const timer=setInterval(draw,300);
 addEventListener('pagehide',e=>{if(!e.persisted){clearInterval(timer);watcher.disconnect();monthlyWatch.disconnect();extObserver.disconnect();sugObserver.disconnect();agendaObserver.disconnect();accessObserver.disconnect();}});
 const enable=name=>{enabled=true;moveMonthly(true);setupExternal(true);setupSuggestions(true);setupAgenda(true);setupContest(true);text(accountText,name);setupExtras(true);top.hidden=banner.hidden=footer.hidden=false;if(compactClientMenu)nav.hidden=false;doc.documentElement.classList.add('tugamaster-v3');route();};
 installed={enable,disable:()=>{enabled=false;restoreTitleIcons();if(clientDemo){clientDemo.clients.hidden=true;clientDemo.resetClientDemo();}catalogVisible=false;moveMonthly(false);setupExternal(false);setupSuggestions(false);setupAgenda(false);setupContest(false);setupExtras(false);main.classList.remove('tg-catalog-route');top.hidden=banner.hidden=catNav.hidden=stage.hidden=cat.hidden=footer.hidden=true;if(compactClientMenu)nav.hidden=true;doc.documentElement.classList.remove('tugamaster-v3');}};
 enable(accountName);
}
export function clearTugamasterLayout(){installed?.disable();}
/* Presentation only; the original contest controller still owns voting and its permissions. */
export function mountTugamasterConcurso(view) {
 const doc=view.ownerDocument, admin=view.querySelector('.kt-concurso-admin'), steps=view.querySelector('#kt-concurso-etapas');
 if(!admin||!steps)return ()=>{};
 const selection=view.querySelector('.kt-concurso-selecao'), controls=view.querySelector('.kt-concurso-controls');
 const list=view.querySelector('#kt-concurso-lista');
 const tally=view.querySelector('#kt-concurso-total');
 const originals=['abrir','fechar','revelar','ocultar'].map(x=>view.querySelector('#kt-concurso-'+x));
 if(!selection||!controls||!list||!tally||originals.some(x=>!x))return ()=>{};
 const make=(tag,cls,label)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(label)n.textContent=label;return n;};
 const anchors=new Map();
 function stash(n){const a=doc.createComment('concurso presentation');n.before(a);anchors.set(n,a);}
 for(const n of [selection,tally,...originals])stash(n);
 const tablist=make('div','tg-co-tabs');tablist.setAttribute('role','tablist');tablist.setAttribute('aria-label','Secções do concurso');
 const names=['Participantes','Votação','Resultados'];
 const panes=names.map((name,i)=>{
  const panel=make('section','tg-co-pane');panel.id='tg-concurso-pane-'+i;panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby','tg-concurso-tab-'+i);panel.tabIndex=0;
  panel.hidden=i!==0;return panel;
 });
 const actions=panes.map(panel=>{const row=make('div','tg-co-actions');panel.append(row);return row;});
 panes[0].prepend(selection);
 const voteHint=make('p','tg-co-hint'), resultHint=make('p','tg-co-hint');
 panes[1].prepend(voteHint,tally);
 panes[2].prepend(resultHint);
 actions[0].append(originals[0]);
 actions[1].append(originals[1]);
 actions[2].append(originals[2],originals[3]);
 let active=0,previousPhase=-1;
 function activeTab(i){
  active=i;
  tabs.forEach((tab,k)=>{tab.setAttribute('aria-selected',String(k===i));tab.tabIndex=k===i?0:-1;panes[k].hidden=k!==i;});
 }
 const tabs=names.map((name,i)=>{
  const tab=make('button','tg-co-tab',name);tab.type='button';tab.id='tg-concurso-tab-'+i;
  tab.setAttribute('role','tab');tab.setAttribute('aria-controls',panes[i].id);tab.addEventListener('click',()=>activeTab(i));
  tab.addEventListener('keydown',e=>{
   const n={ArrowLeft:(active+2)%3,ArrowRight:(active+1)%3,Home:0,End:2}[e.key];
   if(n==null)return;e.preventDefault();activeTab(n);tabs[n].focus();
  });
  tablist.append(tab);return tab;
 });
 admin.prepend(tablist);controls.before(...panes);
 function sync(){
  const phase=Math.max(0,Array.from(steps.children).findIndex(n=>n.getAttribute('aria-current')==='step'));
  if(previousPhase!==phase){activeTab(phase);previousPhase=phase;}
  tabs.forEach((t,i)=>{if(phase===i)t.setAttribute('aria-current','step');else t.removeAttribute('aria-current');});
  voteHint.textContent=phase===0?'Abre a votação depois de confirmares os participantes.':phase===2?'A votação terminou. Consulta os resultados.':'A votação está aberta.';
  resultHint.textContent=phase===2?'Consulta a contagem antes de revelar o resultado.':'Os resultados só aparecem depois de fechar a votação.';
  // A single, original list: don't expose the results in the Participants view.
  if(phase===2&&selection.parentElement!==panes[2])actions[2].before(selection);
  if(phase!==2&&selection.parentElement!==panes[0])actions[0].before(selection);
 }
 const observer=new MutationObserver(sync);observer.observe(steps,{attributes:true,subtree:true,attributeFilter:['aria-current']});
 view.classList.add('tg-concurso-v2');sync();
 return ()=>{
  observer.disconnect();view.classList.remove('tg-concurso-v2');
  for(const [n,a] of anchors){a.after(n);a.remove();}
  tablist.remove();panes.forEach(n=>n.remove());
 };
}

