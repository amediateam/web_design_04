import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile,readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const dir='recovery/v7',raw=dir+'/screenshots';await mkdir(raw,{recursive:true});
const data=JSON.parse(await readFile('src/data/journey.json','utf8'));
const css=await readFile('public/journey.css','utf8');
const base=[['original','https://ui-journey.bymona.dev'],['next','http://127.0.0.1:3000']];
const browser=await chromium.launch({channel:'chrome',headless:true});
const visuals=[],responsive=[],access=[],assets=[],tokens=[],geometry=[],errors=[];
const sha=x=>createHash('sha256').update(x).digest('hex');
const screenIds=Object.keys(data.screens),allNodes=[...data.graph.nodes,...data.branches.flatMap(b=>b.nodes)],allEdges=[...data.graph.edges,...data.branches.flatMap(b=>b.edges)];
const profiles=[{width:320,height:568,dpr:1},{width:390,height:844,dpr:2},{width:600,height:800,dpr:1},{width:601,height:800,dpr:1},{width:768,height:1024,dpr:1},{width:769,height:1024,dpr:1},{width:1023,height:768,dpr:1},{width:1024,height:768,dpr:1},{width:1440,height:900,dpr:1},{width:1920,height:1080,dpr:2}];
const detailProfiles=[profiles[1],profiles[8]];
async function ready(page){
 await page.locator('.journey-node').first().waitFor({state:'attached'});
 await page.locator('.journey-loader').waitFor({state:'detached',timeout:20000});
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.race([Promise.all([...document.images].filter(i=>i.getAttribute('src')).map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,1800))]);});
 await page.waitForTimeout(150);
}
async function go(page,url){await page.goto(url,{waitUntil:'domcontentloaded'});await ready(page);}
async function context(profile,theme){const ctx=await browser.newContext({viewport:{width:profile.width,height:profile.height},deviceScaleFactor:profile.dpr,reducedMotion:'reduce',isMobile:profile.width<=600,hasTouch:profile.width<=600});await ctx.addInitScript(t=>localStorage.setItem('journey-theme',t),theme);return ctx}
const diffPage=await browser.newPage();
async function pixel(a,b){return diffPage.evaluate(async({a,b})=>{const load=async s=>{const i=new Image();i.src='data:image/png;base64,'+s;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);return {w:c.width,h:c.height,p:x.getImageData(0,0,c.width,c.height).data}};const A=await load(a),B=await load(b);if(A.w!==B.w||A.h!==B.h)return {sizeMatch:false,original:[A.w,A.h],candidate:[B.w,B.h]};let n=0,t=0,max=0,sum=0;for(let i=0;i<A.p.length;i+=4){let d=0;for(let j=0;j<3;j++){const x=Math.abs(A.p[i+j]-B.p[i+j]);sum+=x;d=Math.max(d,x)}if(d)n++;if(d>8)t++;max=Math.max(max,d)}return {sizeMatch:true,width:A.w,height:A.h,exactDifferent:n,over8:t,threshold8Percent:100*t/(A.w*A.h),maxDelta:max,meanAbsRGB:sum/(A.w*A.h*3)}},{a:a.toString('base64'),b:b.toString('base64')})}
async function inspect(page){return page.evaluate(()=>{
 const r=e=>{if(!e)return null;const x=e.getBoundingClientRect();return [x.x,x.y,x.width,x.height].map(v=>Math.round(v*100)/100)};
 const props=['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing','color','backgroundColor','padding','margin','gap','borderTopWidth','borderTopColor','borderRadius','boxShadow','cornerShape','display','visibility','overflow','transform','width','height','stroke','strokeWidth','fill','objectFit'];
 const pick=e=>{const s=getComputedStyle(e);return Object.fromEntries(props.map(k=>[k,s[k]??null]))};
 const selectors=['.journey-header','.journey-title h1','.journey-title span','.header-install','.header-install-cmd','.theme-switch','.theme-option','.journey-viewport','.journey-canvas','.canvas-controls','.zoom-controls','.fit-control','.canvas-minimap','.screen-button','.screen-title','.screen-state','.connection','.arrow-head','.edge-label','.branch-region','.image-dialog','.dialog-image','.detail-outline','.detail-bar','.palette-backdrop','.palette-card'];
 const style=Object.fromEntries(selectors.map(s=>{const e=document.querySelector(s);return [s,e?{rect:r(e),style:pick(e)}:null]}));
 const root=getComputedStyle(document.documentElement),vars={};for(const sh of document.styleSheets){try{for(const rule of sh.cssRules)if(rule.style)for(const p of rule.style)if(p.startsWith('--'))vars[p]=root.getPropertyValue(p).trim()}catch{}}
 const graph=[...document.querySelectorAll('.journey-node')].map(e=>({id:e.id,rect:r(e),style:[e.style.left,e.style.top,e.style.width],images:[...e.querySelectorAll('img')].map(i=>({src:i.getAttribute('src'),natural:[i.naturalWidth,i.naturalHeight],lqip:i.closest('.screen-button')?.style.getPropertyValue('--lqip')}))}));
 const edges=[...document.querySelectorAll('.connection,.arrow-head')].map(e=>({tag:e.localName,d:e.getAttribute('d'),points:e.getAttribute('points'),rect:r(e)}));
 const img=document.querySelector('.dialog-image img'),frame=document.querySelector('.dialog-image');
 return {theme:document.documentElement.dataset.theme,viewport:[innerWidth,innerHeight,devicePixelRatio],scroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],fontLoaded:document.fonts.check('400 13px "Mona Sans"'),vars,style,graph,edges,branches:[...document.querySelectorAll('.branch-region')].map(e=>({id:e.dataset.branch,rect:r(e)})),detail:img?{src:img.getAttribute('src'),natural:[img.naturalWidth,img.naturalHeight],frame:r(frame),radius:getComputedStyle(frame).borderTopLeftRadius,cached:frame.dataset.lastRadius,lqip:frame.style.getPropertyValue('--lqip'),open:!!document.querySelector('dialog[open]')}:null,canvas:[...document.querySelectorAll('canvas')].map(e=>({width:e.width,height:e.height,rect:r(e)})),support:{oklch:CSS.supports('color','oklch(0.5 0 0)'),smooth:CSS.supports('corner-shape','superellipse(1.5)')}};
 })}
