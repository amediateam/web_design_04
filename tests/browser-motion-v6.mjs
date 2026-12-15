import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const dir='recovery/v6/post-fix',raw=dir+'/captures';
await mkdir(raw,{recursive:true});
const data=JSON.parse(await readFile('src/data/journey.json','utf8'));
const versions=[['original','https://ui-journey.bymona.dev'],['frozen-v3','http://127.0.0.1:3001'],['react-v6','http://127.0.0.1:3000']];
const views=[{width:1440,height:900},{width:390,height:844}];
const browser=await chromium.launch({channel:'chrome',headless:true});
const out=[],domRows=[],pixelRows=[];
const sha=s=>createHash('sha256').update(s).digest('hex');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function init(){
 const animations=[],frames=[],events=[];let collecting=false,t0=0,raf=0;
 const animate=Element.prototype.animate;
 Element.prototype.animate=function(keyframes,options){
  if(collecting)animations.push({t:performance.now()-t0,target:this.localName+'.'+(typeof this.className==='string'?this.className:this.getAttribute('class')||''),options:typeof options==='number'?{duration:options}:options,keyframes});
  return animate.call(this,keyframes,options);
 };
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel','wheel','popstate'])window.addEventListener(type,e=>{if(collecting&&events.length<3000)events.push({t:performance.now()-t0,type,x:e.clientX??null,y:e.clientY??null,pointerType:e.pointerType??null,pointerId:e.pointerId??null,dx:e.deltaX??null,dy:e.deltaY??null,ctrl:e.ctrlKey??null,trusted:e.isTrusted})},{capture:true,passive:true});
 function state(){
  const canvas=document.querySelector('.journey-canvas'),viewport=document.querySelector('.journey-viewport'),r=viewport?.getBoundingClientRect(),m=canvas?new DOMMatrixReadOnly(getComputedStyle(canvas).transform):new DOMMatrixReadOnly();
  const frame=document.querySelector('.dialog-image'),fr=frame?.getBoundingClientRect();
  return {x:m.e,y:m.f,scale:m.a,viewport:r?{x:r.x,y:r.y,width:r.width,height:r.height}:null,canvas:canvas?{width:canvas.offsetWidth,height:canvas.offsetHeight}:null,zoom:document.querySelector('.zoom-value')?.textContent,nodes:document.querySelectorAll('.journey-node').length,edges:document.querySelectorAll('.connection').length,branches:document.querySelectorAll('.branch-region').length,detail:new URL(location.href).searchParams.get('detail'),dialog:!!document.querySelector('dialog[open]'),theme:document.documentElement.dataset.theme,minimap:!!document.querySelector('.canvas-minimap:not(.is-hidden)'),ghosts:document.querySelectorAll('.flip-ghost').length,detailRect:fr?[fr.x,fr.y,fr.width,fr.height]:null,detailTransform:frame?getComputedStyle(frame).transform:null,activeOutline:document.querySelector('.outline-item[aria-current]')?.textContent??null,viewTransition:document.documentElement.dataset.themeSwitching??null};
 }
 window.__v5={state,start(){cancelAnimationFrame(raf);animations.length=frames.length=events.length=0;t0=performance.now();collecting=true;const tick=now=>{if(!collecting)return;frames.push({t:now-t0,...state()});raf=requestAnimationFrame(tick)};frames.push({t:0,...state()});raf=requestAnimationFrame(tick)},stop(){collecting=false;cancelAnimationFrame(raf);return {frames:[...frames],animations:[...animations],events:[...events],final:state()}}};
}
async function ready(page){
 await page.locator('.journey-canvas .journey-node').first().waitFor({state:'attached'});
 await page.locator('.journey-loader').waitFor({state:'detached',timeout:20000});
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.race([Promise.all([...document.images].filter(i=>i.getAttribute('src')).map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,2000))]);});
 await page.waitForTimeout(250);
}
async function go(page,base,path='/'){await page.goto(base+path,{waitUntil:'domcontentloaded'});await ready(page);}
const read=page=>page.evaluate(()=>window.__v5.state());
const begin=page=>page.evaluate(()=>window.__v5.start());
const end=page=>page.evaluate(()=>window.__v5.stop());
function metrics(trace){
 const f=trace.frames,intervals=[],speed=[];let lastChange=0;
 for(let i=1;i<f.length;i++){const dt=f[i].t-f[i-1].t;if(dt>0){intervals.push(dt);speed.push(Math.hypot(f[i].x-f[i-1].x,f[i].y-f[i-1].y)/dt)}if(Math.abs(f[i].scale-f[i-1].scale)>1e-6||Math.hypot(f[i].x-f[i-1].x,f[i].y-f[i-1].y)>.01)lastChange=f[i].t}
 const sorted=intervals.sort((a,b)=>a-b);return {frames:f.length,intervalMedian:sorted[Math.floor(sorted.length/2)]??null,intervalP95:sorted[Math.min(sorted.length-1,Math.floor(sorted.length*.95))]??null,peakCameraVelocity:Math.max(0,...speed),lastObservedCameraChangeMs:lastChange,animationCalls:trace.animations.length,uniqueCameraStates:new Set(f.map(x=>[x.x,x.y,x.scale].join(','))).size};
}
function fitExpected(s){const w=s.viewport.width,h=s.viewport.height,g=s.canvas;const scale=Math.max(.05,Math.min(1,(w-24)/g.width,(h-24)/g.height));return {scale,x:Math.round((w-g.width*scale)/2),y:Math.round(Math.max(12,(h-g.height*scale)/2))}}
function near(a,b,t){return Math.abs(a-b)<=t}
const fitCheck=s=>{const e=fitExpected(s);return near(s.scale,e.scale,1e-5)&&near(s.x,e.x,1)&&near(s.y,e.y,1)};
async function measure(page,version,viewport,name,action,validate,duration=1000){
 await begin(page);let error=null,extra=null;
 try{extra=await action();await page.waitForTimeout(duration);}catch(e){error=String(e).slice(0,600)}
 const trace=await end(page);let check=false;
 try{check=!error&&validate(trace,extra)}catch(e){error=String(e).slice(0,600)}
 const key=version+'-'+viewport.width+'-'+name;
 await writeFile(raw+'/'+key+'.json',JSON.stringify({version,viewport,name,trace,extra,error},null,2)+'\n');
 const row={version,viewport,name,status:check?'PASS':'HOLD',error,extra,initial:trace.frames[0],final:trace.final,metrics:metrics(trace),animations:trace.animations.map(a=>({target:a.target,options:a.options})),eventCounts:Object.fromEntries([...new Set(trace.events.map(e=>e.type))].map(t=>[t,trace.events.filter(e=>e.type===t).length])),trace:raw+'/'+key+'.json'};
 out.push(row);console.log('V6_MOTION',JSON.stringify({version,width:viewport.width,name,status:row.status,metrics:row.metrics,error}));return row;
}
async function normal(version,base,viewport){
 const mobile=viewport.width<500,ctx=await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:'no-preference',isMobile:mobile,hasTouch:mobile});
 await ctx.addInitScript(init);
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
 await go(page,base);
 await measure(page,version,viewport,'fit',()=>page.getByRole('button',{name:'Fit to screen',exact:true}).click(),t=>fitCheck(t.final),850);
 await measure(page,version,viewport,'zoom-spring',()=>page.getByRole('button',{name:'Zoom in',exact:true}).click(),t=>t.final.scale>t.frames[0].scale&&metrics(t).uniqueCameraStates>3,1000);
 await measure(page,version,viewport,'wheel-pan',async()=>{const s=await read(page),x=s.viewport.x+s.viewport.width*.45,y=s.viewport.y+s.viewport.height*.55;await page.mouse.move(x,y);await page.mouse.wheel(85,37);},t=>Math.hypot(t.final.x-t.frames[0].x,t.final.y-t.frames[0].y)>5,700);
 await measure(page,version,viewport,'wheel-zoom-anchor',async()=>{const s=await read(page),x=s.viewport.x+s.viewport.width*.45,y=s.viewport.y+s.viewport.height*.55;await page.mouse.move(x,y);await page.keyboard.down('Control');await page.mouse.wheel(0,-120);await page.keyboard.up('Control');return {x:x-s.viewport.x,y:y-s.viewport.y};},(t,a)=>{const b=t.frames[0],e=t.final;return e.scale>b.scale&&Math.hypot((a.x-b.x)/b.scale-(a.x-e.x)/e.scale,(a.y-b.y)/b.scale-(a.y-e.y)/e.scale)*e.scale<=3},1000);
 // Native mouse input, middle button bypasses card controls.
 await measure(page,version,viewport,'mouse-drag-inertia',async()=>{const s=await read(page),x=s.viewport.x+s.viewport.width*.6,y=s.viewport.y+s.viewport.height*.65;await page.mouse.move(x,y);await page.mouse.down({button:'middle'});for(let i=1;i<=7;i++){await page.mouse.move(x-i*12,y-i*3);await page.waitForTimeout(10)}await page.mouse.up({button:'middle'});return {dx:-84,dy:-21}},t=>metrics(t).uniqueCameraStates>4&&Math.hypot(t.final.x-t.frames[0].x,t.final.y-t.frames[0].y)>20,1700);
 await measure(page,version,viewport,'minimap',async()=>{const map=page.locator('.canvas-minimap:not(.is-hidden)');const box=await map.boundingBox();if(!box)throw Error('minimap hidden');await page.mouse.click(box.x+box.width*.8,box.y+box.height*.5);},t=>t.final.minimap&&Math.hypot(t.final.x-t.frames[0].x,t.final.y-t.frames[0].y)>5,500);
 if(mobile){
  await page.getByRole('button',{name:'Fit to screen',exact:true}).click();await page.waitForTimeout(750);
  await measure(page,version,viewport,'touch-pinch-cdp',async()=>{const s=await read(page),x=s.viewport.x+s.viewport.width*.5,y=s.viewport.y+s.viewport.height*.5,cdp=await ctx.newCDPSession(page);const touch=(type,d)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:d===null?[]:[{x:x-d,y,id:1},{x:x+d,y,id:2}]});await touch('touchStart',35);for(let d=40;d<=70;d+=5){await touch('touchMove',d);await page.waitForTimeout(16)}await touch('touchEnd',null);await cdp.detach();return {expectedRatio:2}},(t,a)=>near(t.final.scale/t.frames[0].scale,a.expectedRatio,.12)&&t.events.some(e=>e.pointerType==='touch'&&e.trusted),900);
 }
 await go(page,base,'/?node=welcome');
 await measure(page,version,viewport,'flip-open',()=>page.locator('#node-welcome .screen-button').click(),t=>t.final.dialog&&t.final.detail==='welcome'&&t.animations.some(a=>a.target.includes('dialog-image')),600);
 await measure(page,version,viewport,'detail-wheel',async()=>{const box=await page.locator('.detail-outline').boundingBox();if(box&&box.width>0&&box.height>0){await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.wheel(0,90);return {method:'wheel'}}await page.keyboard.press('ArrowRight');return {method:'keyboard-mobile-fallback'}},t=>t.final.dialog&&t.final.detail!==t.frames[0].detail,750);
 await measure(page,version,viewport,'flip-close-history',()=>page.keyboard.press('Escape'),t=>!t.final.dialog&&!t.final.detail&&t.final.ghosts===0&&t.animations.some(a=>a.target.includes('flip-ghost')),800);
 await go(page,base,'/?node=welcome');
 await measure(page,version,viewport,'branch-expand',()=>page.locator('#node-welcome .branch-trigger').click(),t=>t.final.nodes===21&&t.final.edges===25&&t.final.branches===1&&t.animations.some(a=>a.target.includes('branch-region')),850);
 await measure(page,version,viewport,'branch-collapse',()=>page.locator('.branch-collapse').first().click(),t=>t.final.nodes===17&&t.final.edges===21&&t.final.branches===0,850);
 await go(page,base);
 await measure(page,version,viewport,'theme-transition',()=>page.locator('.theme-option[aria-label="Dark"]').click(),t=>t.final.theme==='dark'&&!t.final.viewTransition,850);
 await go(page,base,'/?node=welcome');
 await page.locator('#node-welcome .screen-button').click();await page.waitForTimeout(400);
 await measure(page,version,viewport,'history-back',async()=>{await page.goBack({waitUntil:'domcontentloaded'});},t=>!t.final.dialog&&t.final.detail===null,650);
 }catch(e){out.push({version,viewport,name:'suite',status:'HOLD',error:String(e).slice(0,1000)})}
 out.push({version,viewport,name:'pageerrors',status:errors.length?'HOLD':'PASS',errors});
 await ctx.close();
}
async function domCapture(page,base,kind){
 await go(page,base,kind==='detail'?'/?detail=welcome':kind==='branch'?'/?node=google-inflight':'/');
 if(kind==='palette'){await page.keyboard.press('Control+k');await page.locator('.palette-input').fill('Welcome');await page.locator('.palette-item').first().waitFor()}
 if(kind==='dark'){await page.locator('.theme-option[aria-label="Dark"]').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark');await ready(page);await page.mouse.move(0,0)}
 await page.waitForTimeout(300);
 const dom=await page.evaluate(()=>{
  function canon(el){
   if(!el||el.tagName==='IMG')return null;
   const attrs=[...el.attributes].filter(a=>!['style','width','height','data-loading','data-layer','data-trace','data-theme-switching','data-failed'].includes(a.name)).map(a=>[a.name,a.name==='class'?a.value.split(/\s+/).filter(x=>!['has-trace','is-panning','is-space-pan','is-hidden','is-swapping'].includes(x)).sort().join(' '):a.value]).sort((a,b)=>a[0].localeCompare(b[0]));
   return [el.localName,attrs,[...el.childNodes].filter(n=>n.nodeType===1||n.nodeType===3).map(n=>n.nodeType===3?n.textContent.trim():canon(n)).filter(Boolean)];
  }
  return ['#journey','dialog.image-dialog','.palette-backdrop'].map(s=>canon(document.querySelector(s)));
 });
 return {dom,png:await page.screenshot({animations:'disabled',caret:'hide',scale:'css'})};
}
function diffTree(a,b,path='root',rows=[]){
 if(JSON.stringify(a)===JSON.stringify(b))return rows;
 if(typeof a==='string'||typeof b==='string'||a===null||b===null||!Array.isArray(a)||!Array.isArray(b)){rows.push({path,kind:'text-or-node',original:a,compared:b});return rows}
 if(a[0]!==b[0]){rows.push({path,kind:'tag',original:a[0],compared:b[0]});return rows}
 const here=path+'/'+a[0];const aa=Object.fromEntries(a[1]),bb=Object.fromEntries(b[1]);
 for(const k of new Set([...Object.keys(aa),...Object.keys(bb)]))if(aa[k]!==bb[k])rows.push({path:here,kind:'attribute',attribute:k,original:aa[k]??null,compared:bb[k]??null});
 // Adjacent text nodes may be split by framework. Keep raw mismatch evidence and classify merged equivalence.
 const merge=xs=>xs.reduce((r,x)=>{if(typeof x==='string'&&typeof r.at(-1)==='string')r[r.length-1]+=' '+x;else r.push(x);return r},[]);
 const ac=a[2],bc=b[2],am=merge(ac),bm=merge(bc);
 if(ac.length!==bc.length&&JSON.stringify(am)===JSON.stringify(bm)){rows.push({path:here,kind:'text-node-partition',original:ac,compared:bc});return rows}
 if(am.length!==bm.length){rows.push({path:here,kind:'child-count',original:am.length,compared:bm.length});}
 for(let i=0;i<Math.min(am.length,bm.length);i++)diffTree(am[i],bm[i],here+'['+i+']',rows);
 return rows;
}
const diffPage=await browser.newPage();
async function pixel(a,b){return diffPage.evaluate(async({a,b})=>{
 const load=async s=>{const im=new Image();im.src='data:image/png;base64,'+s;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const ctx=c.getContext('2d');ctx.drawImage(im,0,0);return {w:c.width,h:c.height,data:ctx.getImageData(0,0,c.width,c.height).data}};
 const A=await load(a),B=await load(b);let n=0,over8=0,max=0,points=[];if(A.w!==B.w||A.h!==B.h)throw Error('size');
 for(let i=0;i<A.data.length;i+=4){const d=Math.max(...[0,1,2].map(j=>Math.abs(A.data[i+j]-B.data[i+j])));if(d){n++;max=Math.max(max,d);if(d>8)over8++;if(points.length<100)points.push({x:(i/4)%A.w,y:Math.floor(i/4/A.w),original:[...A.data.slice(i,i+3)],compared:[...B.data.slice(i,i+3)],maxDelta:d})}}
 return {width:A.w,height:A.h,exactDifferent:n,over8,maxDelta:max,points};
},{a:a.toString('base64'),b:b.toString('base64')})}
async function staticAudit(){
 for(const viewport of views)for(const [kind,repeat] of [['home',0],['detail',0],['branch',0],['palette',0],['dark',0],...(viewport.width===390?[['branch',1],['branch',2]]:[])]){
  const pair={};
  for(const [version,base] of versions){const ctx=await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:'reduce',isMobile:viewport.width<500,hasTouch:viewport.width<500});await ctx.addInitScript(init);const page=await ctx.newPage();pair[version]=await domCapture(page,base,kind);await ctx.close();}
  for(const version of ['frozen-v3','react-v6']){
   const a=pair.original,b=pair[version],key=viewport.width+'-'+kind+'-'+repeat+'-'+version;
   const differences=[];for(let i=0;i<a.dom.length;i++)diffTree(a.dom[i],b.dom[i],'root['+i+']',differences);
   const row={version,viewport,kind,repeat,equal:JSON.stringify(a.dom)===JSON.stringify(b.dom),originalSHA:sha(JSON.stringify(a.dom)),comparedSHA:sha(JSON.stringify(b.dom)),differences};
   domRows.push(row);
   const p=await pixel(a.png,b.png);pixelRows.push({version,viewport,kind,repeat,...p});
   if(kind==='branch'&&viewport.width===390){await writeFile(raw+'/'+key+'-original.png',a.png);await writeFile(raw+'/'+key+'-compared.png',b.png)}
  }
 }
}
try{
 for(const viewport of views)for(const [version,base] of versions)await normal(version,base,viewport);
 await staticAudit();
}finally{
 await browser.close();
 await writeFile(dir+'/runtime-parity-evidence.json',JSON.stringify({versions,views,normalMotion:true,rows:out},null,2)+'\n');
 await writeFile(dir+'/dom-difference-registry.json',JSON.stringify({method:'V4 canonical tree with recursive attribute and text/child comparison; adjacent text partition recorded; no hidden normalization of mismatch',rows:domRows},null,2)+'\n');
 await writeFile(dir+'/mobile-pixel-investigation.json',JSON.stringify({method:'three mobile branch observations, actual pixel coordinates and RGB deltas, live original versus frozen V3 and React',rows:pixelRows},null,2)+'\n');
 console.log('V6_SUMMARY',JSON.stringify({motionRows:out.length,pass:out.filter(r=>r.status==='PASS').length,hold:out.filter(r=>r.status==='HOLD').length,domRows:domRows.length,domEqual:domRows.filter(r=>r.equal).length,pixelRows:pixelRows.length,exactPixelPairs:pixelRows.filter(r=>r.exactDifferent===0).length}));
}
// A suite crash or pageerror is a blocking infrastructure/runtime failure. Scenario holds are reported separately.
assert(!out.some(r=>r.name==='suite'||r.name==='pageerrors'&&r.status!=='PASS'),'suite error or pageerror; inspect reports');
assert.equal(domRows.length,24,'incomplete DOM matrix');
