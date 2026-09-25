import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {slides} from '../src/data/slides.js';
import {createJourney} from '../src/journey.js';
const out='tmp/verification';await fs.mkdir(out,{recursive:true});
const journey=createJourney(slides),eclipse=journey.shots.filter(s=>s.eclipse>0);
assert.equal(slides.length,24);assert.equal(eclipse.length,4);assert.deepEqual(eclipse.map(s=>s.id),['11','12','13','14']);
assert(eclipse.every((s,i)=>!i||s.eclipseTransit>=eclipse[i-1].eclipseTransit));
assert.equal(journey.shots[19].aurora,0);assert(journey.shots[20].aurora>0);assert(journey.shots[21].night===1&&journey.shots[21].aurora>0);assert.equal(journey.shots[22].space,1);assert.equal(journey.shots[22].galaxy,0);
// The whole interpolated journey must remain finite, including reverse travel.
for(let p=22;p>=0;p-=.037){const s=journey.sample(p);for(const o of Object.values(s.objects))for(const v of Object.values(o))assert(Number.isFinite(v));}
const browser=await chromium.launch({headless:true,args:['--use-angle=metal','--ignore-gpu-blocklist']});
const context=await browser.newContext({viewport:{width:1600,height:900},deviceScaleFactor:1});const page=await context.newPage();const errors=[],httpErrors=[];
page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)httpErrors.push(`${r.status()} ${r.url()}`);});
await page.route('https://www.googletagmanager.com/**',r=>r.fulfill({contentType:'text/javascript',body:''}));
await page.route('**/g/collect**',r=>r.fulfill({status:204}));
await page.goto(process.env.PREVIEW_URL||'http://127.0.0.1:4180');await page.waitForFunction(()=>window.keynote?.ready,null,{timeout:120000});
assert.equal(await page.title(),'The State of AI in Enterprise in 2026 — Alejandro Saucedo');
await page.evaluate(()=>window.keynote.freeze(12));
const states=[];
for(let i=0;i<24;i++){
 await page.evaluate(i=>window.keynote.go(i),i);await page.waitForTimeout(130);
 const state=await page.evaluate(()=>window.keynote.getState());assert(!state.static,`Graphics failed at ${i+1}`);assert(state.graphics.warmed);
 const bad=await page.evaluate(()=>[...document.querySelectorAll('.slide.active .content *')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&(b.left< -1||b.top<50||b.right>innerWidth+1||b.bottom>innerHeight-45)}).map(e=>({tag:e.tagName,text:e.textContent.slice(0,70)})));
 assert.deepEqual(bad,[],`Content outside safe area on slide ${i+1}`);
 states.push(state);await page.screenshot({path:`${out}/${String(i+1).padStart(2,'0')}.png`});
}
assert.equal(states[22].graphics.galaxy.space,1);assert.equal(states[22].graphics.galaxy.gather,0);
assert.equal(states[23].graphics.galaxy.gather,1);
assert(await page.locator('#live-deck-qr svg').count());
assert.equal(await page.locator('[data-live-deck]').getAttribute('href'), process.env.EXPECTED_DECK_URL || new URL(process.env.PREVIEW_URL||'http://127.0.0.1:4180').href);
assert(await page.evaluate(()=>[...document.images].every(x=>x.complete&&x.naturalWidth>0)));
// Clicker, reverse and chapter navigation all use the audience pipeline.
await page.evaluate(()=>window.keynote.go(0));await page.keyboard.press('PageDown');await page.waitForFunction(()=>window.keynote.getState().index===1);await page.waitForTimeout(2200);
await page.keyboard.press('PageUp');await page.waitForFunction(()=>window.keynote.getState().index===0);
await page.evaluate(()=>window.keynote.go(10));await page.keyboard.press('ArrowDown');await page.waitForFunction(()=>window.keynote.getState().index===16);
await page.evaluate(()=>window.keynote.go(10));await page.keyboard.press('g');assert(await page.locator('#navigator').isVisible());await page.locator('#slide-index button').nth(13).click();await page.waitForFunction(()=>window.keynote.getState().index===13);
await page.evaluate(()=>window.keynote.go(11));await page.evaluate(()=>window.keynote.unfreeze());await page.waitForTimeout(300);
const heldA=await page.evaluate(()=>window.keynote.getState().graphics.objects.sealed.time);const a=await page.screenshot();await page.waitForTimeout(750);const b=await page.screenshot();assert(!a.equals(b),'Held scene must remain animated');const heldB=await page.evaluate(()=>window.keynote.getState().graphics.objects.sealed.time);assert.notDeepEqual(heldA,heldB,'The persistent 3D assembly must animate while held');
await page.evaluate(()=>window.keynote.loseContext());await page.waitForFunction(()=>window.keynote.getState().static);await page.evaluate(()=>window.keynote.restoreContext());await page.waitForFunction(()=>!window.keynote.getState().static,null,{timeout:20000});
// Notes window must be usable without loading another renderer.
const presenter=await context.newPage();await presenter.goto(new URL('?presenter#12',process.env.PREVIEW_URL||'http://127.0.0.1:4180').href);await presenter.waitForFunction(()=>window.keynote?.ready);assert((await presenter.locator('#speaker-notes').innerText()).includes('ORIGINAL SOURCE SLIDE'));await presenter.close();
// Small viewports preserve the same stage without horizontal scrolling.
await page.setViewportSize({width:390,height:844});await page.evaluate(()=>window.keynote.go(22));await page.waitForTimeout(200);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:`${out}/mobile.png`});
const reduced=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'});const rp=await reduced.newPage();await rp.goto(new URL('#14',process.env.PREVIEW_URL||'http://127.0.0.1:4180').href);await rp.waitForFunction(()=>window.keynote?.ready,null,{timeout:120000});assert((await rp.evaluate(()=>window.keynote.getState())).reduced);await rp.evaluate(()=>window.keynote.freeze(12));await rp.screenshot({path:`${out}/reduced.png`});await reduced.close();
assert.deepEqual(errors,[]);assert.deepEqual(httpErrors,[]);
await fs.writeFile(`${out}/report.json`,JSON.stringify({passed:true,slides:24,eclipseSlides:eclipse.map(s=>s.id),errors,httpErrors,states},null,2));console.log('PASS: 24 slides, four eclipse stops, four ending states, finite reverse travel, safe areas, loaded assets, animated object hold, context recovery, clicker, index, chapters, presenter, mobile and reduced motion.');await browser.close();
