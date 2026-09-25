export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const mix = (a, b, t) => a + (b - a) * t;
export const kinds = ["laptop", "memory", "swarm", "sealed", "engine", "assurance"];
const pose = (x,y,z,scale,turn,progress,tilt=0,extra={}) => ({x,y,z,scale,turn,progress,tilt,spin:.35,opacity:1,fault:0,repair:0,cartridgesOnly:0,assembly:1,stretchY:1,stretchZ:1,spread:0,roll:0,openFront:0,componentRow:0,buildSequence:-1,...extra});
// Short assembly stories: three stops for opening/rebuilding, two for a final
// deployment. Replacements travel at full size through opposite screen edges.
const hardware = {
 '03':{laptop:pose(4.7,-.5,-2,.70,-.25,.34,.12)},
 '04':{laptop:pose(5.7,2.6,-2,.34,-.5,.68,.22)},
 '05':{laptop:pose(4.8,-.2,-2,.60,-.25,1,.12)},
 '06':{memory:pose(5.8,2.9,-2,.68,-.35,0,.22,{assembly:0,buildSequence:0})},
 '07':{memory:pose(5.2,2.75,-2,.34,-.15,0,.22,{buildSequence:1})},
 '08':{memory:pose(6,-.1,-2,.90,-.35,0,.1,{buildSequence:2})},
 '09':{swarm:pose(5.8,2.75,-2,.44,-.35,.08,.12)},
 '10':{swarm:pose(5.8,3,-2,.46,.12,.95,.20)},
 '11':{sealed:pose(4.7,-.3,-1,.95,-.3,.025,.20)},
 '12':{sealed:pose(4.7,-.3,-1,.88,-.55,.4,.25)},
 '13':{sealed:pose(5.8,2.8,-2,.38,-.2,.95,.22)},
 '17':{engine:pose(4.9,-.5,-1,.92,-.45,.02)},
 '18':{engine:pose(6,2.8,-2,.31,-.15,.45,0,{openFront:1})},
 '19':{engine:pose(5.7,2.6,-2,.38,-.35,.9,0,{openFront:1,componentRow:1})},
 '20':{assurance:pose(5.8,2.7,-2,.55,-.35,0,.15)},
 '21':{assurance:pose(-5,-3.9,-1,.58,-.15,.6,.20)},
 '22':{assurance:pose(-5,-4.1,-1,.49,.15,1,.18)},
};
const instruments={
 '14':{x:0,y:-2.2,scale:.9,progress:0,turn:.32,sleeveTurn:0},
 '15':{x:5.6,y:2.65,scale:.36,progress:1,turn:.38,sleeveTurn:0},
 '16':{x:5.6,y:2.65,scale:.36,progress:0,turn:-.2,sleeveTurn:0},
};
// Quintic easing has zero velocity and acceleration at both ends. The route is
// a pure function of scroll position, so reversing retraces the same handover.
export const flightEase = t => clamp(t*t*t*(t*(t*6-15)+10));
const flightDistance=34;
const weatherKeys=['day','atmosphere','rain','snow','cloud','storm','vortex','night','autumn','spring','aurora','space','galaxy','shade','wind','frost','eclipse','eclipseTransit','contributions','agents'];
const climates=[
 {day:.004,atmosphere:0,cloud:.08},
 {day:.027,atmosphere:0,cloud:.10},
 {day:.085,atmosphere:.65,cloud:.10},
 {day:.19,atmosphere:1,cloud:.10},
 {day:.23,atmosphere:1,cloud:.16},
 {day:.26,atmosphere:1,cloud:.20},
 {day:.29,atmosphere:1,cloud:.12},
 {day:.32,atmosphere:1,cloud:.14},
 {day:.35,atmosphere:1,cloud:.15},
 {day:.39,atmosphere:1,cloud:.14},
 {day:.44,atmosphere:7,eclipse:1,eclipseTransit:.35,cloud:.08},
 {day:.45,atmosphere:7,eclipse:1,eclipseTransit:.46,cloud:.05},
 {day:.46,atmosphere:7,eclipse:1,eclipseTransit:.50,cloud:.05},
 {day:.47,atmosphere:7,eclipse:1,eclipseTransit:.62,cloud:.10},
 {day:.51,atmosphere:1,cloud:.26,eclipseTransit:1},
 {day:.55,atmosphere:2.5,cloud:.48,rain:.22,wind:.2,eclipseTransit:1},
 {day:.62,atmosphere:8,autumn:.8,cloud:.15},
 {day:.68,atmosphere:8,autumn:1,cloud:.10},
 {day:.74,atmosphere:8,autumn:1,cloud:.08},
 {day:.85,atmosphere:9.5,autumn:.7,cloud:.06},
 {day:.995,atmosphere:10,aurora:.75,cloud:.025},
 {day:1.07,atmosphere:11,aurora:1,night:1,cloud:.015},
 {day:1.12,atmosphere:11,night:1,space:1},
 {day:1.12,atmosphere:11,night:1,space:1,galaxy:1},
];
export function climateFor(s){return {...Object.fromEntries(weatherKeys.map(k=>[k,0])),...climates[s.index]};}
export function createJourney(slides) {
  let previous = {};
  const shots = slides.map((s, i) => {
    const objects = {};
    for (const kind of kinds)
      objects[kind] = hardware[s.id]?.[kind] || {
        ...(previous[kind] || pose(5, -7, -5, 0, 0, 0)),
        scale: 0,
        opacity: 0,
      };
    previous = objects;
    const c = climateFor(s);
    const landscape = true;
    return {
      id:s.id,objects,...c,landscape:1,travel:i/(slides.length-1),
      cameraX:0,cameraY:4,cameraZ:17,
      system:{strength:instruments[s.id]?1:0,progress:0,x:4.7,y:-.3,z:-2,scale:1.1,turn:.25,sleeveTurn:Math.PI/4,...instruments[s.id]},
      axis: s.section === "B" ? "x" : s.actNumber === 4 ? "depth" : "y",
    };
  });
  const blend = (a, b, t) =>
    Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], b[k], t)]));
  function sample(position) {
    const p = clamp(position, 0, shots.length - 1),
      index = Math.min(Math.floor(p), shots.length - 1),
      a = shots[index],
      b = shots[Math.min(index + 1, shots.length - 1)],
      raw = p - index,
      t = smooth(0, 1, raw),
      flight = Math.sin(Math.PI * t);
    const objects = {};
    for(const kind of kinds){
      const start=a.objects[kind],end=b.objects[kind];
      objects[kind]=blend(start,end,t);
      const o=objects[kind];
      if(start.scale===0 && end.scale===0){o.opacity=0;continue;}
      if(start.scale>0 && end.scale>0)continue;
      const travel=flightEase(t);
      if(start.scale>0)Object.assign(o,start,{x:start.x-flightDistance*travel,opacity:t<1?1:0});
      else Object.assign(o,end,{x:end.x+flightDistance*(1-travel),opacity:t>0?1:0});
    }
    const system=blend(a.system,b.system,t),travel=flightEase(t);
    if(a.system.strength===0 && b.system.strength>0)Object.assign(system,b.system,{x:b.system.x+flightDistance*(1-travel),strength:t>0?1:0});
    if(a.system.strength>0 && b.system.strength===0)Object.assign(system,a.system,{x:a.system.x-flightDistance*travel,strength:t<1?1:0});
    return {
      position: p,
      index,
      raw,
      t,
      flight,
      objects,
      axis: a.axis,
      ...Object.fromEntries(
        [
          ...weatherKeys,
          "landscape",
          "travel",
          "cameraX",
          "cameraY",
          "cameraZ",
        ].map((k) => [k, mix(a[k], b[k], t)]),
      ),
      galaxy: p >= shots.length - 1 - .001 ? 1 : 0,
      system,
    };
  }
  return { shots, sample };
}
