import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
await fs.mkdir('tmp/handovers',{recursive:true});
const browser=await chromium.launch({headless:true,args:['--use-angle=metal','--ignore-gpu-blocklist']});
const page=await browser.newPage({viewport:{width:1600,height:900}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://127.0.0.1:4180');await page.waitForFunction(()=>window.keynote?.ready,null,{timeout:120000});await page.evaluate(()=>window.keynote.freeze(12));
for(const id of ['07','14','15','19']){
 await page.evaluate(id=>window.keynote.go(id),id);
 for(const ratio of [.4,.7,.4]){
  await page.evaluate(({id,ratio})=>window.keynote.scrollBetween(id,ratio),{id,ratio});
  await page.waitForFunction(target=>Math.abs(window.keynote.getState().objectPosition-target)<.008,Number(id)-1+ratio,{timeout:15000});
  assert(!await page.evaluate(()=>window.keynote.getState().static));
  await page.screenshot({path:`tmp/handovers/${id}-${ratio}.png`});
 }
}
await page.evaluate(()=>{window.keynote.unfreeze();window.keynote.go('23');});
await page.waitForTimeout(250);
assert.equal(await page.evaluate(()=>window.keynote.getState().graphics.galaxy.gather),0);
await page.evaluate(()=>window.keynote.go('24'));
await page.waitForTimeout(100);
const initial=await page.evaluate(()=>window.keynote.getState().graphics.galaxy.gather);
assert(initial<.05);
await page.waitForTimeout(2500);
assert((await page.evaluate(()=>window.keynote.getState().graphics.galaxy.gather))>initial+.1);
await page.evaluate(()=>window.keynote.go('23'));
await page.waitForTimeout(100);
assert.equal(await page.evaluate(()=>window.keynote.getState().graphics.galaxy.gather),0);
assert.deepEqual(errors,[]);await browser.close();console.log('PASS: enclosure/funnel and hardware handovers render through forward and reverse scroll without errors.');
