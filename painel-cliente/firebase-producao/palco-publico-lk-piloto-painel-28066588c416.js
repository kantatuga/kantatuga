const clean=(value,max)=>String(value??'').replace(/[\x00-\x1f\x7f]/g,' ').replace(/\s+/gu,' ').trim().slice(0,max);
export function criarProjecao(evento,ate,atual,fila=[]){
 if(typeof evento!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(evento)||!Number.isSafeInteger(ate)||ate<=0)return null;
 const resumo=row=>{
  if(!row)return null;
  const participante=clean(row.person,50),artista=clean(row.artist,180),musica=clean(row.song,250);
  return participante&&artista&&musica?{participante,artista,musica}:null;
 };
 const live=resumo(atual),lista=fila.filter(r=>r.id!==atual?.id).map(resumo).filter(Boolean).slice(0,30);
 return {evento,ate,...(live?{atual:live}:{}),...(lista.length?{fila:Object.fromEntries(lista.map((r,i)=>[String(i+1).padStart(2,'0'),r]))}:{})};
}
