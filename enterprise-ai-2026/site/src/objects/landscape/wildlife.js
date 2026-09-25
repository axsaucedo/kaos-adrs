import * as THREE from 'three';

// Small drawn silhouettes belong to the landscape, not the hardware world.
export function createWildlife(){
  const group=new THREE.Group(),resources=[];
  const ink=new THREE.MeshBasicMaterial({color:'#182b38',side:THREE.DoubleSide,transparent:true});
  resources.push(ink);
  const birds=Array.from({length:16},(_,i)=>{
    const bird=new THREE.Group();bird.position.z=6.3;group.add(bird);
    const wings=[-1,1].map(side=>{
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(8*6*3),3).setUsage(THREE.DynamicDrawUsage));
      const wing=new THREE.Mesh(geo,ink);wing.frustumCulled=false;bird.add(wing);resources.push(geo);return {wing,side};
    });return {bird,wings,i};
  });
  let state;
  function update(c,seconds){
    const time=Number.isFinite(seconds)?seconds:0;
    ink.opacity=.42*(1-THREE.MathUtils.clamp(c.storm||0,0,1))*(1-THREE.MathUtils.clamp(c.night||0,0,1));
    birds.forEach(({bird,wings,i})=>{
      const flock=Math.floor(i/8),row=Math.ceil((i%8)/2),side=i%2?1:-1;
      // The entire formation wraps beyond the frame; members retain their spacing.
      const travel=(((time*(.22+flock*.045)+flock*11+7)%29)+29)%29-14.5;
      bird.position.set(travel-row*.62,2.35-flock*.65+row*.21*side+Math.sin(time*.14+flock)*.12,6.3);
      bird.scale.setScalar(flock?.64:.91);bird.visible=ink.opacity>.01;
      // Two-second full cycles, slightly staggered through the formation. The
      // silhouette deforms in the screen plane, rather than rotating edge-on.
      const flap=Math.sin(time*Math.PI+i*.43);
      wings.forEach(({wing,side})=>{
        const attr=wing.geometry.attributes.position;
        const point=t=>[side*t*.32,flap*.215*Math.pow(t,1.25)+(.065-.035*flap)*Math.sin(t*Math.PI),0];
        for(let k=0;k<8;k++){const a=point(k/8),b=point((k+1)/8),th=.023*(1-k/8.5);const pts=[a,b,[b[0],b[1]-th,0],a,[b[0],b[1]-th,0],[a[0],a[1]-th,0]];pts.forEach((p,j)=>attr.setXYZ(k*6+j,...p));}attr.needsUpdate=true;
      });
    });
    const first=birds[0],positions=first.wings[0].wing.geometry.attributes.position;
    const wingtip=positions.getY(7*6+1)*first.bird.scale.y;
    state={bird:first.bird.position.toArray(),wing:wingtip,wingtip,
      wingRoot:positions.getY(0),flapPhase:Math.sin(time*Math.PI),flapPeriod:2,
      nearWingspan:.64*.91,opacity:ink.opacity};
  }
  return {group,update,get state(){return state;},dispose(){resources.forEach(r=>r.dispose());group.removeFromParent();}};
}
