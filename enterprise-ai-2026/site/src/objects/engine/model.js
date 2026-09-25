import * as THREE from 'three';
import { mechanismState, TAU } from './kinematics.js';

export const cameraDefaults = { position: [280, 185, 390], target: [15, 54, 0], fov: 33 };
const Y = new THREE.Vector3(0, 1, 0);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Micrograin is linear material data. A small tiled texture avoids building two
// megapixel canvases synchronously when the engine is first presented.
function surfaceTexture(kind) {
  const size = 256, pixels = new Uint8Array(size * size * 4);
  let seed = 7103; const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const lines = Array.from({ length: size }, () => random());
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = (y * size + x) * 4;
    const n = kind === 'metal' ? 150 + lines[y] * 45 + random() * 17 : 175 + random() * 46;
    pixels[i] = pixels[i + 1] = pixels[i + 2] = n; pixels[i + 3] = 255;
  }
  const texture = new THREE.DataTexture(pixels, size, size);
  texture.needsUpdate = true; texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter; texture.magFilter = THREE.LinearFilter;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(kind === 'metal' ? 2 : 5, kind === 'metal' ? 2 : 5); texture.anisotropy = 16;
  return texture;
}
function roundRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
function hole(shape, x, y, r) { const p = new THREE.Path(); p.absarc(x, y, r, 0, TAU, true); shape.holes.push(p); }
function ringShape(outer, inner) { const s = new THREE.Shape(); s.absarc(0, 0, outer, 0, TAU); if (inner) hole(s, 0, 0, inner); return s; }
function extrude(shape, depth, bevel = .45) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, steps: 1, bevelEnabled: bevel > 0, bevelSegments: 4, bevelSize: bevel, bevelThickness: bevel, curveSegments: 24 });
  g.translate(0, 0, -depth / 2); return g;
}
// A 20° involute, sampled on each flank; proper root clearance and 2:1 pitch circles.
function gearShape(teeth, mod = 1.6) {
  const pitch = teeth * mod / 2, base = pitch * Math.cos(Math.PI / 9), root = pitch - 1.25 * mod, tip = pitch + mod;
  const inv = r => { const a = Math.acos(Math.min(1, base / r)); return Math.tan(a) - a; };
  const half = Math.PI / (2 * teeth), ip = inv(pitch), pts = [];
  for (let k = 0; k < teeth; k++) {
    const c = k * TAU / teeth;
    const p = (r, a) => pts.push(new THREE.Vector2(r * Math.cos(a), r * Math.sin(a)));
    p(root, c - Math.PI / teeth); p(root, c - half - ip);
    for (let j = 0; j <= 8; j++) { const r = Math.max(base, root) + (tip - Math.max(base, root)) * j / 8; p(r, c - half - ip + inv(r)); }
    for (let j = 8; j >= 0; j--) { const r = Math.max(base, root) + (tip - Math.max(base, root)) * j / 8; p(r, c + half + ip - inv(r)); }
    p(root, c + half + ip); p(root, c + Math.PI / teeth);
  }
  return new THREE.Shape(pts);
}

