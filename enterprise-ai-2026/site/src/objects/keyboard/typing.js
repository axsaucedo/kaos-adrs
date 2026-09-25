// A 24-second score, sampled only by scroll. The host controls time.
export const SCORE_SECONDS = 24;
export const WORK = 'write tests\nfix edge cases\nreview changes\nmerge pull request\n';
const clamp = t => Math.max(0, Math.min(1, Number.isFinite(t) ? t : 0));
const smooth = t => t*t*(3-2*t);
const events = [];
let time=.23, index=0, seed=103;
const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
while(time<16.8){
  const t=time/SCORE_SECONDS, blend=smooth(Math.min(1,t/.7));
  const interval=(.13+random()*.38+(index%11===7?.6:0))*(1-blend)+.075*blend;
  events.push({time,chars:[WORK[index++%WORK.length]],duration:.17*(1-blend)+.061*blend});time+=interval;
}
// A perfectly periodic four-key score. There is always a chord in flight.
const machineWork='git push\n';index=0;
for(let n=0;n<73;n++)events.push({time:16.8+n*.1,chars:Array.from({length:4},()=>machineWork[index++%machineWork.length]),duration:.19});
export const typingEvents=Object.freeze(events.map(e=>Object.freeze({...e,chars:Object.freeze(e.chars)})));
export function sampleTyping(value){
  const t=clamp(value), seconds=t*SCORE_SECONDS;
  const travel={}, pressed=new Set();let typed='',count=0;
  for(const event of events){
    if(event.time>seconds)break;
    typed+=event.chars.join('');count+=event.chars.length;
    const p=(seconds-event.time)/event.duration;
    if(p>=1)continue;
    // Accelerating downstroke, bottom-out dwell, damped return; 4 mm travel.
    let depth;
    if(p<.22)depth=1-Math.cos(p/.22*Math.PI/2);
    else if(p<.44)depth=1;
    else {const q=(p-.44)/.56;depth=Math.exp(-5*q)*Math.cos(5.8*q)*(1-q);}
    for(const char of event.chars){const id=char===' '?'SPACE':char==='\n'?'ENTER':char.toUpperCase();travel[id]=Math.max(travel[id]||0,depth);if(depth>.1)pressed.add(id);}
  }
  const blend=smooth(Math.min(1,t/.7));
  return {t,seconds,rate:2.4+(40-2.4)*blend,period:t>=.7?.1:null,regularity:blend,phase:t<.3?'human':t<.7?'transition':'autonomous',operator:t>=.88?'absent':'present',travel,activeKeys:[...pressed],actuations:count,text:typed,output:typed.split('\n').at(-1)||'✓ '+(typed.split('\n').at(-2)||'ready')};
}
