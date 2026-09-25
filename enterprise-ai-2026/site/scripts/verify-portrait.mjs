import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,args:['--use-angle=metal','--ignore-gpu-blocklist']});
try {
 const page=await browser.newPage({viewport:{width:1600,height:900}});
 await page.goto(process.env.PREVIEW_URL||'http://127.0.0.1:4180');
 await page.waitForFunction(()=>window.keynote?.ready,null,{timeout:120000});
 await page.evaluate(()=>window.keynote.go('01'));
 for(const key of ['PageDown','PageUp','PageDown']){
  await page.keyboard.press(key);
  const frames=await page.evaluate(()=>new Promise(resolve=>{
   const samples=[],start=performance.now();
   function sample(){
    const photo=document.querySelector('[data-id="02"] .portrait img');
    const style=getComputedStyle(photo);
    samples.push({position:window.keynote.getState().journeyPosition,opacity:Number(style.opacity),loaded:photo.complete&&photo.naturalWidth>0});
    if(performance.now()-start<3200)requestAnimationFrame(sample);else resolve(samples);
   }requestAnimationFrame(sample);
  }));
  assert(frames.some(f=>f.position>.4&&f.position<.6),'Must observe the former reset point');
  assert(frames.every(f=>f.opacity===1&&f.loaded),'Portrait must stay decoded and opaque throughout the transition');
 }
 console.log('PASS: portrait stays visible across forward, reverse and repeated opening transitions.');
} finally {await browser.close();}