export function createEngine() {
  const group = new THREE.Group(); group.name = 'AG–01 / governed four-stroke';
  const metalMap = surfaceTexture('metal'), grain = surfaceTexture('polymer');
  const materials = {
    aluminum: new THREE.MeshPhysicalMaterial({ color: 0x747d80, metalness: .93, roughness: .36, roughnessMap: metalMap, bumpMap: metalMap, bumpScale: .035, anisotropy: .65, anisotropyRotation: Math.PI / 2, clearcoat: .15, clearcoatRoughness: .5 }),
    edge: new THREE.MeshPhysicalMaterial({ color: 0xb5bdbf, metalness: .94, roughness: .28, roughnessMap: metalMap, anisotropy: .5 }),
    steel: new THREE.MeshPhysicalMaterial({ color: 0x343c3f, metalness: .96, roughness: .31, roughnessMap: metalMap, anisotropy: .35, clearcoat: .25 }),
    black: new THREE.MeshPhysicalMaterial({ color: 0x161b1d, metalness: .18, roughness: .57, roughnessMap: grain, bumpMap: grain, bumpScale: .06, clearcoat: .12, clearcoatRoughness: .55 }),
    // The removable shields are coated cast metal, distinct from the darker
    // intake hose and bed. Retain diffuse response so their front faces read.
    graphite: new THREE.MeshPhysicalMaterial({ color: 0x505c60, metalness: .35, roughness: .54, roughnessMap: grain, bumpMap: grain, bumpScale: .025, clearcoat: .18, clearcoatRoughness: .45 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x0b1010, roughness: .72, roughnessMap: grain }),
    accent: new THREE.MeshPhysicalMaterial({ color: 0x9bdcbc, metalness: .55, roughness: .3, roughnessMap: metalMap, clearcoat: .35 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x060a0b, metalness: .5, roughness: .48 }),
  };
  const { aluminum, edge, steel, black, graphite, rubber, accent, dark } = materials;
  const geometries = new Set(), textures = new Set([metalMap, grain]);
  const mesh = (geo, mat, parent, x = 0, y = 0, z = 0) => { geometries.add(geo); const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  const sub = (parent, name, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); parent.add(g); return g; };
  const plate = (parent, w, h, d, mat, x = 0, y = 0, z = 0, r = 3, holes = []) => {
    const s = roundRect(w, h, r); for (const [hx, hy, hr] of holes) hole(s, hx, hy, hr);
    return mesh(extrude(s, d, .5), mat, parent, x, y, z);
  };
  const disk = (parent, r, d, mat, x = 0, y = 0, z = 0, inner = 0) => mesh(extrude(ringShape(r, inner), d, .3), mat, parent, x, y, z);
  const cylinder = (parent, r, h, mat, x = 0, y = 0, z = 0) => {
    const e = Math.min(.35, r * .12, h * .12);
    const pts = [new THREE.Vector2(0, -h / 2), new THREE.Vector2(r - e, -h / 2)];
    for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; pts.push(new THREE.Vector2(r - e + e * Math.sin(a), -h / 2 + e - e * Math.cos(a))); }
    pts.push(new THREE.Vector2(r, h / 2 - e));
    for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; pts.push(new THREE.Vector2(r - e + e * Math.cos(a), h / 2 - e + e * Math.sin(a))); }
    pts.push(new THREE.Vector2(0, h / 2));
    return mesh(new THREE.LatheGeometry(pts, 64), mat, parent, x, y, z);
  };
  const rod = (parent, a, b, r, mat = steel) => { const m = cylinder(parent, r, 1, mat); setRod(m, a, b); return m; };
  function setRod(m, a, b) { const delta = b.clone().sub(a); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(Y, delta.clone().normalize()); m.scale.y = delta.length(); }
  const torus = (parent, radius, tube, mat, x = 0, y = 0, z = 0) => mesh(new THREE.TorusGeometry(radius, tube, 10, 80), mat, parent, x, y, z);
  const bolts = [];
  function bolt(parent, x, y, z, size = 2) {
    disk(parent, size * 1.42, .5, steel, x, y, z);
    const s = new THREE.Shape(); for (let i = 0; i <= 6; i++) { const a = i / 6 * TAU; i ? s.lineTo(size * Math.cos(a), size * Math.sin(a)) : s.moveTo(size, 0); }
    const h = new THREE.Path(); for (let i = 0; i <= 6; i++) { const a = -i / 6 * TAU; i ? h.lineTo(size * .48 * Math.cos(a), size * .48 * Math.sin(a)) : h.moveTo(size * .48, 0); } s.holes.push(h);
    const b = mesh(extrude(s, 1.7, .14), edge, parent, x, y, z + 1.1); bolts.push(b); return b;
  }
  function label(parent, text, w, h, x, y, z, color = '#bbc1bf') {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const ctx = c.getContext('2d');
    ctx.fillStyle = color; ctx.font = '38px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 512, 64);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; textures.add(map);
    const mat = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }); materials['label' + Object.keys(materials).length] = mat;
    return mesh(new THREE.PlaneGeometry(w, h), mat, parent, x, y, z);
  }
  const engine = sub(group, 'Engine / working core');
  const governor = sub(group, 'Centrifugal governor + throttle feedback', 96, 0, 12);

  // The mounting bed: pierced anodised rails with captured feet.
  const bed = sub(engine, 'Mounting bed');
  const base = plate(bed, 126, 65, 7, black, 18, -46, 0, 7, [[-50,-22,3],[50,-22,3],[-50,22,3],[50,22,3]]); base.rotation.x = -Math.PI / 2;
  for (const x of [-31, 67]) for (const z of [-22, 22]) { cylinder(bed, 5, 4, rubber, x, -52, z); const b = sub(bed, 'Captured bed fastener', x, -41, z); b.rotation.x = -Math.PI/2; bolt(b,0,0,0,2.3); }
  for (const z of [-19,19]) plate(bed, 87, 9, 6, aluminum, 3, -38, z, 2);

  // Split crankcase has real shaft apertures, wall thickness and perimeter recesses.
  const cases = [];
  for (const side of [-1, 1]) {
    const casing = sub(engine, side > 0 ? 'Front crankcase service cover' : 'Rear crankcase service cover', 0, 0, side * 22);
    const outline = roundRect(79, 76, 18); hole(outline, 0, 0, 12);
    for (const x of [-28,28]) for (const y of [-25,25]) hole(outline,x,y,2.4);
    mesh(extrude(outline, 5, 1.1), aluminum, casing);
    const rim = roundRect(78,75,18); const rh = roundRect(71,68,16); rim.holes.push(new THREE.Path(rh.getPoints(96).reverse())); mesh(extrude(rim, 2, .3), edge, casing,0,0,side*3.3);
    const insert = roundRect(65,61,13); hole(insert,0,0,14); mesh(extrude(insert,1.6,.7),graphite,casing,0,0,side*4.5);
    disk(casing, 16, 2, steel, 0,0,side*6,10); torus(casing, 12.7,.55, edge,0,0,side*7.2);
    for (const x of [-28,28]) for (const y of [-25,25]) { const b = sub(casing,'Recessed cover screw',x,y,side*4); if(side<0)b.rotation.y=Math.PI; bolt(b,0,0,0,2); }
    for (let i=0;i<5;i++) plate(casing,18,1.1,.4,steel,0,-20+i*2,side*5.5,.4);
    if(side>0)label(casing,'ASTRA   /   AG–01',35,4,0,24,6.4);
    cases.push(casing);
  }
  // Oil-darkened internal bearing bulkheads remain in place as the covers withdraw.
  const bearingBulkheads=sub(engine,'Internal crankshaft bearing bulkheads');
  for(const z of [-14,14]) {
    const s=roundRect(65,66,16);hole(s,0,0,26);mesh(extrude(s,3,.7),steel,bearingBulkheads,0,0,z);
    for(const x of [-25,25])rod(bearingBulkheads,V(x,-22,-14),V(x,-22,14),2.2,edge);
  }
  const crank = sub(engine,'Crankshaft');
  const shaft = cylinder(crank,7,103,steel);shaft.rotation.x=Math.PI/2;
  for(const z of [-9,9]) {
    const cheek = new THREE.Shape(); cheek.absarc(0,-4,22,0,TAU); hole(cheek,0,13,7);
    mesh(extrude(cheek,6,1),steel,crank,0,0,z);
    disk(crank,7,1,edge,0,22,z>0?13:-13,3.5);
  }
  const crankPin=cylinder(crank,5.3,24,edge,0,22,0);crankPin.rotation.x=Math.PI/2;

  // Spoked flywheel, lightening holes and an engraved perimeter.
  const flywheel=sub(crank,'Flywheel',0,0,-48);
  disk(flywheel,43,9,steel,0,0,0,32);torus(flywheel,41.8,.7,edge,0,0,5);torus(flywheel,33,.45,edge,0,0,5);
  disk(flywheel,12,15,aluminum,0,0,0,7);
  for(let i=0;i<6;i++){const spoke=sub(flywheel,'Flywheel spoke');spoke.rotation.z=i*TAU/6;plate(spoke,8,26,6,aluminum,0,23,0,3);bolt(flywheel,9*Math.cos(i*TAU/6),9*Math.sin(i*TAU/6),8,1.2);}
  for(let i=0;i<60;i++){const a=i*TAU/60;const m=plate(flywheel,.4,i%5?1.4:2.7,.25,edge,39*Math.sin(a),39*Math.cos(a),5,.12);m.rotation.z=-a;}

  // True slider-crank: the complete conrod is a rigid body of fixed length.
  const conrod=sub(engine,'Connecting rod');
  const cs=new THREE.Shape();cs.moveTo(-5,0);cs.lineTo(-3.2,76);cs.quadraticCurveTo(0,80,3.2,76);cs.lineTo(5,0);cs.closePath();
  // A pierced web leaves two machined conrod rails.
  const web=new THREE.Path();web.moveTo(-1.4,15);web.lineTo(-1.4,60);web.quadraticCurveTo(0,63,1.4,60);web.lineTo(1.4,15);web.closePath();cs.holes.push(web);
  mesh(extrude(cs,4,.6),aluminum,conrod);disk(conrod,9,6,aluminum,0,0,0,5.4);disk(conrod,6,7,edge,0,76,0,3);
  for(const x of [-7,7])bolt(conrod,x,-3,4,1.3);
  const piston=sub(engine,'Piston');
  cylinder(piston,21.5,20,aluminum,0,0,0);
  for(const y of [4.9,7.2,9.2]){const r=torus(piston,21.6,.43,steel,0,y,0);r.rotation.x=Math.PI/2;}
  const wrist=cylinder(piston,3,46,steel,0,-2,0);wrist.rotation.x=Math.PI/2;
  for(const z of [-22,22])disk(piston,4,.4,steel,0,-2,z,2.5);
  const crown=cylinder(piston,18,.25,edge,0,10.1,0);

  // Two deliberately sectioned cylinder service shells, continuous bore and cooling fins.
  const barrels=[];
  for(const side of [-1,1]){
    const barrel=sub(engine,'Sectioned finned cylinder',0,0,0);
    const annulus=(outer,inner)=>{const s=new THREE.Shape();const start=side>0?0:Math.PI; s.absarc(0,0,outer,start+.025,start+Math.PI-.025,false);s.absarc(0,0,inner,start+Math.PI-.025,start+.025,true);s.closePath();return s;};
    const sleeve=mesh(extrude(annulus(25,22.2),70,.25),steel,barrel,0,79,0);sleeve.rotation.x=-Math.PI/2;
    for(let i=0;i<12;i++){const fin=mesh(extrude(annulus(i===0||i===11?30:32,24.5),2.2,.55),aluminum,barrel,0,46+i*6,0);fin.rotation.x=-Math.PI/2;}
    for(const x of [-27,27]){const rail=plate(barrel,5,72,5,steel,x,79,side*9,1.2);}
    barrels.push(barrel);
  }
  const beforeCylinderUpper=new Set(engine.children);
  for(const x of [-27,27])for(const z of [-18,18]){rod(engine,V(x,41,z),V(x,120,z),1.7,steel);const nut=sub(engine,'Cylinder stud nut',x,121,z);nut.rotation.x=-Math.PI/2;bolt(nut,0,0,0,2.2);}
  const head=sub(engine,'Cylinder head',0,120,0);
  for(let i=0;i<3;i++){const h=plate(head,64,55,2.6,aluminum,0,i*4,0,9,[[0,0,22.2],[-27,-18,2],[27,-18,2],[-27,18,2],[27,18,2]]);h.rotation.x=-Math.PI/2;}
  const valveCover=sub(engine,'Obsidian rocker cover',0,153,0);
  const cover=plate(valveCover,65,43,8,black,0,0,0,10);cover.rotation.x=-Math.PI/2;
  const seam=plate(valveCover,66,44,1,edge,0,-4,0,10,[[0,0,10]]);seam.rotation.x=-Math.PI/2;
  const vl=label(valveCover,'AG–01  /  OHV',37,5,0,4.7,0);vl.rotation.x=-Math.PI/2;
  for(const x of [-25,25]){const b=sub(valveCover,'Rocker cover screw',x,4.5,0);b.rotation.x=-Math.PI/2;bolt(b,0,0,0,2);}
  const spark=sub(engine,'Spark plug',1,132,-14);spark.rotation.x=-.32;
  cylinder(spark,2.6,14,edge);for(let i=0;i<5;i++)cylinder(spark,3,1.2,aluminum,0,2+i*1.7,0);cylinder(spark,1.2,5,steel,0,13,0);
  const cylinderUpperParts=engine.children.filter(part=>!beforeCylinderUpper.has(part));

  // Timing train in one plane: 20-tooth crank, 40-tooth cam, 20-tooth governor drive.
  const gears=[];
  for(const [x,n] of [[0,20],[48,40],[96,20]]){
    const gg=sub(x===96?governor:engine,n===40?'40T cam gear':'20T drive gear',x===96?0:x,0,x===96?23:35);
    const s=gearShape(n);hole(s,0,0,5.3);
    if(n===40)for(let j=0;j<6;j++){const a=j*TAU/6;hole(s,20*Math.cos(a),20*Math.sin(a),6.3);}
    else for(let j=0;j<3;j++){const a=j*TAU/3;hole(s,10*Math.cos(a),10*Math.sin(a),2.2);}
    mesh(extrude(s,5,.18),aluminum,gg);disk(gg,8,7,steel,0,0,0,3);bolt(gg,0,0,4,2.7);gears.push(gg);
  }
  const timingCover=sub(engine,'Timing drive guard',47,0,44);
  const ts=roundRect(129,78,21);hole(ts,-47,0,11);hole(ts,49,0,11);
  // Open inspection slots in the cover show the train turning at the start.
  for(const x of [-18,-6,6,18]) {const slot=roundRect(5,37,2.4);const pts=slot.getPoints(48).map(p=>new THREE.Vector2(p.x+x,p.y));ts.holes.push(new THREE.Path(pts.reverse()));}
  mesh(extrude(ts,2.5,.8),graphite,timingCover);
  // A continuous machined lip catches the front key without a luminous decal;
  // its opening leaves the real inspection slots and shaft apertures visible.
  const guardLip=roundRect(129,78,21);
  guardLip.holes.push(new THREE.Path(roundRect(125,74,19).getPoints(96).reverse()));
  mesh(extrude(guardLip,.65,.2),edge,timingCover,0,0,2.05);
  for(const x of [-51,51])for(const y of [-25,25])bolt(timingCover,x,y,2.3,2);
  label(timingCover,'TIMING  /  2:1',35,4,0,-27,2.7);

  // Cam lobes match the analytic valve law, rather than free-spinning decorative ovals.
  const beforeValveTrain=new Set(engine.children);
  const cams=[], rockers=[], pushrods=[], valves=[], springs=[];
  const camshaft=cylinder(engine,4,48,steel,48,0,9);camshaft.rotation.x=Math.PI/2;
  for(let i=0;i<2;i++){
    const vx=i?10:-10,z=i?-8:7,pivotX=i?32:25,arm=pivotX-vx,pushArm=48-pivotX;
    const cg=sub(engine,i?'Exhaust cam':'Intake cam',48,0,z);
    const ps=[];
    for(let j=0;j<=256;j++){
      const a=j/256*TAU;
      // Contact point at +Y. Gear turns clockwise, mapping surface angle to cycle phase.
      const phase=((-2*(a-Math.PI/2))%(2*TAU)+2*TAU)%(2*TAU);
      const lo=i?3*Math.PI:0, hi=i?4*Math.PI:Math.PI;
      const lift=phase>lo&&phase<hi?7*Math.sin(Math.PI*(phase-lo)/(hi-lo))**2:0;
      const r=8+lift*pushArm/arm;ps.push(new THREE.Vector2(r*Math.cos(a),r*Math.sin(a)));
    }
    mesh(extrude(new THREE.Shape(ps),5,.4),steel,cg);cams.push(cg);
    rod(engine,V(pivotX,142,z-5),V(pivotX,142,z+5),3,steel);
    const rocker=sub(engine,'Rocker arm',pivotX,142,z);
    plate(rocker,arm+pushArm+7,5,5,aluminum,(pushArm-arm)/2,0,0,2.4,[[ -(pushArm-arm)/2,0,2]]);
    disk(rocker,4.5,6,edge,0,0,0,2.3);bolt(rocker,0,0,4,1.7);rockers.push({group:rocker,arm,pushArm,vx,pivotX,z});
    const valve=sub(engine,i?'Exhaust valve':'Intake valve',vx,0,z);
    cylinder(valve,1.5,28,edge,0,128,0);cylinder(valve,6.3,1.8,steel,0,114,0);cylinder(valve,4.3,1.4,edge,0,137,0);valves.push(valve);
    const pts=[];for(let j=0;j<=200;j++){const a=j/200*TAU*8;pts.push(V(Math.cos(a)*3.5,j/200,Math.sin(a)*3.5));}
    const spring=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),160,.53,6,false),steel,engine,vx,121,z);springs.push(spring);
    pushrods.push(rod(engine,V(48,8,z),V(48,142,z),1.35,edge));
    const guide=plate(engine,17,8,8,steel,46,78,z,2,[[2,0,2]]);
  }

  const valveTrainParts=engine.children.filter(part=>!beforeValveTrain.has(part));
  // Governor pedestal and spindle. The rear miter pair turns the drive through 90°.
  const pedestal=plate(governor,31,38,5,black,0,-23,0,6,[[0,0,7]]);
  const gb=plate(governor,44,35,5,aluminum,0,-45,0,4,[[-15,-10,2],[15,-10,2],[-15,10,2],[15,10,2]]);gb.rotation.x=-Math.PI/2;
  for(const y of [12,26])cylinder(governor,6,6,steel,0,y,0);
  cylinder(governor,3,99,edge,0,46,0);
  const drive=cylinder(governor,4,27,steel,0,0,10);drive.rotation.x=Math.PI/2;
  // Conical miter gears with individual chamfered teeth, equal angular velocity.
  function bevelGear(parent){const g=sub(parent,'1:1 miter gear');mesh(new THREE.CylinderGeometry(5,11,6,64),steel,g);for(let i=0;i<20;i++){const a=i*TAU/20;const tooth=plate(g,2,6,2,edge,8*Math.sin(a),0,8*Math.cos(a),.45);tooth.rotation.y=a;tooth.rotation.x=.6;}return g;}
  const miterA=bevelGear(governor);miterA.position.set(0,0,7);miterA.rotation.x=Math.PI/2;
  const miterB=bevelGear(governor);miterB.position.y=7;
  const rotor=sub(governor,'Governor flyweight rotor');
  cylinder(rotor,5.3,6,steel,0,83,0);plate(rotor,14,5,5,aluminum,0,83,0,2);cylinder(rotor,4,4,edge,0,88,0);
  const weights=[],arms=[];
  for(const side of [-1,1]){
    const weight=mesh(new THREE.SphereGeometry(7,40,28),steel,rotor);weights.push(weight);
    const upper=rod(rotor,V(0,83,0),V(side*21,60,0),1.9,edge);
    const lower=rod(rotor,V(side*21,60,0),V(0,37,0),1.5,aluminum);arms.push({upper,lower,side});
    const pin=disk(rotor,3,4,edge,side*21,60,0,1);weight.userData.pin=pin;
  }
  const sleeve=sub(governor,'Sliding collar and thrust bearing');
  cylinder(sleeve,6,8,aluminum);for(const y of [-3.5,3.5]){const r=torus(sleeve,6,.6,edge,0,y,0);r.rotation.x=Math.PI/2;}
  cylinder(sleeve,7.2,2,steel,0,-1,0);
  // Stationary fork engages the rotating collar's annular thrust race.
  const fork=sub(governor,'Stationary collar fork');
  for(const z of [-7,7])plate(fork,17,2.5,2,steel,5,0,z,1);rod(fork,V(13,0,-7),V(13,0,7),1.5,edge);
  const bellcrank=sub(governor,'Feedback bellcrank',30,37,8);
  plate(bellcrank,30,3.3,3,accent,-10,0,0,1.5);plate(bellcrank,3.3,18,3,accent,0,7,0,1.5);disk(bellcrank,3.6,5,steel,0,0,0,1.5);bolt(bellcrank,0,0,3,1.5);
  rod(governor,V(30,18,8),V(30,37,8),2,steel);
  rod(bellcrank,V(0,15,0),V(0,15,10),1.2,edge);
  const feedbackRod=rod(governor,V(21,44,8),V(37,67,8),1.35,accent);
  // Throttle body has an actual bore and rotating butterfly on a cross-shaft.
  const throttle=sub(governor,'Throttle / butterfly body',52,79,8);
  const throat=disk(throttle,11,15,aluminum,0,0,0,8.4);throat.rotation.y=Math.PI/2;const lip=torus(throttle,10.5,.5,edge,8,0,0);lip.rotation.y=Math.PI/2;
  const butterfly=sub(throttle,'Throttle butterfly');const flap=disk(butterfly,8,1,steel);flap.rotation.y=Math.PI/2;rod(butterfly,V(0,0,-10),V(0,0,10),1.1,edge);
  const lever=sub(throttle,'Throttle actuating lever',0,0,10);plate(lever,3,13,2,accent,0,-5,0,1.4);bolt(lever,0,0,2,1.4);
  // The inlet path goes to the cylinder; the collar linkage remains local and legible.
  const inletPoints=[V(140,79,20),V(130,100,-13),V(96,115,-23),V(36,117,-23),V(23,116,-10)];
  const inlet=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(inletPoints),100,6,32,false),black,engine);
  for(const y of [39,94]){const r=torus(governor,3.2,.7,steel,0,y,0);r.rotation.x=Math.PI/2;}
  label(governor,'ω  /  FEEDBACK',25,3.3,0,-31,3);

  // Reparent existing complete assemblies once. Identity wrapper transforms
  // preserve their operating coordinates; every remaining cover, bed and inlet
  // belongs to a fourth, retained housing assembly.
  const existingEngineParts=[...engine.children];
  const cylinderParts=new Set([piston,conrod,...barrels,...cylinderUpperParts,...valveTrainParts]);
  const crankParts=new Set([crank,bearingBulkheads,gears[0],gears[1]]);
  const cylinderAssembly=sub(engine,'Cylinder / piston / valve train assembly');
  const crankAssembly=sub(engine,'Crankshaft / flywheel / timing assembly');
  const accessories=sub(engine,'Housing / service covers / mounting bed assembly');
  for(const part of existingEngineParts)(cylinderParts.has(part)?cylinderAssembly:crankParts.has(part)?crankAssembly:accessories).add(part);

  const floating = [...cases, timingCover, valveCover, head, ...barrels, bed].map((part, i) => ({part, i, rotation: part.rotation.clone()}));
  function update(t, drive = null, time = 0, options = {}) {
    time=Number.isFinite(time)?time:0;
    const bounded=value=>THREE.MathUtils.clamp(Number.isFinite(value)?value:0,0,1);
    const ease=(value,start=0,end=1)=>{const u=bounded((value-start)/(end-start));return u*u*(3-2*u);};
    const openFront=bounded(options.openFront),componentRow=bounded(options.componentRow),row=ease(componentRow);
    const structure=mechanismState(t);
    const s=drive===null?structure:{...mechanismState(drive),covers:structure.covers,cylinder:structure.cylinder,isolate:structure.isolate,t:structure.t};
    const {theta}=s,covers=THREE.MathUtils.lerp(s.covers,.15,row),split=THREE.MathUtils.lerp(s.cylinder,.18,row),isolate=options.retainEngine?0:s.isolate*(1-row);
    crank.rotation.z=-theta; gears[0].rotation.z=-theta;gears[1].rotation.z=theta/2+Math.PI/40;gears[2].rotation.z=-theta;
    // Shaft direction is negative θ, so the crankpin is (r sin θ,r cos θ).
    piston.position.y=s.pistonY+2;
    conrod.position.set(s.crankX,s.crankY,0);conrod.rotation.z=Math.atan2(s.crankX,s.pistonY-s.crankY);
    for(let i=0;i<2;i++){
      const lift=i?s.exhaust:s.intake,r=rockers[i];
      // Camshaft rotates opposite the crank: θ/2. Profile phase uses the same contact law.
      cams[i].rotation.z=theta/2;
      const angle=Math.asin(lift/r.arm);r.group.rotation.z=angle;
      valves[i].position.x=r.pivotX-r.arm*Math.cos(angle);
      valves[i].position.y=-lift;springs[i].scale.y=16-lift;
      const end=V(r.pivotX+r.pushArm*Math.cos(angle),142+r.pushArm*Math.sin(angle),r.z);
      setRod(pushrods[i],V(end.x,8+lift*r.pushArm/r.arm,r.z),end);
    }
    cases[0].position.set(-16*covers,0,-22-42*covers);cases[1].position.set(-22*covers,-4*covers,22+55*covers);
    timingCover.position.set(47+21*covers,0,44+69*covers);
    valveCover.position.y=153+50*covers;head.position.y=120+37*split;
    barrels[0].position.set(-39*split,5*split,-22*split);barrels[1].position.set(-49*split,5*split,40*split);
    bed.position.y=-22*split;
    // The intact drive remains engaged throughout the running teardown.
    // The final composition is a service isolation: drive settles, then core withdraws.
    engine.position.x=-1200*isolate;engine.visible=isolate<.999;engine.position.y=-24*isolate;
    governor.position.set(96-40*isolate,12*isolate,12+16*isolate);
    const spread=bounded(options.spread)*(1-row);
    governor.position.x+=90*spread;
    cases[0].position.x-=70*spread;cases[1].position.x+=35*spread;
    timingCover.position.z+=70*spread;valveCover.position.y+=55*spread;head.position.y+=25*spread;
    barrels[0].position.x-=55*spread;barrels[1].position.z+=60*spread;
    rotor.rotation.y=theta; miterA.rotation.z=-theta;miterB.rotation.y=theta;
    weights.forEach((w,i)=>{const side=i?1:-1;w.position.set(side*s.governorRadius,83-s.governorHeight,0);w.userData.pin.position.copy(w.position);w.userData.pin.position.z=7;});
    arms.forEach(({upper,lower,side})=>{const ball=V(side*s.governorRadius,83-s.governorHeight,0);setRod(upper,V(0,83,0),ball);setRod(lower,ball,V(0,s.sleeveY,0));});
    sleeve.position.y=s.sleeveY;fork.position.y=s.sleeveY;
    const ba=s.bellAngle;bellcrank.rotation.z=ba;
    butterfly.rotation.z=-s.throttle;lever.rotation.z=s.throttleAngle;
    const a=V(s.feedbackX,s.feedbackY,18),b=V(52+10*Math.sin(s.throttleAngle),79-10*Math.cos(s.throttleAngle),18);
    setRod(feedbackRod,a,b);
    for(const {part,i,rotation} of floating){part.rotation.copy(rotation);part.position.y+=Math.sin(time*.55+i*1.4)*covers*.7;part.rotation.z+=Math.sin(time*.38+i*1.9)*covers*.003;}
    const slide=ease(openFront,0,.7),hinge=ease(openFront,.2,1);
    cases[1].position.x-=84*slide;cases[1].rotation.y-=Math.PI/2*hinge;
    timingCover.position.x+=96*slide;timingCover.rotation.y+=Math.PI/2*hinge;
    // Four complete assemblies remain together in a readable service row.
    cylinderAssembly.position.set(-65*row,-55*row,8*row);
    crankAssembly.position.set(70*row,32*row,0);
    governor.position.lerp(V(195,-3,8),row);
    accessories.position.set(-215*row,20*row,0);
    accessories.visible=true;
    s.openFront=openFront;s.componentRow=componentRow;s.accessoriesVisible=accessories.visible;
    s.frontPlatePositions=[cases[1].position.toArray(),timingCover.position.toArray()];
    s.frontPlateAngles=[cases[1].rotation.y,timingCover.rotation.y];
    s.componentPositions=[accessories.position.toArray(),cylinderAssembly.position.toArray(),crankAssembly.position.toArray(),governor.position.toArray()];
    group.userData.state=s;
    return s;
  }
  update(0);
  function dispose(){for(const g of geometries)g.dispose();for(const m of Object.values(materials))m.dispose();for(const t of textures)t.dispose();group.removeFromParent();}
  return {group,update,dispose};
}
export default createEngine;
