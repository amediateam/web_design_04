import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const dir='recovery/v6/post-fix',versions=[['original','https://ui-journey.bymona.dev'],['frozen-v3','http://127.0.0.1:3001'],['react-v6','http://127.0.0.1:3000']];
const browser=await chromium.launch({channel:'chrome',headless:true});
const records=[];
function instrument(){
 const events=[],radius=[],mutations=[];
 const read=()=>{const f=document.querySelector('.dialog-image'),im=f?.querySelector('img'),d=document.querySelector('dialog.image-dialog');return f?{t:performance.now(),width:f.offsetWidth,rectWidth:f.getBoundingClientRect().width,scale:d.style.getPropertyValue('--detail-scale'),radius:getComputedStyle(f).borderTopLeftRadius,cached:f.getAttribute('data-last-radius'),src:im?.getAttribute('src'),complete:im?.complete,naturalWidth:im?.naturalWidth,open:d.open}:null};
 const native=Element.prototype.setAttribute;
 Element.prototype.setAttribute=function(n,v){if(n==='data-last-radius'&&this.matches('.dialog-image'))radius.push({before:read(),assigned:String(v)});return native.call(this,n,v)};
 const obs=new MutationObserver(rs=>{if(rs.some(r=>r.target instanceof Element&&(r.target.matches('.dialog-image,.dialog-image img,dialog.image-dialog')))){const s=read();if(s&&mutations.length<100)mutations.push(s)}});
 obs.observe(document,{subtree:true,attributes:true,attributeFilter:['style','data-last-radius','src','open']});
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel'])document.addEventListener(type,e=>{if(events.length<1000)events.push({type,id:e.pointerId,x:e.clientX,y:e.clientY,target:e.target?.localName,className:String(e.target?.className),trusted:e.isTrusted})},{capture:true,passive:true});
 window.__focusProbe={events,radius,mutations,read};
}
async function ready(page){await page.locator('.journey-canvas .journey-node').first().waitFor({state:'attached'});await page.locator('.journey-loader').waitFor({state:'detached',timeout:20000});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(300)}
const state=page=>page.evaluate(()=>{const v=document.querySelector('.journey-viewport'),r=v.getBoundingClientRect(),m=new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.journey-canvas')).transform),map=document.querySelector('.canvas-minimap');return {x:m.e,y:m.f,scale:m.a,viewport:{x:r.x,y:r.y,w:r.width,h:r.height},minimapDisplay:getComputedStyle(map).display,hidden:document.querySelector('.palette-backdrop').getAttribute('hidden')}});
try{
 for(const [version,base] of versions){
  for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
   const mobile=viewport.width===390;
   for(const delay of [0,400]){
    const ctx=await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:'reduce',isMobile:mobile,hasTouch:mobile});
    await ctx.addInitScript(instrument);const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    if(delay)await page.route('**/assets/ios-welcome-light.webp*',async route=>{await new Promise(r=>setTimeout(r,delay));await route.continue()});
    await page.goto(base+'/?detail=welcome',{waitUntil:'domcontentloaded'});await ready(page);
    await page.locator('dialog[open]').waitFor();
    await page.locator('.dialog-image img').evaluate(im=>im.decode().catch(()=>{}));await page.waitForTimeout(300);
    const evidence=await page.evaluate(()=>({assignments:window.__focusProbe.radius,mutations:window.__focusProbe.mutations,final:window.__focusProbe.read(),hidden:document.querySelector('.palette-backdrop').getAttribute('hidden')}));
    records.push({version,viewport,scenario:'detail-radius',delay,...evidence,errors});
    console.log('V6_FOCUS',JSON.stringify({version,width:viewport.width,delay,scenario:'radius',assignments:evidence.assignments,final:evidence.final,hidden:evidence.hidden,errors}));
    assert.deepEqual(errors,[]);
    if(version==='react-v6'){assert.equal(evidence.hidden,'true');assert.equal(evidence.final.cached,evidence.final.radius,'stale radius after decoded geometry');}
    await ctx.close();
   }
   if(mobile){
    const ctx=await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:'no-preference',isMobile:true,hasTouch:true});
    await ctx.addInitScript(instrument);const page=await ctx.newPage();await page.goto(base+'/',{waitUntil:'domcontentloaded'});await ready(page);
    await page.getByRole('button',{name:'Fit to screen',exact:true}).click();await page.waitForTimeout(850);
    const initial=await state(page);
    const coords=await page.evaluate(()=>{const v=document.querySelector('.journey-viewport'),r=v.getBoundingClientRect();for(const ratio of [.8,.9,.2,.3,.65]){const y=Math.round(r.top+r.height*ratio),x=Math.round(r.left+r.width/2);const a=document.elementFromPoint(x-35,y),b=document.elementFromPoint(x+35,y);if([a,b].every(e=>e?.matches('.journey-viewport,.journey-canvas,.connections')))return {x,y,targets:[a.className,b.className].map(String)};}return null});
    let error=null;const snapshots=[];
    if(coords){
     const cdp=await ctx.newCDPSession(page),{x,y}=coords;
     const point=(id,xx)=>({x:xx,y,id});
     try{
      // Two sequential touch starts keep first-pointer capture and second contact ordering explicit.
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(1,x-35)]});
      await page.waitForTimeout(30);
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(1,x-35),point(2,x+35)]});
      await page.waitForTimeout(30);
      for(let d=40;d<=70;d+=5){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point(1,x-d),point(2,x+d)]});await page.waitForTimeout(30);snapshots.push(await state(page))}
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(300);
     }catch(e){error=String(e)}finally{await cdp.detach()}
    }else error='no two empty targets';
    const final=await state(page),events=await page.evaluate(()=>window.__focusProbe.events),ratio=final.scale/initial.scale;
    records.push({version,viewport,scenario:'pinch-empty-canvas',coords,initial,final,ratio,snapshots,events,error,status:!error&&Math.abs(ratio-2)<=.12?'PASS':'HOLD',minimapStatus:initial.minimapDisplay==='none'?'EXPECTED_CSS_HIDDEN':'HOLD'});
    console.log('V6_FOCUS',JSON.stringify({version,width:390,scenario:'pinch-empty-canvas',coords,ratio,error,initial,final,events:events.filter(e=>e.type==='pointerdown')}));
    await ctx.close();
   }
  }
 }
}finally{await browser.close();await mkdir(dir,{recursive:true});await writeFile(dir+'/focused-diagnostics.json',JSON.stringify({records},null,2)+'\n')}
assert.equal(records.length,15);
