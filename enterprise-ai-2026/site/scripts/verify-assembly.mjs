import assert from 'node:assert/strict';
import {createSystem} from '../src/objects/system.js';
import {createMemory} from '../src/objects/memory/model.js';
import {createJourney} from '../src/journey.js';
import {slides} from '../src/data/slides.js';
const funnel=createSystem(), memory=createMemory(),journey=createJourney(slides);
// During lateral motion every sleeve is axially clear. Depth is only restored
// after the full flange diameters have cleared sideways. Nested travel stays coaxial.
const radii=[1.83,1.38,1.02,.74],lengths=[2.15,1.82,1.48,1.14];
for(let step=0;step<=1000;step++){
 const t=step/1000;funnel.update({progress:t,strength:1},12);
 const stages=funnel.state.stages;
 for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
  const a=stages[i].position,b=stages[j].position,dx=Math.abs(a[0]-b[0]),dz=Math.abs(a[2]-b[2]);
  assert(dx<1e-9||dx>=radii[i]+radii[j]||dz>(lengths[i]+lengths[j])/2+.2,`Sleeve clearance at ${t}`);
  assert.equal(stages[i].yaw,0);
 }
}
for(const [build,count] of [[0,1],[1,4],[2,4]]){
 memory.update(0,12,{buildSequence:build});
 assert.equal(memory.state.cartridgeVisible.filter(Boolean).length,count);
 assert.equal(memory.state.rackVisible,build===2);
 if(build===1)for(let i=1;i<4;i++)assert(memory.state.cartridges[i][0]-memory.state.cartridges[i-1][0]>3.19);
 if(build===2)assert(memory.state.cartridges.every(p=>p[0]===0&&p[2]===0));
}
assert.equal(journey.sample(22.99).galaxy,0);assert.equal(journey.sample(23).galaxy,1);
funnel.dispose();memory.dispose();console.log('PASS: axial sleeve clearances, four-cartridge assembly, and final-slide galaxy trigger.');
