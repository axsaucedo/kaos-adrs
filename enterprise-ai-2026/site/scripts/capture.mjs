import {chromium} from 'playwright';
import fs from 'node:fs/promises';
await fs.mkdir('tmp/screens',{recursive:true});
const browser=await chromium.launch({headless:true,args:['--use-angle=metal','--ignore-gpu-blocklist']});
const page=await browser.newPage({viewport:{width:1600,height:900},deviceScaleFactor:1});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://127.0.0.1:4180');await page.waitForFunction(()=>window.keynote?.ready,{timeout:120000});
await page.evaluate(()=>window.keynote.freeze(12));
const states=[];
for(let i=0;i<23;i++){
 await page.evaluate(i=>window.keynote.go(i),i);await page.waitForTimeout(160);
 await page.screenshot({path:`tmp/screens/${String(i+1).padStart(2,'0')}.png`});
 states.push(await page.evaluate(()=>({state:window.keynote.getState(),overflow:[...document.querySelectorAll('.slide.active .content *')].filter(e=>{const b=e.getBoundingClientRect();return b.right>innerWidth||b.bottom>innerHeight}).map(e=>e.textContent.slice(0,60))})));
}
await fs.writeFile('tmp/screens/states.json',JSON.stringify({errors,states},null,2));console.log(JSON.stringify({errors,static:states[0].state.static,slides:states.length}));await browser.close();
