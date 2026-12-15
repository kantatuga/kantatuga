const slugPattern=/^[a-z0-9][a-z0-9-]{0,40}$/;
const reserved=new Set(['admin','catalogo','catalogo-externo','externo','pedir-externo','pesquisa','painel-cliente','assets','c']);
const byId=id=>document.getElementById(id);
const titleIcon='<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5h18v13H3zM8 21h8M12 18v3"/></svg>';

export function installCustomerStatsPoster({slug,name,publicURL}){
 if(typeof slug!=='string'||!slugPattern.test(slug)||slug==='kantatuga'||byId('ev-poster'))return;
 const view=byId('event-view'),input=byId('ev-public-url'),qrLink=byId('ev-qr-link');
 const drawQR=window.evDrawQR,renderEvent=window.evRender;
 if(!view||!input||!qrLink||typeof drawQR!=='function'||typeof renderEvent!=='function')return;

 // O slug vem do painel autenticado; links e cartaz nunca usam o valor local de outro evento.
 const path=(reserved.has(slug)?'c/'+encodeURIComponent(slug)+'-kt':encodeURIComponent(slug))+'/';
 const web=new URL(path,publicURL).href;
 const qrUrl=web;

 window.evQRUrl=()=>qrUrl;
 window.evDrawQR=function(){
  input.value=web;
  return drawQR();
 };
 window.evRender=function(...args){
  const result=renderEvent(...args);
  input.value=web;
  input.disabled=false;
  return result;
 };
 input.readOnly=true;
 input.disabled=false;
 const trackedLink=displayUrl(qrLink,qrUrl);
 displayUrl(input,web);
 window.evDrawQR();

 const copy=byId('ev-copy'),open=document.createElement('a');
 open.className='btn';open.href=web;open.target='_blank';open.rel='noopener noreferrer';
 open.textContent='Abrir página pública';
 copy.parentElement.classList.add('kt-stats-actions');
 copy.parentElement.prepend(open);
 copy.addEventListener('click', async event=>{
  // Preserva o botão e o feedback existentes; na alternativa seleciona agora a ligação visível.
  event.stopImmediatePropagation();
  try{await navigator.clipboard.writeText(qrUrl);window.evQRNotice('Ligação copiada.');}
  catch{
   trackedLink.focus({preventScroll:true});
   const selection=window.getSelection(), range=document.createRange();
   range.selectNodeContents(trackedLink);
   if(selection){selection.removeAllRanges();selection.addRange(range);}
   window.evQRNotice('A ligação está selecionada para copiares.');
  }
 },true);

 function displayUrl(field,url){
  const previous=field.closest('label'),row=document.createElement('div');
  row.className='kt-stats-link-row';
  const label=document.createElement('span'),link=document.createElement('a');
  label.id=field.id+'-caption';label.textContent=previous.textContent.trim();
  link.setAttribute('aria-describedby',label.id);
  link.href=url;link.textContent=url;link.target='_blank';link.rel='noopener noreferrer';
  previous.replaceWith(row);row.append(label,link,field);
  field.hidden=true;field.readOnly=true;
  return link;
 }

 const style=document.createElement('link');
 style.rel='stylesheet';style.href=new URL('./estatisticas-cartaz.css',import.meta.url).href;
 document.head.append(style);
 const card=document.createElement('section');
 card.className='cat-section';card.id='ev-poster';card.setAttribute('aria-labelledby','ev-poster-title');
 card.innerHTML='<h2 id="ev-poster-title" class="panel-heading ev-heading"><span class="icon-cell" aria-hidden="true">'+titleIcon+'</span><span class="panel-label">Cartaz para TV</span></h2>'+
  '<div class="ev-poster-actions">'+
  '<canvas id="ev-poster-canvas" width="1920" height="1080" role="img" aria-label="Miniatura do cartaz para TV" hidden></canvas>'+
  '<div class="ev-poster-help"><strong id="ev-poster-name"></strong><p>O cartaz usa o QR Code da tua página pública.</p></div>'+
  '<button id="ev-poster-download" class="btn purple" type="button" disabled>Descarregar PNG · 1920 × 1080</button>'+
  '</div><p id="ev-poster-status" class="ev-note" role="status" hidden></p>';
 view.append(card);
 byId('ev-poster-name').textContent=name+' · Full HD';

 const canvas=byId('ev-poster-canvas'),download=byId('ev-poster-download'),status=byId('ev-poster-status');
 const notice=msg=>{status.hidden=!msg;status.textContent=msg;};

 try{
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const code=window.qrcode(0,'M');code.addData(qrUrl);code.make();
  const n=code.getModuleCount(),pad=4,step=Math.floor(510/(n+2*pad)),area=(n+2*pad)*step;
  const left=Math.round((w-area)/2),top=Math.round((h-area)/2)+65;
  ctx.fillStyle='#153e2e';ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#c9a56b';ctx.lineWidth=7;ctx.strokeRect(30,30,w-60,h-60);
  ctx.textAlign='center';ctx.fillStyle='#fff4db';ctx.font='52px system-ui,sans-serif';
  ctx.fillText(name,w/2,135,w-160);
  ctx.font='34px system-ui,sans-serif';ctx.fillText('Lê o QR Code para pedir uma música',w/2,220,w-160);
  ctx.fillStyle='#fff';ctx.fillRect(left,top,area,area);
  ctx.fillStyle='#101910';
  for(let row=0;row<n;row++)for(let col=0;col<n;col++)if(code.isDark(row,col))ctx.fillRect(left+(col+pad)*step,top+(row+pad)*step,step,step);
  ctx.fillStyle='#fff4db';ctx.font='25px system-ui,sans-serif';ctx.fillText(web,w/2,960,w-160);
  canvas.hidden=false;download.disabled=false;notice('');
 }catch{notice('Não foi possível gerar o cartaz. O QR Code acima continua disponível.');}
 download.addEventListener('click',()=>canvas.toBlob(blob=>{
  if(!blob){notice('Não foi possível descarregar o cartaz.');return;}
  const href=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=href;link.download='Cartaz-TV-'+slug+'-1920x1080.png';
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(href),3000);
 },'image/png'));
}
