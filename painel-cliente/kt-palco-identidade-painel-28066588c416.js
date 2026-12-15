(()=>{
 const banner=document.querySelector('#kt-shell-banner img');
 if(!banner)return;
 const fallback='./kt-banner-aprovado-painel-28066588c416.webp';
 function render(){
  const cfg=window.ktClientContent?.page?.();
  const candidate=typeof cfg?.banner==='string' && /^data:image\/(?:png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(cfg.banner) ? cfg.banner : fallback;
  if(banner.getAttribute('src')!==candidate)banner.setAttribute('src',candidate);
 }
 document.addEventListener('kt-client-content-data',render);
 render();
 const heading=document.getElementById('app-title');
 function stageTitle(){
  if(!['','#inicio','#limites-por-pessoa'].includes(location.hash))return;
  if(heading.textContent==='Controlo de palco')heading.textContent='Palco Principal';
 }
 addEventListener('hashchange',()=>queueMicrotask(stageTitle));
 stageTitle();
 const clock=document.getElementById('kt-date-header');
 const format=new Intl.DateTimeFormat('pt-PT',{timeZone:'Europe/Lisbon',day:'2-digit',month:'2-digit',year:'numeric'});
 const footer=document.getElementById('kt-footer-client'),brand=document.getElementById('kt-brand-name');
 const syncBrand=()=>{brand.textContent=footer?.textContent?.trim()||'KantaTuga';};
 if(footer)new MutationObserver(syncBrand).observe(footer,{childList:true,subtree:true,characterData:true});
 syncBrand();
 const update=()=>{clock.textContent=format.format(Date.now());};
 update();setInterval(update,60000);
})();
