import * as THREE from 'three';
import {assembly,box,circle,dispose,materials,mesh,opening,outline,phase,plate,progress} from '../memory/parts.js';
// A calibration bench: reference and observed samples pass beneath independent probes.
export function createAssurance(){
 const group=new THREE.Group();group.name='Distribution calibration bench';const mat=materials('#76b9bb');
 const base=assembly(group,'Isolated metrology base'),bridge=assembly(group,'Comparator bridge');
 const shape=outline(4.4,2.7,.22);for(const x of [-1.8,1.8])for(const y of [-.95,.95])circle(shape,x,y,.10);
 mesh(base,plate(shape,.23),mat.metal,0,-.65,0).rotation.x=-Math.PI/2;
 for(const x of [-1.8,1.8])for(const z of [-.95,.95])mesh(base,new THREE.CylinderGeometry(.16,.19,.25,20),mat.dark,x,-.83,z);
 const drums=[],lids=[],probes=[],samples=[];
 for(const x of [-1.12,1.12]){
  const drum=assembly(group,x<0?'Reference sample carousel':'Observed sample carousel');drum.position.x=x;drums.push(drum);
  mesh(drum,new THREE.CylinderGeometry(.91,.91,.25,48),mat.dark,0,-.40,0);
  const rim=mesh(drum,new THREE.TorusGeometry(.87,.035,10,64),mat.edge,0,-.25,0);rim.rotation.x=Math.PI/2;
  const rotor=assembly(drum,'Indexed specimen rotor');samples.push(rotor);
  mesh(rotor,new THREE.CylinderGeometry(.77,.77,.08,48),mat.metal,0,-.23,0);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;
   const socket=mesh(rotor,new THREE.CylinderGeometry(.15,.15,.10,20),mat.dark,Math.cos(a)*.56,-.15,Math.sin(a)*.56);
   mesh(rotor,new THREE.CylinderGeometry(.10,.10,.07,20),i%3===0?mat.accent:mat.ink,socket.position.x,-.08,socket.position.z);
  }
  const lid=assembly(group,'Removable optical head');lids.push(lid);lid.position.x=x;
  const ring=opening(outline(1.94,1.94,.30),1.55,1.55,.3);mesh(lid,plate(ring,.12),mat.metal,0,.50,0).rotation.x=-Math.PI/2;
  for(const z of [-.76,.76])box(lid,1.4,.035,.05,mat.signal,0,.57,z);
  const probe=assembly(group,'Reciprocating inspection probe');probe.position.x=x;probes.push(probe);
  mesh(probe,new THREE.CylinderGeometry(.11,.11,.65,24),mat.edge,0,.83,0);
  mesh(probe,new THREE.CylinderGeometry(.17,.11,.19,24),mat.dark,0,.41,0);
  mesh(probe,new THREE.CylinderGeometry(.085,.085,.028,24),mat.signal,0,.30,0);
 }
 for(const x of [-2,2]){box(bridge,.16,1.55,.22,mat.metal,x,.24,-.85);box(bridge,.05,1.12,.03,mat.accent,x,.26,-.71);}
 box(bridge,4.15,.27,.32,mat.metal,0,1.05,-.85);
 const display=assembly(group,'Comparator measurement electronics');box(display,.98,.53,.25,mat.dark,0,.54,-.66);
 const bars=[];for(let i=0;i<7;i++){const bar=box(display,.075,.25,.025,mat.signal,(i-3)*.115,.54,-.52);bars.push(bar);}
 let state;
 function update(t,time=0){t=progress(t);const open=phase(t,.20,1);
  bridge.position.set(0,open*1.8,-open*.8);display.position.set(0,open*1.2,open*.3);
  drums.forEach((d,i)=>{d.position.x=(i?1:-1)*(1.12+open*.65);d.position.y=-open*.25;samples[i].rotation.y=time*.23*(i?-.8:1);});
  lids.forEach((lid,i)=>{lid.position.set((i?1:-1)*(1.12+open*.72),open*1.5,open*.55);lid.rotation.z=(i?1:-1)*open*.24;});
  probes.forEach((probe,i)=>{probe.position.set((i?1:-1)*(1.12+open*.65),open*2.3+Math.sin(time*.65+i)*.055,0);});
  bars.forEach((bar,i)=>bar.scale.y=.45+.45*(.5+.5*Math.sin(time*.7+i*.8)));
  state={progress:t,open,carousel:samples[0].rotation.y};
 }
 update(0);return {group,update,get state(){return state;},dispose:()=>dispose(group)};
}
