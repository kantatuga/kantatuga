/* Worker limitado à abertura das páginas públicas. Não guarda dados nem páginas. */
const base=new URL(self.registration.scope);
const publicPaths=new Set(['','index.html','lkmusic/','lkmusic/index.html'].map(p=>new URL(p,base).pathname));
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const req=event.request,u=new URL(req.url);
  if(req.method!=='GET'||req.mode!=='navigate'||u.origin!==base.origin||!publicPaths.has(u.pathname))return;
  event.respondWith(fetch(req).catch(()=>new Response('<!doctype html><meta charset="utf-8"><html lang="pt-PT"><title>Sem ligação</title><p>Sem ligação à internet. Volta a ligar-te e atualiza para abrir o catálogo.</p></html>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})));
});
