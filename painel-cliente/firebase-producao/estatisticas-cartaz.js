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
 const qr=new URL(web);qr.searchParams.set('src','qr');
 const qrUrl=qr.href;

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
 const artwork=new Image();
 artwork.onload=()=>{
  try{
   const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
   const code=window.qrcode(0,'M');code.addData(qrUrl);code.make();
   const scale=h/artwork.naturalHeight,x=(w-artwork.naturalWidth*scale)/2;
   const dark=ctx.createLinearGradient(0,0,w,0);
   dark.addColorStop(0,'#090611');dark.addColorStop(.24,'#1c0c31');dark.addColorStop(.76,'#1c0c31');dark.addColorStop(1,'#090611');
   ctx.fillStyle=dark;ctx.fillRect(0,0,w,h);
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   ctx.drawImage(artwork,x,0,artwork.naturalWidth*scale,h);
   ctx.fillStyle='#fff';
   ctx.fillRect(Math.floor(x+332*scale),Math.floor(467*scale),Math.ceil(331*scale)+2,Math.ceil(289*scale)+2);
   const count=code.getModuleCount(),pad=4,step=Math.floor(298*scale/(count+2*pad)),area=(count+2*pad)*step;
   const left=Math.round(x+497.5*scale-area/2),top=Math.round(613*scale-area/2);
   ctx.fillRect(left,top,area,area);
   ctx.fillStyle='#000';
   for(let row=0;row<count;row++)for(let col=0;col<count;col++)if(code.isDark(row,col))ctx.fillRect(left+(col+pad)*step,top+(row+pad)*step,step,step);
   canvas.hidden=false;download.disabled=false;notice('');
  }catch{notice('Não foi possível gerar o cartaz. O QR Code acima continua disponível.');}
 };
 artwork.onerror=()=>notice('Não foi possível abrir o cartaz. O QR Code acima continua disponível.');
 artwork.src=new URL('./cartaz-tv-base.jpg',import.meta.url).href;
 download.addEventListener('click',()=>canvas.toBlob(blob=>{
  if(!blob){notice('Não foi possível descarregar o cartaz.');return;}
  const href=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=href;link.download='Cartaz-TV-'+slug+'-1920x1080.png';
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(href),3000);
 },'image/png'));
}
