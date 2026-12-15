import { mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
export const origin = 'https://ui-journey.bymona.dev';
export function isMap(body) {
 try { const m=JSON.parse(body); return m.version===3 && (Array.isArray(m.sources) || Array.isArray(m.sections)); } catch { return false; }
}
export function discover(body, base, kind) {
 const out=new Set();
 const add=(value)=>{ try { const u=new URL(value,base); if(u.origin===origin && !u.username && !u.password){u.hash='';out.add(u.href);} } catch {} };
 if(kind==='html') {
 for(const m of body.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)) if(/\.(?:m?js|css)(?:[?#]|$)/i.test(m[1]))add(m[1]);
 } else {
 for(const m of body.matchAll(/["'`]((?:\.{1,2}\/|\/|assets\/)[^"'`\s<>]+?\.(?:m?js|css)(?:\?[^"'`\s<>]*)?)["'`]/g)) add(m[1]);
 for(const m of body.matchAll(/sourceMappingURL\s*=\s*([^\s*]+)/g)) if(!m[1].startsWith('data:'))add(m[1]);
 }
 return [...out];
}
async function run(){
 const dir='recovery-capture';await mkdir(dir,{recursive:true});
 const queue=[origin+'/',...['/robots.txt','/sitemap.xml','/.vite/manifest.json','/manifest.json','/asset-manifest.json'].map(p=>origin+p)];
 const seen=new Set(), records=[], edges=[];
 while(queue.length && seen.size<250){
 const url=queue.shift();if(seen.has(url))continue;seen.add(url);
 const rec={url};records.push(rec);
 try{
 const r=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(15000)});
 rec.status=r.status;rec.type=r.headers.get('content-type');rec.location=r.headers.get('location');
 if(!r.ok){console.log(JSON.stringify(rec));continue;}
 const bytes=Buffer.from(await r.arrayBuffer());rec.bytes=bytes.length;rec.sha256=createHash('sha256').update(bytes).digest('hex');
 if(bytes.length>20_000_000){rec.skipped='size limit';console.log(JSON.stringify(rec));continue;}
 const body=bytes.toString('utf8');const path=new URL(url).pathname;
 const html=/^\s*(?:<!doctype html|<html)/i.test(body);
 rec.kind=html?'html':isMap(body)?'map':/\.map$/.test(path)?'invalid-map':/\.m?js$/.test(path)?'js':/\.css$/.test(path)?'css':'other';
 if(rec.kind==='map'){ const m=JSON.parse(body);rec.sources=m.sources?.length??null;rec.embedded=m.sourcesContent?.filter(s=>typeof s==='string').length??null; }
 await writeFile(dir+'/'+rec.sha256,bytes);
 const refs=['js','css','html'].includes(rec.kind)?discover(body,url,rec.kind):[];
 if(['js','css'].includes(rec.kind)){
 const u=new URL(url);u.pathname+='.map';refs.push(u.href);
 const h=r.headers.get('sourcemap')||r.headers.get('x-sourcemap');
 if(h){try{const m=new URL(h,url);if(m.origin===origin)refs.push(m.href);}catch{}}
 rec.inlineMap=/sourceMappingURL\s*=\s*data:/.test(body);
 }
 if(url.endsWith('/manifest.json')||url.endsWith('/asset-manifest.json')) { try{const walk=v=>{if(typeof v==='string'&&/\.(?:m?js|css)$/.test(v)){const u=new URL(v,origin+'/');if(u.origin===origin)refs.push(u.href);}else if(v&&typeof v==='object')Object.values(v).forEach(walk);};walk(JSON.parse(body));}catch{} }
 for(const ref of new Set(refs)){edges.push({from:url,to:ref});if(!seen.has(ref))queue.push(ref);}
 }catch(e){rec.error=String(e); }
 console.log(JSON.stringify(rec));
 }
 const summary={records,edges,truncated:queue.length>0,confirmedBundles:records.filter(r=>r.kind==='js').length,confirmedMaps:records.filter(r=>r.kind==='map').length};
 await writeFile(dir+'/inventory.json',JSON.stringify(summary,null,2));console.log('SUMMARY',JSON.stringify({records:records.length,edges:edges.length,confirmedBundles:summary.confirmedBundles,confirmedMaps:summary.confirmedMaps,truncated:summary.truncated}));
 if(!summary.confirmedBundles)process.exitCode=2;
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url))await run();
