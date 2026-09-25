import * as THREE from 'three';
import source from '../../data/contribution-levels.json' with { type: 'json' };

// Every crystal is one sampled screenshot cell, retained through the morph.
// Its source level never changes; the luminous wave is presentation only.
const clamp=value=>THREE.MathUtils.clamp(Number.isFinite(value)?value:0,0,1);
const ease=(value,a=0,b=1)=>{const t=clamp((value-a)/(b-a));return t*t*t*(t*(t*6-15)+10);};
const fract=value=>value-Math.floor(value);

function crystalOutline() {
  const shape=new THREE.Shape(),r=.10;
  [[-.5+r,-.5],[.5-r,-.5],[.5,-.5+r],[.5,.5-r],[.5-r,.5],[-.5+r,.5],[-.5,.5-r],[-.5,-.5+r]].forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));
  shape.closePath();return shape;
}

export function createContributions() {
  const group=new THREE.Group();group.name='Contribution crystals / agent collective';
  const bucketCounts=new Array(8).fill(0),cells=[];
  for(let row=0;row<source.sampling.rows;row++)for(let column=0;column<source.sampling.columns;column++){
    const level=source.levels[row][column];if(level===null)continue;
    const cluster=cells.length%8;
    cells.push({row,column,level,cluster,slot:bucketCounts[cluster]++});
  }
  const count=cells.length;
  // Each agent has a regular 3×3×3 shell. The remaining source cells nest inside.
  const shell=[];
  for(let z=-1;z<=1;z++)for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)
    if(x||y||z)shell.push(new THREE.Vector3(x*.24,y*.24,z*.24));
  const scatter=cells.map((_,i)=>{
    const angle=i*2.399963229728653,radius=22+9*fract(i*.61803398875);
    return new THREE.Vector3(Math.cos(angle)*radius,Math.sin(angle)*radius*.72,Math.sin(i*1.71)*4);
  });
  const geometry=new THREE.ExtrudeGeometry(crystalOutline(),{depth:.88,steps:1,bevelEnabled:true,bevelSegments:1,bevelSize:.045,bevelThickness:.06,curveSegments:1});
  geometry.translate(0,0,-.44);
  geometry.computeBoundingBox();
  const crystalSize=geometry.boundingBox.getSize(new THREE.Vector3());
  geometry.scale(1/crystalSize.x,1/crystalSize.y,1/crystalSize.z);
  const capGeometry=new THREE.ShapeGeometry(crystalOutline());
  const material=new THREE.MeshPhysicalMaterial({color:0xffffff,metalness:.42,roughness:.26,clearcoat:.58,clearcoatRoughness:.22,emissive:0x072519,emissiveIntensity:.25,transparent:true,opacity:1});
  const capMaterial=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.25,depthWrite:false,toneMapped:false});
  const crystals=new THREE.InstancedMesh(geometry,material,count);crystals.name='Screenshot cells / persistent crystals';
  const caps=new THREE.InstancedMesh(capGeometry,capMaterial,count);caps.name='Quiet luminous crystal faces';
  for(const object of [crystals,caps]){object.instanceMatrix.setUsage(THREE.DynamicDrawUsage);object.frustumCulled=false;group.add(object);}
  const palette=['#183b3e','#27865b','#43ba80','#71e9ad','#b7ffdc'].map(color=>new THREE.Color(color));
  const centers=[[-2.4,.8,0],[-.85,1.03,-.06],[.85,.98,.02],[2.38,.65,-.08],[-2.22,-.82,.12],[-.7,-.8,0],[.9,-.73,.12],[2.38,-.92,0]].map(p=>new THREE.Vector3(...p));
  const liveCenters=centers.map(p=>p.clone());
  const edges=[[0,1],[1,2],[2,3],[4,5],[5,6],[6,7],[0,4],[1,5],[2,6],[3,7],[1,6],[2,5]];
  const linkGeometry=new THREE.BufferGeometry();linkGeometry.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(edges.length*6),3));
  const linkMaterial=new THREE.LineBasicMaterial({color:0x175c73,transparent:true,opacity:0,depthWrite:false});
  const links=new THREE.LineSegments(linkGeometry,linkMaterial);links.name='Collective communication links';links.frustumCulled=false;group.add(links);
  const packetMaterial=new THREE.MeshBasicMaterial({color:0xb7ffe7,transparent:true,opacity:0,depthWrite:false,toneMapped:false});
  const packets=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.043,0),packetMaterial,edges.length*2);packets.name='Communication pulses';packets.frustumCulled=false;packets.instanceMatrix.setUsage(THREE.DynamicDrawUsage);group.add(packets);
  const dummy=new THREE.Object3D(),color=new THREE.Color(),local=new THREE.Vector3(),target=new THREE.Vector3(),point=new THREE.Vector3();
  const rotation=new THREE.Quaternion(),axis=new THREE.Vector3(0,1,0);
  let snapshot;
  function update(options={},seconds=0) {
    const strength=clamp(options.strength??1),morph=clamp(options.morph??0),time=Number.isFinite(seconds)?seconds:0;
    const network=ease(morph,.45,.92),arrival=clamp(options.arrival??1);
    if(strength<=.001&&snapshot){
      group.visible=false;snapshot={...snapshot,strength,morph,time,network};group.userData.state=snapshot;return snapshot;
    }
    group.visible=strength>.001;material.opacity=1;capMaterial.opacity=.27;
    linkMaterial.opacity=strength*network*.72;packetMaterial.opacity=strength*network*.9;
    // Keep every render object/material present from construction for warm-up.
    for(let i=0;i<8;i++)liveCenters[i].copy(centers[i]).add(new THREE.Vector3(Math.sin(time*.19+i*1.8)*.065,Math.sin(time*.27+i*1.4)*.11,Math.cos(time*.17+i)*.07));
    cells.forEach((cell,i)=>{
      const {row,column,level,cluster,slot}=cell;
      const m=ease(morph,column/source.sampling.columns*.065,.92+column/source.sampling.columns*.065);
      const depth=.095+level*.038,gridX=(column-26)*14/53,gridY=(3-row)*.285;
      const outer=slot<26;
      if(outer)local.copy(shell[slot]);
      else {const inner=slot-26;local.set((inner%2-.5)*.06,(Math.floor(inner/2)%2-.5)*.06,(Math.floor(inner/4)-2)*.035);}
      const yaw=Math.sin(time*.16+cluster*.7)*.24;
      rotation.setFromAxisAngle(axis,yaw);
      target.copy(local).applyQuaternion(rotation).add(liveCenters[cluster]);
      const arrived=ease(arrival,fract(i*.381966)*.13,.85+fract(i*.618)*.15);
      dummy.position.set(THREE.MathUtils.lerp(gridX,target.x,m),THREE.MathUtils.lerp(gridY,target.y,m),THREE.MathUtils.lerp(depth*.5,target.z,m)+Math.sin(m*Math.PI)*(.28+.04*(i%5)));
      dummy.position.addScaledVector(scatter[i],1-arrived);
      dummy.rotation.set((1-arrived)*Math.PI*2*fract(i*.71),m*yaw+(1-arrived)*Math.PI*2,0);
      const cubeWidth=outer?.24:.03,width=THREE.MathUtils.lerp(.207,cubeWidth,m);
      dummy.scale.set(width,width,THREE.MathUtils.lerp(depth,cubeWidth,m));dummy.updateMatrix();crystals.setMatrixAt(i,dummy.matrix);
      const brightness=.88+.15*Math.sin(time*.85-column*.23+row*.38)+.045*Math.sin(time*.47+column*.51);
      color.copy(palette[level]).multiplyScalar(brightness);crystals.setColorAt(i,color);caps.setColorAt(i,color);
      point.set(0,0,dummy.scale.z*.505).applyQuaternion(dummy.quaternion);dummy.position.add(point);dummy.scale.set(width*.81,width*.81,1);dummy.updateMatrix();caps.setMatrixAt(i,dummy.matrix);
    });
    crystals.instanceMatrix.needsUpdate=caps.instanceMatrix.needsUpdate=true;
    crystals.instanceColor.needsUpdate=caps.instanceColor.needsUpdate=true;
    const positions=linkGeometry.attributes.position;
    edges.forEach(([from,to],i)=>{
      const a=liveCenters[from],b=liveCenters[to];positions.setXYZ(i*2,a.x,a.y,a.z-.1);positions.setXYZ(i*2+1,b.x,b.y,b.z-.1);
      for(let j=0;j<2;j++){
        const travel=fract(time*.18+i*.173+j*.5);
        dummy.position.copy(a).lerp(b,travel);dummy.position.z-=.09;
        dummy.rotation.set(0,0,time*.4+i);dummy.scale.setScalar(.75+.25*Math.sin(Math.PI*travel));dummy.updateMatrix();packets.setMatrixAt(i*2+j,dummy.matrix);
      }
    });
    positions.needsUpdate=true;packets.instanceMatrix.needsUpdate=true;
    snapshot={strength,morph,arrival,assemblyShape:"regular-cube",arrivalDirections:8,time,cells:count,columns:53,rows:7,clusters:8,clusterSizes:bucketCounts.slice(),network,drawCalls:4,sourceLevels:source.sampling.histogram.slice(),omittedCells:source.sampling.missingCells,sourceSha256:source.source.sha256};
    group.userData.state=snapshot;return snapshot;
  }
  update({strength:1,morph:0},0);
  function dispose(){for(const object of [crystals,caps,packets,links]){object.geometry.dispose();object.material.dispose();object.dispose?.();}group.clear();group.removeFromParent();}
  return {group,update,dispose,get state(){return snapshot;}};
}
export default createContributions;
