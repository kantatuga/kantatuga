import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const read=p=>readFileSync(new URL("../"+p,import.meta.url));
const sum=p=>createHash("sha256").update(read(p)).digest("hex");
const targets=read("qa/layout.sha256").toString().trim().split("\n").map(row=>row.split(/\s+/));
for(const [hash,p] of targets) assert.equal(sum(p),hash,"Mudança sem revisão no layout comum: "+p);
for(const entry of ["index.html","lkmusic/index.html"]){
 const html=read(entry).toString();
 for(const [hash,p] of targets.filter(([,p])=>p.endsWith(".css")||p.endsWith(".js"))) assert.ok(html.includes(p+"?v="+hash.slice(0,12)),entry+" tem uma versão antiga de "+p);
 assert.ok(html.includes('class="kt-visual '));
 assert.ok(!html.includes("__KT_LOGIN_PREVIEW__")&&!html.includes("fila fictícia"));
}
const js=read("assets/index-layout-kantatuga.js").toString();
assert.ok(js.includes("function c2(e){if(C0&&!e0)")&&js.includes("snapshot:Ye,catalogSongs:n,acceptingRequests:I0"));
for(const x of ["ensaio-stage","ENS-01","Noite de Ensaio","Luzes na Sala","__KT_LOGIN_PREVIEW__","Progresso de exemplo"])assert.ok(!js.includes(x),x);
console.log("Estrutura partilhada, sem dados de ensaio nas entradas públicas.");
