// PPTX build order becomes short, ordered reveals at each speaking stop.
// Scrubbing backwards restores the same sequence; reduced motion shows everything.
export function createEvidence(slides){
 const items=slides.map(s=>[...document.querySelectorAll(`[data-id="${s.id}"] [data-reveal]`)]);
 const paths=slides.map(s=>[...document.querySelectorAll(`[data-id="${s.id}"] [data-draw]`)]);
 const durations={5:.2,6:.2,12:1,13:.35,14:.2};
 let last=-1,start=0;
 return {update(position,reduced,isStatic,route,time,frozen){
  const current=Math.round(position);if(current!==last){last=current;start=time;}
  paths[current]?.forEach((el,i)=>{const t=reduced||isStatic||frozen?1:Math.max(0,Math.min(1,(time-start-i*.06)/1.8));el.style.strokeDasharray="1";el.style.strokeDashoffset=String(1-t);});
  items[current]?.forEach((el,i)=>{const t=reduced||isStatic||frozen?1:Math.max(0,Math.min(1,(time-start-i*.10)/(durations[current]||.4)));el.style.opacity=String(t);el.style.transform=`translateY(${(1-t)*12}px)`;});
 }};
}
