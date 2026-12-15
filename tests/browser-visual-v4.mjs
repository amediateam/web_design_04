import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const stage=process.env.RECOVERY_STAGE||'full',dir='recovery/v4/visual';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,channel:'chrome'});
const profiles=[],cases=['home','detail','branch','palette','dark'];
const urls=[['original','https://ui-journey.bymona.dev'],['next','http://127.0.0.1:3000']];
const hash=x=>createHash('sha256').update(x).digest('hex');
async function ready(page){
 await page.locator('.journey-canvas .journey-node').first().waitFor({state:'attached'});
 await page.locator('.journey-loader').waitFor({state:'detached',timeout:20000});
 await page.evaluate(async()=>{
  await document.fonts.ready;
  await Promise.race([Promise.all([...document.images].filter(im=>im.getBoundingClientRect().width>0&&im.getBoundingClientRect().height>0&&im.src).map(im=>im.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,2000))]);
 });
 await page.waitForTimeout(300);
}
async function capture(page,base,kind){
 await page.goto(base+(kind==='detail'?'/?detail=welcome':kind==='branch'?'/?node=google-inflight':'/'),{waitUntil:'domcontentloaded'});
 await ready(page);
 if(kind==='palette'){await page.keyboard.press('Control+k');await page.locator('.palette-backdrop').waitFor({state:'visible'});await page.locator('.palette-input').fill('Welcome');await page.locator('.palette-item').first().waitFor();}
 if(kind==='dark'){await page.locator('.theme-option[aria-label="Dark"]').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark');await ready(page);await page.mouse.move(0,0);}
 await page.waitForTimeout(200);
 const dom=await page.evaluate(()=>{
  const roots=[document.querySelector('#journey'),document.querySelector('dialog.image-dialog'),document.querySelector('.palette-backdrop')];
  function canonical(el){
   if(!el)return null;
   // Images and volatile paint styles are tracked separately; structure includes all other tags and stable attributes.
   if(el.tagName==='IMG')return null;
   const attrs=[...el.attributes].filter(a=>!['style','width','height','data-loading','data-layer','data-trace','data-theme-switching','data-failed'].includes(a.name)).map(a=>[a.name,a.name==='class'?a.value.split(/\s+/).filter(x=>!['has-trace','is-panning','is-space-pan','is-hidden','is-swapping'].includes(x)).sort().join(' '):a.value]).sort((a,b)=>a[0].localeCompare(b[0]));
   return [el.localName,attrs,[...el.childNodes].filter(n=>n.nodeType===1||n.nodeType===3).map(n=>n.nodeType===3?n.textContent.trim():canonical(n)).filter(Boolean)];
  }
  const bbox=el=>{const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(n=>Math.round(n*100)/100)};
  const geometry=[...document.querySelectorAll('.journey-header,.journey-viewport,.journey-canvas,.journey-node,.branch-region,.canvas-controls,.detail-stage,.dialog-image,.palette-card')].map(e=>({key:e.id||e.dataset.branch||e.className,bounds:bbox(e)}));
  const assets=[...document.querySelectorAll('.screen-button img.is-active,.dialog-image img')].filter(x=>x.getAttribute('src')).map(e=>({src:e.getAttribute('src'),naturalWidth:e.naturalWidth,naturalHeight:e.naturalHeight}));
  return {tree:roots.map(canonical),geometry,assets,theme:document.documentElement.dataset.theme};
 });
 const png=await page.screenshot({animations:'disabled',caret:'hide',scale:'css'});
 return {dom,png};
}
const diffPage=await browser.newPage();
async function pixel(a,b){
 return diffPage.evaluate(async({a,b})=>{
  const load=async s=>{const im=new Image();im.src='data:image/png;base64,'+s;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);return {w:c.width,h:c.height,rgba:ctx.getImageData(0,0,c.width,c.height).data}};
  const A=await load(a),B=await load(b);if(A.w!==B.w||A.h!==B.h)throw Error('image size mismatch');
  let exact=0,tolerant=0,total=0;
  for(let i=0;i<A.rgba.length;i+=4){let max=0;for(let j=0;j<3;j++){const d=Math.abs(A.rgba[i+j]-B.rgba[i+j]);max=Math.max(max,d);total+=d;}if(max>0)exact++;if(max>8)tolerant++;}
  const n=A.w*A.h;return {width:A.w,height:A.h,pixels:n,exactDifferent:exact,threshold8Different:tolerant,exactPercent:exact*100/n,threshold8Percent:tolerant*100/n,meanAbsRGB:total/(n*3)};
 },{a:a.toString('base64'),b:b.toString('base64')});
}
try{
 for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
  for(const kind of cases){
   const pair={};
   for(const [label,base] of urls){
    const context=await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:'reduce',isMobile:viewport.width<500,hasTouch:viewport.width<500});
    const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    const result=await capture(page,base,kind);
    assert.deepEqual(errors,[],label+' '+kind);
    const name=stage+'-'+viewport.width+'-'+kind+'-'+label;
    await writeFile(dir+'/'+name+'.png',result.png);
    await writeFile(dir+'/'+name+'.json',JSON.stringify(result.dom,null,2)+'\n');
    pair[label]=result;await context.close();
   }
   const originalDiff=await pixel(pair.original.png,pair.next.png);
   const domEqual=JSON.stringify(pair.original.dom.tree)===JSON.stringify(pair.next.dom.tree);
   const geometryEqual=JSON.stringify(pair.original.dom.geometry)===JSON.stringify(pair.next.dom.geometry);
   const row={stage,viewport,kind,originalDiff,domEqual,geometryEqual,originalDOMSHA:hash(JSON.stringify(pair.original.dom.tree)),nextDOMSHA:hash(JSON.stringify(pair.next.dom.tree)),baselineDiff:null,baselineDOMEqual:null,baselineGeometryEqual:null,gate:'BASELINE'};
   if(stage!=='baseline'){
    const prefix=dir+'/baseline-'+viewport.width+'-'+kind+'-next';
    const before=await readFile(prefix+'.png');
    const beforeDom=JSON.parse(await readFile(prefix+'.json','utf8'));
    row.baselineDiff=await pixel(before,pair.next.png);
    row.baselineDOMEqual=JSON.stringify(beforeDom.tree)===JSON.stringify(pair.next.dom.tree);
    row.baselineGeometryEqual=JSON.stringify(beforeDom.geometry)===JSON.stringify(pair.next.dom.geometry);
    // Tolerant pixel non-regression is a measured gate, not an assertion of exact pixel parity.
    row.gate=row.baselineDiff.threshold8Percent<=1?'PASS':'HOLD';
   }
   profiles.push(row);console.log('V4_VISUAL',JSON.stringify(row));
  }
 }
 await writeFile('recovery/v4/visual-parity-'+stage+'.json',JSON.stringify({stage,threshold:'RGB max channel difference > 8, baseline non-regression <= 1% of viewport pixels',profiles},null,2)+'\n');
 if(stage!=='baseline')assert(profiles.every(r=>r.gate==='PASS'),'visual regression exceeds 1% baseline threshold');
}finally{await browser.close();}
