import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,channel:'chrome'});
try {
 const reports=[];
 for(const [label,base] of [['original','https://ui-journey.bymona.dev'],['next','http://127.0.0.1:3000']]){
  const context=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await context.newPage();const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/',{waitUntil:'domcontentloaded'});
  await page.locator('.journey-canvas .journey-node').first().waitFor({state:'attached'});
  const snapshot=await page.evaluate(()=>({title:document.title,nodes:document.querySelectorAll('.journey-canvas .journey-node').length,screens:document.querySelectorAll('.journey-canvas .screen-button').length,connections:document.querySelectorAll('.connections .connection').length,theme:document.documentElement.dataset.theme,hasMinimap:!!document.querySelector('.canvas-minimap canvas')}));
  await page.goto(base+'/?detail=welcome',{waitUntil:'domcontentloaded'});
  await page.locator('dialog[open]').waitFor({state:'attached'});
  assert.equal(new URL(page.url()).searchParams.get('detail'),'welcome');
  const initial=await page.locator('html').getAttribute('data-theme');
  await page.goto(base+'/',{waitUntil:'domcontentloaded'});
  await page.locator('.theme-option[aria-pressed="false"]').first().click({timeout:20000});
  await page.waitForFunction(old=>document.documentElement.dataset.theme!==old,initial);
  assert.equal(errors.length,0,label+': '+errors.join('; '));
  reports.push({label,snapshot,detail:true,themeSwitch:true,errors});
  await context.close();
 }
 assert.deepEqual(reports[0].snapshot,reports[1].snapshot);
 console.log('BROWSER_SMOKE',JSON.stringify(reports));
}finally{await browser.close();}
