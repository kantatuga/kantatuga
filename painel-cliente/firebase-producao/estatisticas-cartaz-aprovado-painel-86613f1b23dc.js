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

 function recolor(c,x,y,w,h){
  const pixels=c.getImageData(x,y,w,h),a=pixels.data;
  for(let i=0;i<a.length;i+=4){
   const r=a[i],g=a[i+1],b=a[i+2];
   if(b<=g+5||r<=g+3)continue;
   const h=Math.max(r,b),diff=h-g;
   if(diff<14)continue;
   const hue=r>=b?300+60*(r-b)/diff:240+60*(r-g)/diff;
   if(hue<250||hue>310)continue;
   const weight=Math.min(1,(diff-12)/32)*Math.min(1,(hue-250)/9,(310-hue)/9);
   // Transforma apenas os roxos da arte em verde do banner. Preto, branco, dourado e banner intactos.
   const lumi=.2126*r+.7152*g+.0722*b;
   const mid=.60*h+.40*lumi;
   a[i]=Math.round(r+(g*.95-mid*.02-r)*weight);
   a[i+1]=Math.round(g+(mid-g)*weight);
   a[i+2]=Math.round(b+(g+(mid-g)*.60-b)*weight);
  }
  c.putImageData(pixels,x,y);
 }

 function showCenteredPoster(){
  const artwork=new Image();
  artwork.onerror=()=>notice('Não foi possível abrir o cartaz. O QR Code acima continua disponível.');
  artwork.onload=()=>{
   try{
    const ctx=canvas.getContext('2d',{willReadFrequently:true}), w=canvas.width, h=canvas.height;
    const sourceTop=251, sourceHeight=artwork.naturalHeight-sourceTop;
    const scale=Math.min((w-60)/artwork.naturalWidth,(h-60)/sourceHeight);
    const dw=artwork.naturalWidth*scale, dh=sourceHeight*scale, x=(w-dw)/2, y=(h-dh)/2;
    ctx.fillStyle='#153e2e'; ctx.fillRect(0,0,w,h);
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(artwork,0,sourceTop,artwork.naturalWidth,sourceHeight,x,y,dw,dh);
    recolor(ctx,Math.ceil(x),Math.ceil(y),Math.floor(x+dw)-Math.ceil(x),Math.floor(y+dh)-Math.ceil(y));
    const qr=window.qrcode(0,'M'); qr.addData(qrUrl); qr.make();
    const n=qr.getModuleCount(),pad=4;
    const step=Math.floor((Math.floor(400*scale)-4)/(n+2*pad)),area=step*(n+2*pad);
    if(step<1)throw Error('QR demasiado pequeno');
    const left=Math.round(x+645*scale-area/2),top=Math.round(y+(657-sourceTop)*scale-area/2);
    ctx.fillStyle='#fff'; ctx.fillRect(left,top,area,area);
    ctx.fillStyle='#000';
    for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(qr.isDark(i,j))ctx.fillRect(left+(j+pad)*step,top+(i+pad)*step,step,step);
    canvas.setAttribute('aria-label','Cartaz para TV, '+name);
    canvas.hidden=false; download.disabled=false; notice('');
   }catch{notice('Não foi possível gerar o cartaz. O QR Code acima continua disponível.');}
  };
  artwork.src=new URL('./cartaz-tv-ensaio-centrado.webp',import.meta.url).href;
 }
 if(slug==='lkmusic')showCenteredPoster();
 else {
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
 }
 download.addEventListener('click',()=>canvas.toBlob(blob=>{
  if(!blob){notice('Não foi possível descarregar o cartaz.');return;}
  const href=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=href;link.download='Cartaz-TV-'+slug+'-1920x1080.png';
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(href),3000);
 },'image/png'));
}
