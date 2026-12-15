import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {inspectHeap} from './heap-inspect-v6.mjs';
const dir='recovery/v7',heapDir=dir+'/heaps';await mkdir(heapDir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true}),results=[];
const controls=[['frozen-v5','http://127.0.0.1:3002'],['v6','http://127.0.0.1:3000']];
async function sample(page,cdp,label,trial,cycle){
 await cdp.send('HeapProfiler.collectGarbage');await page.waitForTimeout(100);await cdp.send('HeapProfiler.collectGarbage');
 const counters=await cdp.send('Memory.getDOMCounters'),heap=await cdp.send('Runtime.getHeapUsage');
 const file=heapDir+'/'+label+'-'+trial+'-'+cycle+'.heapsnapshot',chunks=[];
 const listener=e=>chunks.push(e.chunk);cdp.on('HeapProfiler.addHeapSnapshotChunk',listener);
 try{await cdp.send('HeapProfiler.takeHeapSnapshot',{reportProgress:false});}finally{cdp.off('HeapProfiler.addHeapSnapshotChunk',listener)}
 await writeFile(file,chunks.join(''));chunks.length=0;
 const analysis=await inspectHeap(file);
 const ui=await page.evaluate(()=>({hosts:document.querySelectorAll('#journey').length,overlays:document.querySelectorAll('dialog.image-dialog,.palette-backdrop,.flip-ghost,.flip-veil').length,setups:+(document.body.dataset.probeSetups||0),cleanups:+(document.body.dataset.probeCleanups||0)}));
 return {cycle,heap,counters,analysis,ui,file};
}
const click=(page,id)=>page.evaluate(id=>{document.getElementById(id)?.click();},id);
const predicate=async(page,kind)=>{await page.waitForFunction(kind=>kind==='ready'?document.body.dataset.probeReady==='true':kind==='mount'?!!document.querySelector('.journey-node'):kind==='loaded'?!document.querySelector('.journey-loader'):!document.querySelector('#journey'),kind,{timeout:20000})};
try{
 for(let trial=1;trial<=3;trial++)for(const [label,base] of controls){
  const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'no-preference'}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const cdp=await ctx.newCDPSession(page);await cdp.send('HeapProfiler.enable');
  await page.goto(base+'/recovery-v6-probe',{waitUntil:'domcontentloaded'});await predicate(page,'ready');
  const samples=[await sample(page,cdp,label,trial,0)],cycles=[];
  for(let i=1;i<=12;i++){
   await click(page,'probe-toggle');await predicate(page,'mount');
   if(i%3!==0)await predicate(page,'loaded');
   // Positive control: marker must be detectable in a live mounted host.
   if(i===1&&trial===1){const positive=await sample(page,cdp,label,trial,'live');assert(positive.analysis.markerOwners>=1,'heap marker positive control');samples.push(positive);}
   if(i%2===0)await click(page,'probe-exercise');
   if(i%3===1)await page.waitForTimeout(250);
   await click(page,'probe-toggle');await predicate(page,'unmount');await page.waitForTimeout(120);
   const ui=await page.evaluate(()=>({hosts:document.querySelectorAll('#journey').length,overlays:document.querySelectorAll('dialog.image-dialog,.palette-backdrop,.flip-ghost,.flip-veil').length}));cycles.push({cycle:i,...ui});
   if(i===6||i===12){await page.waitForTimeout(750);samples.push(await sample(page,cdp,label,trial,i));}
  }
  const first=samples.find(s=>s.cycle===0),last=samples.find(s=>s.cycle===12);
  const row={label,trial,samples,cycles,errors,heapDelta:last.heap.usedSize-first.heap.usedSize,domDelta:last.counters.nodes-first.counters.nodes,listenerDelta:last.counters.jsEventListeners-first.counters.jsEventListeners};results.push(row);
  console.log('V7_MEMORY',JSON.stringify({label,trial,heapDelta:row.heapDelta,domDelta:row.domDelta,listenerDelta:row.listenerDelta,errors,samples:samples.map(s=>({cycle:s.cycle,heap:s.heap.usedSize,detached:s.analysis.detachedNodes,markers:s.analysis.markerOwners,nodes:s.counters.nodes,listeners:s.counters.jsEventListeners}))}));
  await cdp.detach();await ctx.close();
 }
}finally{await browser.close();await writeFile(dir+'/handle-free-memory.json',JSON.stringify({method:'3 fresh contexts per version, 12 cycles each; page.evaluate primitive-only clicks and predicates; no locator actions, no element handles returned, no WeakRef instrumentation; positive control on first trial; GC twice per checkpoint',results},null,2)+'\n')}
assert.equal(results.length,6);assert(results.filter(r=>r.label==='v6').every(r=>!r.errors.length&&r.cycles.every(c=>!c.hosts&&!c.overlays)));
