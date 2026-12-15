import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
const data=JSON.parse(await readFile('src/data/journey.json','utf8'));
const browser=await chromium.launch({channel:'chrome',headless:true});
const stage=process.env.RECOVERY_STAGE||'unknown';
const out=[];
const waitNodes=async(page,n)=>page.waitForFunction(n=>document.querySelectorAll('.journey-canvas .journey-node').length===n,n);
const snapshot=page=>page.evaluate(()=>({title:document.title,nodes:document.querySelectorAll('.journey-canvas .journey-node').length,edges:document.querySelectorAll('.connections .connection').length,screens:document.querySelectorAll('.screen-button').length,theme:document.documentElement.dataset.theme,zoom:document.querySelector('.zoom-value')?.textContent,branch:document.querySelectorAll('.branch-region').length,minimap:!!document.querySelector('.canvas-minimap canvas')}));
const waitReady=async page=>{await page.locator('.journey-canvas .journey-node').first().waitFor({state:'attached'});await page.locator('.journey-loader').waitFor({state:'detached',timeout:20000});};
const go=async(page,base,path)=>{await page.goto(base+path,{waitUntil:'domcontentloaded'});await waitReady(page);};
const branch=data.branches[0],branchNode=branch.nodes[0].id;
try{
 for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
  const profiles=[];
  for(const [label,base] of [['original','https://ui-journey.bymona.dev'],['next','http://127.0.0.1:3000']]){
   const ctx=await browser.newContext({viewport,reducedMotion:'reduce',isMobile:viewport.width<500,hasTouch:viewport.width<500});
   const page=await ctx.newPage();const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   const checks={};
   await go(page,base,'/');await waitNodes(page,17);checks.home=await snapshot(page);
   assert.equal(checks.home.edges,21);assert.equal(checks.home.screens,11);
   await go(page,base,'/?node=login');checks.alias=await snapshot(page);
   await go(page,base,'/?detail=welcome');await page.locator('dialog[open]').waitFor();
   checks.detail={title:await page.locator('#screen-dialog-title').textContent(),current:await page.locator('.outline-item[aria-current]').textContent(),src:await page.locator('.dialog-image img').getAttribute('src')};
   await page.keyboard.press('ArrowRight');
   await page.waitForFunction(()=>new URL(location.href).searchParams.get('detail')!=='welcome');
   checks.nextDetail=new URL(page.url()).searchParams.get('detail');
   await page.keyboard.press('Escape');await page.locator('dialog[open]').waitFor({state:'detached'});
   await page.waitForFunction(()=>!new URL(location.href).searchParams.has('detail'));checks.escape=true;
   await go(page,base,'/?node='+branchNode);await waitNodes(page,17+branch.nodes.length);
   checks.branch=await snapshot(page);assert.equal(checks.branch.edges,21+branch.edges.length);
   await page.locator('.branch-collapse').first().evaluate(el=>el.click());await waitNodes(page,17);
   checks.collapse=await snapshot(page);
   await go(page,base,'/');await page.keyboard.press('Control+k');
   await page.locator('.palette-backdrop').waitFor({state:'visible'});
   await page.locator('.palette-input').fill('Welcome');await page.locator('.palette-item').first().waitFor();
   checks.palette=(await page.locator('.palette-item').allTextContents()).map(s=>s.trim());
   await page.keyboard.press('Escape');await page.locator('.palette-backdrop').waitFor({state:'hidden'});
   const before=await page.locator('.zoom-value').textContent();
   await page.getByRole('button',{name:'Zoom in',exact:true}).click();
   await page.waitForFunction(old=>document.querySelector('.zoom-value')?.textContent!==old,before);checks.zoomChanged=true;
   await page.getByRole('button',{name:'Fit to screen',exact:true}).click();
   await page.waitForFunction(()=>document.querySelector('.zoom-value')?.textContent!=='');
   await page.locator('.theme-option[aria-pressed="false"]').first().click();
   await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
   checks.dark=true;await go(page,base,'/');assert.equal((await snapshot(page)).theme,'dark');checks.persistedTheme=true;
   assert.deepEqual(errors,[],label+' page errors');
   // Zoom text is time-sensitive during motion; do not equate transitional values.
   for(const k of ['home','alias','branch','collapse'])delete checks[k].zoom;
   profiles.push({label,viewport,checks,errors});
   await ctx.close();
  }
  assert.deepEqual(profiles[0].checks,profiles[1].checks,'functional mismatch '+JSON.stringify(viewport));
  out.push(...profiles);
 }
 await mkdir('recovery/v3',{recursive:true});
 await writeFile('recovery/v3/functional-parity-'+stage+'.json',JSON.stringify({stage,status:'PASS',profiles:out},null,2)+'\n');
 console.log('V3_BROWSER',JSON.stringify({stage,profiles:out}));
}finally{await browser.close();}