async function pair(p,theme,kind,id=null){
 const captured={};const key=[p.width,p.height,p.dpr,theme,kind,id||'home'].join('-');
 for(const [label,origin] of base){
  const ctx=await context(p,theme);const page=await ctx.newPage();const errs=[];page.on('pageerror',e=>errs.push(e.message));
  try{
   await go(page,origin+(kind==='detail'?'/?detail='+encodeURIComponent(id):kind==='node'?'/?node='+encodeURIComponent(id):'/'));
   if(kind==='detail'){await page.locator('dialog[open]').waitFor();await page.locator('.dialog-image img').evaluate(i=>i.decode().catch(()=>{}));await page.waitForTimeout(180);}
   const state=await inspect(page),png=await page.screenshot({fullPage:true,animations:'disabled',caret:'hide',scale:'device'});captured[label]={state,png};
   await writeFile(raw+'/'+key+'-'+label+'.png',png);
   if(errs.length)errors.push({key,label,errors:errs});
  }finally{await ctx.close()}
 }
 const a=captured.original,b=captured.next,diff=await pixel(a.png,b.png);
 const row={key,profile:p,theme,kind,id,diff,originalSHA:sha(a.png),nextSHA:sha(b.png),themeMatch:a.state.theme===theme&&b.state.theme===theme,geometryEqual:JSON.stringify(a.state.graph.map(n=>[n.id,n.rect,n.style]))===JSON.stringify(b.state.graph.map(n=>[n.id,n.rect,n.style]))&&JSON.stringify(a.state.edges)===JSON.stringify(b.state.edges),computedStyleEqual:JSON.stringify(a.state.style)===JSON.stringify(b.state.style),detailGeometryEqual:JSON.stringify(a.state.detail)===JSON.stringify(b.state.detail),status:diff.sizeMatch&&diff.threshold8Percent<=1?'PASS_TOLERANT':'HOLD'};
 visuals.push(row);
 if(kind==='home'){responsive.push({key,profile:p,theme,original:a.state,next:b.state});tokens.push({key,original:a.state.vars,next:b.state.vars});}
 if(kind==='node'||kind==='detail')geometry.push({key,id,theme,profile:p,original:{graph:a.state.graph,edges:a.state.edges,branches:a.state.branches,detail:a.state.detail},next:{graph:b.state.graph,edges:b.state.edges,branches:b.state.branches,detail:b.state.detail}});
 console.log('V7_VISUAL',JSON.stringify({key,status:row.status,exact:diff.exactDifferent,over8:diff.over8,themeMatch:row.themeMatch,geometryEqual:row.geometryEqual}));
}
async function assetAudit(){
 const paths=[...screenIds.flatMap(id=>['light','dark'].map(theme=>({id,theme,...data.screens[id].variants[theme]}))),{id:'font',theme:null,src:'mona-sans.woff2?v=62e40f6e14e5'}];
 const ctx=await browser.newContext();
 for(const item of paths){const row={...item,versions:{}};for(const [label,origin] of base){try{const r=await ctx.request.get(origin+'/'+item.src,{timeout:15000});const buf=await r.body();row.versions[label]={status:r.status(),bytes:buf.length,sha256:sha(buf),contentType:r.headers()['content-type']}}catch(e){row.versions[label]={error:String(e)}}}row.match=row.versions.original.status===200&&row.versions.next.status===200&&row.versions.original.sha256===row.versions.next.sha256;assets.push(row)}
 await ctx.close();
}
async function accessibility(){
 for(const p of [profiles[1],profiles[8]])for(const theme of ['light','dark'])for(const [label,origin] of base){
  const ctx=await context(p,theme),page=await ctx.newPage();try{
   await go(page,origin+'/?node=welcome');const cdp=await ctx.newCDPSession(page);await cdp.send('Accessibility.enable');
   const tree=async()=>{const {nodes}=await cdp.send('Accessibility.getFullAXTree');return nodes.filter(n=>!n.ignored).map(n=>({role:n.role?.value,name:n.name?.value,properties:n.properties?.filter(x=>['focusable','focused','disabled','expanded','pressed','modal'].includes(x.name)).map(x=>[x.name,x.value?.value])}))};
   const homeAX=await tree(),tabs=[];for(let i=0;i<12;i++){await page.keyboard.press('Tab');tabs.push(await page.evaluate(()=>({tag:document.activeElement?.localName,role:document.activeElement?.getAttribute('role'),label:document.activeElement?.getAttribute('aria-label'),id:document.activeElement?.id,text:document.activeElement?.textContent?.trim().slice(0,80),outline:getComputedStyle(document.activeElement).outlineStyle})))}
   const focusBefore=await page.evaluate(()=>document.activeElement?.getAttribute('aria-label'));
   await page.keyboard.press('Control+k');await page.locator('.palette-input').waitFor({state:'visible'});const paletteAX=await tree();
   const paletteFocus=await page.evaluate(()=>document.activeElement?.matches('.palette-input'));
   await page.keyboard.press('Escape');const restored=await page.evaluate(()=>({hidden:document.querySelector('.palette-backdrop').hidden,focus:document.activeElement?.getAttribute('aria-label')}));
   await page.locator('#node-welcome .screen-button').focus();await page.keyboard.press('Enter');await page.locator('dialog[open]').waitFor();const detailAX=await tree();
   const dialogFocus=await page.evaluate(()=>document.querySelector('dialog').contains(document.activeElement));
   const trap=[];for(let i=0;i<8;i++){await page.keyboard.press('Tab');trap.push(await page.evaluate(()=>document.querySelector('dialog').contains(document.activeElement)||document.activeElement===document.body))}
   await page.keyboard.press('Escape');await page.locator('dialog[open]').waitFor({state:'detached'});await page.waitForTimeout(200);
   const after=await page.evaluate(()=>({dialogOpen:!!document.querySelector('dialog[open]'),focus:document.activeElement?.getAttribute('aria-label'),focusInWelcome:!!document.activeElement?.closest('#node-welcome')}));
   const unnamed=homeAX.filter(n=>['button','link','textbox'].includes(n.role)&&!n.name).length;
   access.push({label,profile:p,theme,homeAX,paletteAX,detailAX,tabs,focusBefore,paletteFocus,restored,dialogFocus,trap,after,unnamed,status:paletteFocus&&restored.hidden&&dialogFocus&&!after.dialogOpen?'PASS_SCOPED':'HOLD'});
   await cdp.detach();
  }catch(e){access.push({label,profile:p,theme,status:'HOLD',error:String(e)})}finally{await ctx.close()}
 }
}
try{
 await assetAudit();
 // Home matrix around all three known breakpoints, two themes, varying DPR.
 for(const p of profiles)for(const theme of ['light','dark'])await pair(p,theme,'home');
 // All 23 screen IDs, each in light and dark on desktop and mobile.
 for(const p of detailProfiles)for(const theme of ['light','dark'])for(const id of screenIds)await pair(p,theme,'detail',id);
 // Node routes for all 29 nodes; branch routes automatically expand associated branch.
 for(const id of allNodes.map(n=>n.id))await pair(profiles[8],'light','node',id);
 await accessibility();
}finally{
 await browser.close();
 const json=async(name,x)=>writeFile(dir+'/'+name+'.json',JSON.stringify(x,null,2)+'\n');
 const lines=css.split('\n');const declarations=lines.flatMap((line,i)=>[...line.matchAll(/(--[\w-]+)\s*:\s*([^;{}]+);/g)].map(m=>({line:i+1,name:m[1],value:m[2].trim(),source:line.trim()})));
 await json('design-token-registry',{cssSHA256:sha(css),bytes:Buffer.byteLength(css),lines:lines.length,declarations,media:lines.map((line,i)=>({line:i+1,source:line.trim()})).filter(x=>/@media|@supports|@font-face/.test(x.source)),computed:tokens});
 await json('responsive-matrix',{profiles,rows:responsive});
 await json('visual-parity-matrix',{method:'fullPage device-scale PNG, per RGB channel max delta >8 tolerance; isolated contexts, original vs candidate, reduced motion',rows:visuals,errors});
 await json('geometry-registry',{screens:screenIds,nodes:allNodes,edges:allEdges,branches:data.branches.map(b=>({id:b.id,from:b.from})),rows:geometry});
 await json('accessibility-registry',{method:'CDP AX tree and targeted keyboard checks; not exhaustive WCAG/axe or real-device screen-reader audit',rows:access});
 await json('resource-registry',{rows:assets});
 console.log('V7_SUMMARY',JSON.stringify({pairs:visuals.length,exact:visuals.filter(x=>x.diff.exactDifferent===0).length,tolerant:visuals.filter(x=>x.status==='PASS_TOLERANT').length,geometry:visuals.filter(x=>x.geometryEqual).length,assets:assets.length,assetMatches:assets.filter(x=>x.match).length,access:access.length,accessPass:access.filter(x=>x.status==='PASS_SCOPED').length,errors:errors.length}));
}
assert.equal(visuals.length,141);assert.equal(assets.length,47);assert.equal(access.length,8);assert.deepEqual(errors,[]);
