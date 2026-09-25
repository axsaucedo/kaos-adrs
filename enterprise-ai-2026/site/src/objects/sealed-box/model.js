import * as THREE from 'three';

// All dimensions are millimetres. The instrument's vertical axis is Y.
export const cameraDefaults = { position: [235, 225, 295], target: [0, 22, 0], span: 295, near: 1, far: 1600 };
const ease = (a, b, t) => { const x = THREE.MathUtils.clamp((t-a)/(b-a),0,1); return x*x*(3-2*x); };
function rounded(w,h,r=2) {
  const s=new THREE.Shape(), x=-w/2, y=-h/2;
  s.moveTo(x+r,y); s.lineTo(x+w-r,y); s.quadraticCurveTo(x+w,y,x+w,y+r);
  s.lineTo(x+w,y+h-r); s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  s.lineTo(x+r,y+h); s.quadraticCurveTo(x,y+h,x,y+h-r);
  s.lineTo(x,y+r); s.quadraticCurveTo(x,y,x+r,y); return s;
}
function aperture(shape,x,y,w,h,r=1) { const p=new THREE.Path(rounded(w,h,r).getPoints(32).map(v=>v.add(new THREE.Vector2(x,y)))); shape.holes.push(p); }
function plateGeometry(w,d,h,r=2,holes=[]) {
  const shape=rounded(w,d,r); for(const hole of holes) aperture(shape,...hole);
  const g=new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:true,bevelSegments:5,steps:1,bevelSize:Math.min(.28,h*.2),bevelThickness:Math.min(.4,h*.2),curveSegments:32});
  g.rotateX(-Math.PI/2); g.translate(0,-h/2,0); g.computeVertexNormals(); return g;
}
function grain(brushed=false) {
  const c=document.createElement('canvas'); c.width=c.height=1024; const ctx=c.getContext('2d');
  const data=ctx.createImageData(1024,1024); let seed=37;
  const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const rows=Array.from({length:1024},()=>rnd());
  for(let y=0;y<1024;y++)for(let x=0;x<1024;x++){const i=(y*1024+x)*4; const v=brushed?150+rows[y]*55+rnd()*16:150+rnd()*65;data.data[i]=data.data[i+1]=data.data[i+2]=v;data.data[i+3]=255;}
  ctx.putImageData(data,0,0); const tex=new THREE.CanvasTexture(c); tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(2,2);tex.anisotropy=16; return tex;
}
export function createSealedBox() {
  const group=new THREE.Group(); group.name='Sealed instrument';
  const brushed=grain(true), polymer=grain();
  const mats={
    aluminium:new THREE.MeshPhysicalMaterial({color:0x484f52,metalness:.94,roughness:.49,roughnessMap:brushed,bumpMap:brushed,bumpScale:.045,anisotropy:.75,anisotropyRotation:Math.PI/2,clearcoat:.16,clearcoatRoughness:.42}),
    edge:new THREE.MeshPhysicalMaterial({color:0xb0b4b5,metalness:1,roughness:.27,roughnessMap:brushed,anisotropy:.6}),
    dark:new THREE.MeshPhysicalMaterial({color:0x171a1b,metalness:.45,roughness:.49,roughnessMap:brushed,anisotropy:.5}),
    black:new THREE.MeshPhysicalMaterial({color:0x080b0c,metalness:.16,roughness:.6,roughnessMap:polymer,bumpMap:polymer,bumpScale:.028,clearcoat:.2,clearcoatRoughness:.5}),
    pcb:new THREE.MeshPhysicalMaterial({color:0x172624,metalness:.24,roughness:.63,roughnessMap:polymer}),
    chip:new THREE.MeshStandardMaterial({color:0x101314,roughness:.76,roughnessMap:polymer}),
    gold:new THREE.MeshStandardMaterial({color:0x98845a,metalness:.82,roughness:.43}),
    ceramic:new THREE.MeshStandardMaterial({color:0x636159,roughness:.7}),
    silk:new THREE.MeshBasicMaterial({color:0xa2aaa6}),
  };
  const moving=[], dimMaterials=new Set(), labels={};
  function mesh(parent,geo,mat,pos=[0,0,0]){const m=new THREE.Mesh(geo,mat);m.position.set(...pos);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
  function plate(p,w,d,h,mat,pos=[0,0,0],r=2,holes=[]){return mesh(p,plateGeometry(w,d,h,r,holes),mat,pos);}
  function cylinder(p,r,h,mat,pos,rs=64){return mesh(p,new THREE.CylinderGeometry(r,r,h,rs,1),mat,pos);}
  function part(name,base,offset,start,end){const g=new THREE.Group();g.name=name;g.position.set(...base);group.add(g);moving.push({g,base:new THREE.Vector3(...base),offset:new THREE.Vector3(...offset),start,end});labels[name]=g;return g;}
  function text(p,words,w,d,pos,color='#b4b9b7',size=40){const c=document.createElement('canvas');c.width=1024;c.height=256;const ctx=c.getContext('2d');ctx.clearRect(0,0,1024,256);ctx.fillStyle=color;ctx.font=`${size}px monospace`;ctx.textBaseline='middle';ctx.fillText(words,24,128);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace; const mat=new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});const m=mesh(p,new THREE.PlaneGeometry(w,d),mat,pos);m.rotation.x=-Math.PI/2;return m;}
  function screw(p,pos){const g=new THREE.Group();g.position.set(...pos);p.add(g);cylinder(g,1.1,7,mats.edge,[0,-2,0]);const sh=rounded(4.6,4.6,2.2);const hole=new THREE.Path();for(let i=0;i<6;i++){const a=i*Math.PI/3; i?hole.lineTo(Math.cos(a)*.87,Math.sin(a)*.87):hole.moveTo(Math.cos(a)*.87,Math.sin(a)*.87);}hole.closePath();sh.holes.push(hole);const geom=new THREE.ExtrudeGeometry(sh,{depth:1.1,bevelEnabled:true,bevelSegments:4,bevelSize:.15,bevelThickness:.15,curveSegments:32});geom.rotateX(-Math.PI/2);mesh(g,geom,mats.edge);cylinder(g,.85,.1,mats.chip,[0,.05,0]);for(let i=0;i<7;i++){const ring=mesh(g,new THREE.TorusGeometry(1.12,.12,8,32),mats.dark,[0,-5+i*.65,0]);ring.rotation.x=Math.PI/2;}return g;}
  const mounting=[[-77,-50],[77,-50],[-77,50],[77,50]];
  const base=part('Chassis',[0,-12,0],[0,-38,0],.23,.63);
  plate(base,172,118,3,mats.dark,[0,0,0],6,mounting.map(([x,z])=>[x,z,3,3,1.4]));
  // Continuous hollow extrusion: a real 2 mm enclosure wall.
  const wall=rounded(172,118,6);aperture(wall,0,0,167,113,4.5);
  const wallGeo=new THREE.ExtrudeGeometry(wall,{depth:29,bevelEnabled:true,bevelSegments:5,bevelSize:.4,bevelThickness:.35,curveSegments:32});wallGeo.rotateX(-Math.PI/2);
  mesh(base,wallGeo,mats.aluminium,[0,1,0]);
  for(const [x,z]of mounting){cylinder(base,3.5,10,mats.aluminium,[x,7,z]);cylinder(base,1.3,.1,mats.chip,[x,12.1,z]);}
  for(const [x,z]of [[-65,-40],[65,-40],[-65,40],[65,40]])plate(base,15,12,2,mats.black,[x,-3,z],3);
  text(base,'ASTRA   /   SB—09',65,16,[-38,2.1,27],'#939b9b',39);
  const cover=part('Enclosure',[0,20.5,0],[-16,97,-24],.04,.43);
  const vent=[];for(let i=0;i<18;i++)vent.push([-55+i*3.3,-29,1.8,29,.8]);
  plate(cover,172,118,2.5,mats.aluminium,[0,0,0],6,[...vent,...mounting.map(([x,z])=>[x,z,5.4,5.4,2.6])]);
  // A thin underside lip nests inside the chassis, visible only in the exploded state.
  const lip=rounded(165,111,4);aperture(lip,0,0,162,108,3);const lg=new THREE.ExtrudeGeometry(lip,{depth:2,bevelEnabled:true,bevelSegments:3,bevelSize:.2,bevelThickness:.2,curveSegments:32});lg.rotateX(-Math.PI/2);mesh(cover,lg,mats.dark,[0,-3.6,0]);
  text(cover,'A S T R A',45,11,[-52,1.69,29],'#303536',56);
  text(cover,'SEALED EXECUTION INSTRUMENT',65,10,[-42,1.7,40],'#424849',25);
  text(cover,'SB–09 / 001',27,7,[62,1.7,42],'#44494a',37);
  for(const [x,z]of mounting){const fast=part('Fastener '+x+','+z,[x,22.5,z],[-16,118,-24],0,.25);screw(fast,[0,0,0]);}
  const board=part('Logic board',[0,-3,0],[-8,25,8],.2,.55);
  plate(board,153,100,1.7,mats.pcb,[0,0,0],3,mounting.map(([x,z])=>[x*.92,z*.9,3,3,1.4]));
  // Silkscreen, tracks and via rings are drawn at fabrication scale.
  const c=document.createElement('canvas');c.width=2048;c.height=1365;const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);
  ctx.strokeStyle='#5a6960';ctx.lineWidth=1.6;
  for(let i=0;i<74;i++){const x=70+(i*137)%1860,y=90+(i*173)%1170;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+30,y);ctx.lineTo(x+65,y+35);ctx.lineTo(x+115,y+35);ctx.stroke();ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.stroke();}
  ctx.strokeStyle='#bac2ae';ctx.fillStyle='#bec5b7';ctx.font='15px monospace';
  for(let i=0;i<38;i++){const x=80+(i*173)%1820,y=80+(i*131)%1130;ctx.strokeRect(x,y,52,27);ctx.fillText('R'+(102+i),x,y-8);}
  ctx.font='21px monospace';ctx.fillText('ASTRA  /  SANDBOX CONTROLLER',85,1250);ctx.fillText('REV 09.3   •   94V–0',1530,1250);
  const pcbtex=new THREE.CanvasTexture(c);pcbtex.colorSpace=THREE.SRGBColorSpace;
  const silkscreen=mesh(board,new THREE.PlaneGeometry(152,99),new THREE.MeshBasicMaterial({map:pcbtex,transparent:true,depthWrite:false}),[0,1.34,0]);silkscreen.rotation.x=-Math.PI/2;
  for(let i=0;i<60;i++){const x=-65+(i*19.7)%130,z=-41+(i*13.1)%82;if(x>6&&z>-29&&z<40)continue;plate(board,2.8,1.5,1,mats.ceramic,[x,1.8,z],.15);for(const dx of [-1.5,1.5])plate(board,.6,1.65,.9,mats.edge,[x+dx,1.7,z],.1);}
  for(const [x,z,w,d]of [[-50,-24,15,15],[-21,-25,12,16],[-45,22,18,17],[0,38,13,10],[-65,8,8,12]]){
    plate(board,w,d,2,mats.chip,[x,2.2,z],.7);text(board,'U'+Math.round(x*x+z*z),w,d/2,[x,3.5,z],'#89918a',62);
    for(let i=0;i<8;i++)for(const side of [-1,1])plate(board,2,.55,.45,mats.edge,[x+side*(w/2+.8),1.6,z-d/2+1+i*(d-2)/7],.1);
  }
  for(let i=0;i<7;i++){cylinder(board,2.8,6,mats.dark,[-67+i*8,4,-39]);cylinder(board,2.45,.3,mats.edge,[-67+i*8,7.15,-39]);}
  const connectors=part('Connector bank',[0,0,-46],[10,20,-53],.29,.62);
  plate(connectors,128,11,1.5,mats.pcb,[0,0,0],1);
  for(let i=0;i<4;i++){const x=-44+i*26;const sh=rounded(18,10,1);aperture(sh,0,0,14.5,7,.7);const geo=new THREE.ExtrudeGeometry(sh,{depth:11,bevelEnabled:true,bevelSize:.25,bevelThickness:.25,bevelSegments:4,curveSegments:24});mesh(connectors,geo,mats.edge,[x,6,-6]);plate(connectors,13,8,1.2,mats.chip,[x,3,-1],.5);for(let j=0;j<7;j++)plate(connectors,.65,6,.4,mats.gold,[x-4.5+j*1.5,4,-2],.1);}
  const heat=part('Thermal array',[-43,9,-17],[-53,47,-12],.3,.64);
  plate(heat,47,39,2.5,mats.dark,[0,0,0],2);
  for(let i=0;i<14;i++)plate(heat,1.15,36,8,mats.aluminium,[-21+i*3.2,5,0],.48);
  for(const x of [-18,18])screw(heat,[x,1.7,16]);
  const shield=part('RF shield',[-43,8,27],[-39,37,48],.34,.67);
  plate(shield,37,29,1,mats.edge,[0,4,0],2);
  for(const x of [-18,18])plate(shield,1,28,7,mats.aluminium,[x,0,0],.3);
  for(const z of [-14,14])plate(shield,36,1,7,mats.aluminium,[0,0,z],.3);
  text(shield,'RF / 02',28,8,[0,4.8,0],'#545b5c',58);
  const core=part('Sealed core',[35,9,8],[110,48,15],.38,.77);
  const coreMat=mats.black.clone();coreMat.color.setHex(0x101415);coreMat.roughness=.44;coreMat.metalness=.1;coreMat.envMapIntensity=.32;coreMat.clearcoat=.1;
  // One continuous solid. No cap, division, aperture or detachable face.
  plate(core,62,67,13,coreMat,[0,0,0],4);
  text(core,'A S T R A   /   0 9',43,8,[-4,6.94,-22],'#7e8989',39);
  text(core,'SANDBOX',37,8,[-7,6.95,20],'#4f5a59',37);
  const indicatorMat=new THREE.MeshStandardMaterial({color:0xb8f7d7,emissive:0x76eeb5,emissiveIntensity:2,roughness:.38});
  plate(core,3.5,.65,.08,indicatorMat,[22,6.96,22],.3);
  const statusBezel=plate(base,13,4.5,.7,mats.black,[60,13,59.6],1);
  statusBezel.rotation.x=Math.PI/2;
  for(const x of [57,63]){
    const status=mesh(base,new THREE.SphereGeometry(.9,20,12),indicatorMat,[x,13,60.25]);status.name='Front status LED';
  }
  const light=new THREE.PointLight(0x9fffd2,.4,12,2);light.position.set(22,8,22);core.add(light);
  // A replaceable power daughterboard sits within the cover clearance. Its
  // socket, retaining screws and exposed contacts explain the service action.
  const cartridge=new THREE.Group();cartridge.name='Socketed power cartridge';core.add(cartridge);
  const modulePcb=new THREE.MeshStandardMaterial({color:0x28453e,metalness:.2,roughness:.63});
  plate(cartridge,52,42,.8,modulePcb,[0,7.5,-2],2);
  for(const x of [-22,22])for(const z of [-18,14]){
    cylinder(cartridge,1.55,.65,mats.edge,[x,8.3,z],24);
    cylinder(cartridge,.68,.7,mats.chip,[x,8.6,z],16);
  }
  const faultChipMat=new THREE.MeshStandardMaterial({color:0x333b3b,emissive:0xff1608,emissiveIntensity:0,roughness:.52,metalness:.15});
  const faultChip=plate(cartridge,15,17,1.6,faultChipMat,[3,8.9,-3],1);
  faultChip.name='Faulty power regulator';
  for(const x of [-6,12])for(let i=0;i<7;i++)plate(cartridge,2,.6,.45,mats.gold,[x,8.2,-10+i*2.25],.1);
  for(const [x,z]of [[-15,-8],[-15,4],[17,6]]){
    plate(cartridge,7,7,1.3,mats.chip,[x,8.7,z],1);
    for(let k=0;k<4;k++)plate(cartridge,5,.35,.3,mats.edge,[x,9.5,z-1.5+k],.1);
  }
  for(let i=0;i<9;i++)plate(cartridge,2.4,4,.2,mats.gold,[-18+i*4.5,7.95,17],.1);
  text(cartridge,'PWR–03  /  SERVICE',29,4,[0,8.1,-17],'#c3d1c5',30);
  const cleanChipMat=faultChipMat.clone();cleanChipMat.color.setHex(0x344c45);cleanChipMat.emissive.setHex(0x55dfb0);cleanChipMat.emissiveIntensity=.22;
  const cleanModuleMat=modulePcb.clone();cleanModuleMat.emissive.setHex(0x164c39);cleanModuleMat.emissiveIntensity=.15;
  const cleanIndicator=indicatorMat.clone();
  const replacement=core.clone(true);replacement.name='Replacement power cartridge';group.add(replacement);
  replacement.traverse(o=>{if(o.material===faultChipMat){o.material=cleanChipMat;o.name='Replacement power regulator';}if(o.material===modulePcb)o.material=cleanModuleMat;if(o.material===indicatorMat)o.material=cleanIndicator;if(o.isLight)o.intensity=0;});
  labels['Faulty cartridge']=core;labels['Replacement cartridge']=replacement;

  // Short surface discharges, confined to the damaged regulator and its pins.
  // Each path is assigned from absolute time so reversing a slide cannot leave
  // stale vertices or keep an electrical flash alive.
  const arcMat=new THREE.LineBasicMaterial({color:0xcdeeff,transparent:true,opacity:0,depthWrite:false,toneMapped:false});
  const localArcMat=arcMat.clone();
  const arcs=[];
  for(let j=0;j<3;j++){
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(9*3),3));
    const arc=new THREE.Line(geo,localArcMat);arc.name='Regulator discharge '+j;arc.frustumCulled=false;core.add(arc);arcs.push(arc);
  }
  const enclosureArcs=[];
  for(let j=0;j<5;j++){
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(15*3),3));
    const arc=new THREE.Line(geo,arcMat);arc.name='Enclosure seam discharge '+j;arc.frustumCulled=false;group.add(arc);enclosureArcs.push(arc);
  }
  // Soft sprites rise from the damaged regulator. The radial data texture is
  // local, cheap and has no external image or render-target dependency.
  const smokeData=new Uint8Array(32*32*4);
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){
    const i=(y*32+x)*4,r=Math.hypot((x-15.5)/15.5,(y-15.5)/15.5);
    smokeData[i]=smokeData[i+1]=smokeData[i+2]=255;smokeData[i+3]=Math.round(255*Math.max(0,1-r*r)**3);
  }
  const smokeTexture=new THREE.DataTexture(smokeData,32,32);smokeTexture.needsUpdate=true;smokeTexture.magFilter=THREE.LinearFilter;
  const smoke=[];
  for(let i=0;i<8;i++){
    const material=new THREE.SpriteMaterial({map:smokeTexture,color:0xc4c9cb,transparent:true,opacity:0,depthWrite:false});
    const sprite=new THREE.Sprite(material);sprite.name='Fault smoke '+i;core.add(sprite);smoke.push(sprite);
  }
  for(const p of moving)if(p.g!==core)p.g.traverse(o=>{if(o.material)for(const m of [o.material].flat())dimMaterials.add(m);});
  const originals=new Map([...dimMaterials].map(m=>[m,{color:m.color.clone(),env:m.envMapIntensity,roughness:m.roughness}]));
  // Dashed projection lines connect genuinely moving assemblies, and disappear at the boundary.
  const guideMat=new THREE.LineDashedMaterial({color:0x687675,transparent:true,opacity:0,dashSize:1,gapSize:2,depthWrite:false});
  const guides=moving.filter(p=>!p.g.name.startsWith('Fastener')).map(p=>{const g=new THREE.BufferGeometry().setFromPoints([p.base,p.base]);const line=new THREE.Line(g,guideMat);group.add(line);return {p,line};});
  function update(t,time=0,options={}){t=THREE.MathUtils.clamp(Number.isFinite(t)?t:0,0,1);time=Number.isFinite(time)?time:0;
    const bounded=value=>THREE.MathUtils.clamp(Number.isFinite(value)?value:0,0,1);
    const fault=bounded(options.fault),repair=bounded(options.repair);
    for(const [i,p] of moving.entries()){p.g.position.copy(p.base).addScaledVector(p.offset,ease(p.start,p.end,t));const hover=ease(p.start,p.end,t);p.g.position.y+=Math.sin(time*.65+i*1.7)*hover*.9;p.g.position.x+=Math.sin(time*.39+i*2.1)*hover*.35;}
    const dim=ease(.72,.85,t)*(1-.65*Math.max(fault,repair));for(const [m,original]of originals){m.color.copy(original.color).multiplyScalar(1-dim*.94);if(original.env!==undefined)m.envMapIntensity=original.env*(1-dim*.9);if(original.roughness!==undefined)m.roughness=THREE.MathUtils.lerp(original.roughness,.9,dim);}
    const remove=ease(.03,.52,repair),insert=ease(.36,.93,repair);
    replacement.position.copy(core.position).add(new THREE.Vector3(2300*(1-insert),45*(1-insert),-18*(1-insert)));
    replacement.rotation.z=-.12*(1-insert);replacement.visible=repair>.30;
    core.position.x-=2300*remove;core.position.y+=46*ease(.03,.24,repair);
    core.rotation.z=.24*remove;core.visible=repair<.64;
    const active=fault*(1-ease(.3,.65,repair));
    const cycle=((time%1.85)+1.85)%1.85;
    const burst=(1-ease(.018,.14,cycle))*ease(0,.012,cycle)+.65*ease(.205,.218,cycle)*(1-ease(.23,.285,cycle));
    const flash=active*burst;
    faultChipMat.color.setHex(0x333b3b).lerp(new THREE.Color(0xff2010),active);
    faultChipMat.emissiveIntensity=active*(2.8+.55*Math.sin(time*2.4)+flash*3.8);
    modulePcb.color.setHex(0x28453e).lerp(new THREE.Color(0xb81810),active);
    modulePcb.emissive.setHex(0xff1808);modulePcb.emissiveIntensity=active*(.55+flash*.8);
    indicatorMat.color.setHex(0xb8f7d7).lerp(new THREE.Color(0xff6048),active);indicatorMat.emissive.setHex(0x76eeb5).lerp(new THREE.Color(0xff2810),active);
    indicatorMat.emissiveIntensity=2*(1-active)+active*(1.55+.8*Math.sin(time*6.8));
    light.color.setHex(0x9fffd2).lerp(new THREE.Color(0xff381c),active);light.intensity=core.visible?.4+flash*1.5:0;
    cover.rotation.x=active*(.012*Math.sin(time*3.4)+burst*.027)*(1-ease(.25,.5,t));
    cover.position.y+=active*(.35+.55*Math.sin(time*3.4)+burst*1.5)*(1-ease(.25,.5,t));
    arcMat.opacity=Math.min(1,flash*1.7);
    localArcMat.opacity=Math.min(1,active*(.23+.07*Math.sin(time*9))+flash*1.7);
    for(const [j,arc]of arcs.entries()){
      arc.visible=active>.005&&core.visible;const points=arc.geometry.attributes.position;
      for(let i=0;i<9;i++){const u=i/8,envelope=Math.sin(u*Math.PI);points.setXYZ(i,-9+24*u,9.8+envelope*(4+j*.65+Math.sin(time*61+i*2.9+j)*1.5),-7+j*4+envelope*Math.sin(time*47+i*2.1+j)*1.8);}
      points.needsUpdate=true;
    }
    for(const [j,arc]of enclosureArcs.entries()){
      arc.visible=flash>.005;const points=arc.geometry.attributes.position;
      const side=j%2?1:-1;
      for(let i=0;i<15;i++){
        const u=i/14,wave=Math.sin(u*Math.PI),jitter=Math.sin(time*73+i*4.1+j*2.7);
        // Front perimeter arcs remain legible with the lid almost closed.
        points.setXYZ(i,side*(22+j*5+u*37)+wave*jitter*3.7,cover.position.y+2+wave*(5+j*1.7+jitter*2.5),60+wave*(7+j*1.5));
      }
      points.needsUpdate=true;
    }
    for(const [i,sprite]of smoke.entries()){
      // A new puff is born at each electrical burst, then drifts and dissipates.
      const age=(((time-i*.12)%1.85)+1.85)%1.85/1.85;
      sprite.visible=active>.005&&core.visible;
      // Local coordinates keep every puff attached to the actual faulty module
      // through lid opening, exploded inspection and the departing repair part.
      sprite.position.set(3+Math.sin(age*5+i)*age*11,10.1+age*59,-3+Math.sin(age*3+i)*age*8);
      sprite.scale.setScalar(9+age*27);sprite.material.rotation=Math.sin(time*.12+i)*.45;
      sprite.material.opacity=active*.42*Math.sin(Math.PI*age)*(1-age*.35);
    }
    group.userData.state={t,time,fault,repair,activeFault:active,flash,oldRemoved:remove,replacementSeated:insert,parts:moving.length,faultyVisible:core.visible,replacementVisible:replacement.visible,faultyCartridgePosition:core.position.toArray(),smokeOrigin:[3,10.1,-3],smokeAttachedTo:core.name,localDischargeOpacity:localArcMat.opacity,replacementFault:0};
    guideMat.opacity=.2*ease(.16,.35,t)*(1-ease(.7,.84,t));
    for(const {p,line}of guides){const a=line.geometry.attributes.position;a.setXYZ(0,...p.base.toArray());a.setXYZ(1,...p.g.position.toArray());a.needsUpdate=true;line.computeLineDistances();}
  }
  function dispose(){const gs=new Set(),ms=new Set(),ts=new Set([brushed,polymer]);group.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)for(const m of [o.material].flat()){ms.add(m);for(const v of Object.values(m))if(v?.isTexture)ts.add(v);}});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());group.removeFromParent();}
  update(0);return {group,update,dispose,anchors:labels};
}
export default createSealedBox;
