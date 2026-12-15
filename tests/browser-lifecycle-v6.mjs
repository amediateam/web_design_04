import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {inspectHeap} from './heap-inspect-v6.mjs';
const dir='recovery/v6',heapDir=dir+'/heaps';await mkdir(heapDir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true}),results=[];
const controls=[['frozen-v5','http://127.0.0.1:3002'],['candidate','http://127.0.0.1:3000']];
function instrumentation(){
 const records=[],observerRecords=[],bitmaps=[];let events=0;
 const add=EventTarget.prototype.addEventListener,remove=EventTarget.prototype.removeEventListener;
 EventTarget.prototype.addEventListener=function(type,fn,options){if(this===window||this===document||this instanceof Element&&this.matches('.journey-viewport,.image-dialog,.detail-outline,.canvas-minimap,.palette-input,.palette-backdrop,.dialog-image,.journey-canvas')){
  if(fn&&typeof fn==='object'||typeof fn==='function')records.push({type,target:new WeakRef(this),fn:new WeakRef(fn),signal:options?.signal?new WeakRef(options.signal):null,removed:false,capture:typeof options==='boolean'?options:!!options?.capture});
 }return add.call(this,type,fn,options)};
 EventTarget.prototype.removeEventListener=function(type,fn,options){const cap=typeof options==='boolean'?options:!!options?.capture;for(const r of records)if(!r.removed&&r.type===type&&r.target.deref()===this&&r.fn.deref()===fn&&r.capture===cap)r.removed=true;return remove.call(this,type,fn,options)};
 const RO=window.ResizeObserver;window.ResizeObserver=class extends RO{constructor(fn){super(fn);this.rec={ref:new WeakRef(this),disconnected:false};observerRecords.push(this.rec)}disconnect(){this.rec.disconnected=true;return super.disconnect()}};
 const create=window.createImageBitmap,close=window.ImageBitmap?.prototype.close;
 if(create&&close){window.createImageBitmap=async function(...args){const b=await create.apply(this,args);bitmaps.push({ref:new WeakRef(b),closed:false});return b};ImageBitmap.prototype.close=function(){for(const r of bitmaps)if(r.ref.deref()===this)r.closed=true;return close.call(this)}}
 window.__lifecycleStats=()=>({listenerRecords:records.length,liveUnaborted:records.filter(r=>!r.removed&&r.target.deref()&&r.fn.deref()&&(!r.signal||!r.signal.deref()?.aborted)).length,globalLiveUnaborted:records.filter(r=>!r.removed&&[window,document].includes(r.target.deref())&&r.fn.deref()&&(!r.signal||!r.signal.deref()?.aborted)).length,observerCreated:observerRecords.length,observerDisconnected:observerRecords.filter(r=>r.disconnected).length,observerLiveUndisconnected:observerRecords.filter(r=>!r.disconnected&&r.ref.deref()).length,bitmapCreated:bitmaps.length,bitmapClosed:bitmaps.filter(r=>r.closed).length,bitmapLiveUnclosed:bitmaps.filter(r=>!r.closed&&r.ref.deref()).length});
}
async function sample(page,cdp,label,cycle){
 await cdp.send('HeapProfiler.collectGarbage');await page.waitForTimeout(80);await cdp.send('HeapProfiler.collectGarbage');
 const counters=await cdp.send('Memory.getDOMCounters'),heap=await cdp.send('Runtime.getHeapUsage');
 const snapshotFile=heapDir+'/'+label+'-'+cycle+'.heapsnapshot',chunks=[];
 const onChunk=e=>chunks.push(e.chunk);cdp.on('HeapProfiler.addHeapSnapshotChunk',onChunk);
 try{await cdp.send('HeapProfiler.takeHeapSnapshot',{reportProgress:false});}finally{cdp.off('HeapProfiler.addHeapSnapshotChunk',onChunk)}
 await writeFile(snapshotFile,chunks.join(''));chunks.length=0;
 const analysis=await inspectHeap(snapshotFile);
 const stats=await page.evaluate(()=>({instrumentation:window.__lifecycleStats(),overlays:document.querySelectorAll('dialog.image-dialog,.palette-backdrop,.flip-ghost,.flip-veil').length,hosts:document.querySelectorAll('#journey').length,setups:Number(document.body.dataset.probeSetups||0),cleanups:Number(document.body.dataset.probeCleanups||0),url:location.href}));
 return {cycle,counters,heap,analysis,stats,snapshotFile};
}
try{
 for(const [label,base] of controls){
  const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'no-preference'});await ctx.addInitScript(instrumentation);
  const page=await ctx.newPage(),errors=[],warnings=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')warnings.push(m.text().slice(0,300))});
  const cdp=await ctx.newCDPSession(page);await cdp.send('HeapProfiler.enable');
  await page.goto(base+'/recovery-v6-probe',{waitUntil:'domcontentloaded'});await page.locator('#probe-toggle').waitFor();await page.waitForTimeout(200);
  const samples=[await sample(page,cdp,label,0)],cycles=[];
  for(let i=1;i<=12;i++){
   await page.locator('#probe-toggle').click();await page.locator('.journey-node').first().waitFor({state:'attached'});
   if(i%3!==0)await page.locator('.journey-loader').waitFor({state:'detached',timeout:20000});
   await page.locator('#probe-snapshot').click();const snapshot=await page.evaluate(()=>JSON.parse(document.body.dataset.probeSnapshot));
   assert.equal(snapshot.graph.nodeCount,17);assert(Number.isFinite(snapshot.camera.scale));assert(['light','dark'].includes(snapshot.theme));
   if(i%2===0)await page.locator('#probe-exercise').click();
   if(i%3===1)await page.waitForTimeout(250);
   await page.locator('#probe-toggle').evaluate(el=>el.click());await page.locator('#journey').waitFor({state:'detached'});await page.waitForTimeout(120);
   const state=await page.evaluate(()=>({overlays:document.querySelectorAll('dialog.image-dialog,.palette-backdrop,.flip-ghost,.flip-veil').length,themeSwitching:document.documentElement.dataset.themeSwitching??null,stats:window.__lifecycleStats()}));
   cycles.push({cycle:i,snapshot,...state});
   if(i===6||i===12){await page.waitForTimeout(750);samples.push(await sample(page,cdp,label,i));}
  }
  const row={label,cycles,samples,errors,warnings,heapDelta:samples.at(-1).heap.usedSize-samples[0].heap.usedSize,domDelta:samples.at(-1).counters.nodes-samples[0].counters.nodes,listenerDelta:samples.at(-1).counters.jsEventListeners-samples[0].counters.jsEventListeners};
  results.push(row);console.log('V6_MEMORY',JSON.stringify({label,cycles:cycles.length,errors,warnings:warnings.slice(0,6),heapDelta:row.heapDelta,domDelta:row.domDelta,listenerDelta:row.listenerDelta,samples:samples.map(s=>({cycle:s.cycle,heap:s.heap,counters:s.counters,markerOwners:s.analysis.markerOwners,strongReachable:s.analysis.strongReachableOwners,stats:s.stats}))}));
  await cdp.detach();await ctx.close();
 }
}finally{await browser.close();await writeFile(dir+'/memory-retention-matrix.json',JSON.stringify({protocol:'same-document 12 mount/unmount cycles each, matched workload, 3 forced-GC snapshots each; WeakRefs only, no element handles retained',results},null,2)+'\n')}
const candidate=results.find(x=>x.label==='candidate');assert(candidate);assert.deepEqual(candidate.errors,[]);assert(candidate.cycles.every(c=>c.overlays===0),'portal cleanup regression');assert(candidate.samples.every(s=>s.stats.hosts===0&&s.stats.overlays===0),'sample retains attached UI');
