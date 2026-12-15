import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));const rows=[];
try{await page.goto('http://127.0.0.1:3003/recovery-v6-probe',{waitUntil:'domcontentloaded'});await page.locator('#probe-toggle').waitFor();await page.waitForFunction(()=>document.body.dataset.probeReady==='true');
 for(let i=0;i<3;i++){await page.locator('#probe-toggle').evaluate(el=>el.click());await page.locator('#probe-toggle').filter({hasText:'Unmount'}).waitFor();await page.locator('.journey-node').first().waitFor({state:'attached'});await page.locator('#probe-toggle').evaluate(el=>el.click());await page.locator('#journey').waitFor({state:'detached'});await page.waitForTimeout(200);rows.push(await page.evaluate(()=>({setups:Number(document.body.dataset.probeSetups||0),cleanups:Number(document.body.dataset.probeCleanups||0),overlays:document.querySelectorAll('dialog.image-dialog,.palette-backdrop,.flip-ghost').length})))}
 assert.deepEqual(errors,[]);assert(rows.every(r=>r.overlays===0));assert(rows.at(-1).setups>=6,'StrictMode effect replay not observed');assert.equal(rows.at(-1).setups,rows.at(-1).cleanups);
}finally{await browser.close();await mkdir('recovery/v6',{recursive:true});await writeFile('recovery/v6/strict-mode-evidence.json',JSON.stringify({rows,errors},null,2)+'\n');console.log('V6_STRICT',JSON.stringify({rows,errors}))}
