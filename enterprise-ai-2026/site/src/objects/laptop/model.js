import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clampProgress, phase, roundedRect, circleHole, extrude, grain, disposeTree } from './helpers.js';

// Y up; 13 × 8 chassis. All structural transforms are functions of progress.
// The host smooths progress; ambient time runs restrained rotors, charts and network packets.
export function createLaptop() {
  const group = new THREE.Group();
  group.name = 'Agent workstation network';
  const brushed = grain(true), fine = grain();
  const metal = new THREE.MeshPhysicalMaterial({ color: '#303644', metalness: .84, roughness: .36, roughnessMap: brushed, bumpMap: brushed, bumpScale: .001, anisotropy: .35 });
  const edge = new THREE.MeshStandardMaterial({ color: '#727e92', metalness: .86, roughness: .3 });
  const dark = new THREE.MeshStandardMaterial({ color: '#101722', metalness: 0, roughness: .48, roughnessMap: fine });
  const boardMat = new THREE.MeshStandardMaterial({ color: '#14565b', metalness: .18, roughness: .48 });
  const copper = new THREE.MeshStandardMaterial({ color: '#d49361', metalness: .86, roughness: .3 });
  const gold = new THREE.MeshStandardMaterial({ color: '#d8b775', metalness: .74, roughness: .35 });
  const light = new THREE.MeshBasicMaterial({ color: '#55dfff' });
  const violet = new THREE.MeshBasicMaterial({ color: '#8d65ff' });
  const white = new THREE.MeshBasicMaterial({ color: '#d5eaf3' });
  const screenMat = new THREE.MeshBasicMaterial({ color: '#071526' });
  const geometryCache = new Map();
  const box = (parent, w, h, d, x, y, z, mat = metal, r = .04) => {
    const key = [w,h,d,r].join(',');
    if (!geometryCache.has(key)) geometryCache.set(key, new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/3,h/3,d/3)));
    const mesh = new THREE.Mesh(geometryCache.get(key), mat);
    mesh.position.set(x,y,z); mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh); return mesh;
  };
  const part = name => { const p = new THREE.Group(); p.name = name; group.add(p); return p; };
  const hole = (shape,x,y,w,h,r=.04) => {
    const contour = roundedRect(w,h,r).getPoints(6).map(p=>new THREE.Vector2(p.x+x,p.y+y)).reverse();
    shape.holes.push(new THREE.Path(contour));
  };
  const plate = (parent,shape,thickness,y,mat=metal,bevel=.015) => {
    const mesh = new THREE.Mesh(extrude(shape,thickness,bevel),mat);
    mesh.rotation.x=-Math.PI/2; mesh.position.y=y; mesh.castShadow=mesh.receiveShadow=true; parent.add(mesh); return mesh;
  };
  const cylinder = (parent,r,h,x,y,z,mat=edge,segments=24) => {
    const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,segments),mat);
    mesh.position.set(x,y,z); parent.add(mesh); return mesh;
  };
  const screw = (parent,x,y,z) => {
    cylinder(parent,.095,.035,x,y,z,dark,16);
    cylinder(parent,.065,.04,x,y+.015,z,edge,12);
    box(parent,.065,.008,.018,x,y+.04,z,dark,.003);
  };
  const tube=(parent,points,r,mat=copper) => {
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,32,r,8,false),mat);parent.add(mesh);return mesh;
  };
  const chassis=part('Laptop chassis'),deck=part('Laptop deck'),board=part('Laptop motherboard');
  const cooling=part('Laptop cooling'),battery=part('Laptop battery'),lid=part('Laptop display');
  const chips=part('Processor modules'),memory=part('Memory and storage'),fasteners=part('Captive deck fasteners');

  // Actual bottom panel perforations, an open wall ring and a smaller locating lip.
  const bottom=roundedRect(13,8,.38);
  for (const x of [-4.4,4.4]) for(let i=0;i<7;i++) hole(bottom,x,-1.8+(i-3)*.24,1.8,.10);
  for(const x of [-5.8,5.8]) for(const z of [-3.35,3.35]) circleHole(bottom,x,-z,.105);
  plate(chassis,bottom,.13,-.48);
  const rim=roundedRect(13,8,.38);hole(rim,0,0,12.62,7.62,.25);
  plate(chassis,rim,.38,-.23,metal,.025);
  const lip=roundedRect(12.61,7.61,.25);hole(lip,0,0,12.44,7.44,.19);
  plate(chassis,lip,.12,.015,edge,.01);
  box(chassis,11.5,.04,.045,0,-.22,4.02,light,.01);
  for(const x of [-5.55,5.55])for(const z of [-3.25,3.2])box(chassis,1.35,.08,.3,x,-.59,z,dark,.06);
  for(const x of [-5.8,5.8])for(const z of [-3.35,3.35])screw(chassis,x,-.38,z);
  // Connector housings have hollow mouths and inner tongues, not dark decals.
  for(const side of [-1,1]) {
    for(let i=0;i<3;i++) {
      const portShape=roundedRect(.58,.21,.04);hole(portShape,0,0,.43,.12,.025);
      const port=new THREE.Mesh(extrude(portShape,.22,.008),edge);
      port.rotation.y=side*Math.PI/2;port.position.set(side*6.48,-.22,.3+i*.8);chassis.add(port);
      box(chassis,.21,.035,.34,side*6.48,-.23,.3+i*.8,dark,.008);
    }
    const ventShape=roundedRect(2.2,.28,.04);
    for(let i=0;i<9;i++)hole(ventShape,(i-4)*.22,0,.11,.16,.015);
    const vent=new THREE.Mesh(extrude(ventShape,.08,.008),dark);
    vent.rotation.y=side*Math.PI/2;vent.position.set(side*6.52,-.20,-2.15);chassis.add(vent);
  }
  for(const x of [-4.8,4.8]) {
    const hinge=cylinder(chassis,.20,1.2,x,.17,-3.64,edge,32);hinge.rotation.z=Math.PI/2;
    for(const dx of [-.47,.47]) {const ring=cylinder(chassis,.22,.075,x+dx,.17,-3.64,dark);ring.rotation.z=Math.PI/2;}
    box(chassis,.65,.16,.58,x,.12,-3.46,metal);
  }

  const deckShape=roundedRect(12.96,7.96,.36);
  hole(deckShape,0,.83,11.40,3.68,.14);hole(deckShape,0,-2.25,3.88,1.43,.16);
  for(const x of [-5.81,5.81])for(let j=0;j<12;j++)hole(deckShape,x,2.85-j*.43,.10,.22,.025);
  for(const x of [-5.8,5.8])for(const z of [-3.35,3.35])circleHole(deckShape,x,-z,.11);
  plate(deck,deckShape,.16,.17,metal,.025);
  box(deck,11.35,.10,3.60,0,.17,-.83,dark,.10);
  const keyGeo=new RoundedBoxGeometry(.66,.105,.51,2,.035);
  const keys=new THREE.InstancedMesh(keyGeo,dark,75);
  const collars=new THREE.InstancedMesh(new THREE.BoxGeometry(.70,.026,.55),light,75);
  const legends=new THREE.InstancedMesh(new THREE.BoxGeometry(.13,.009,.024),white,75);
  const dummy=new THREE.Object3D(),color=new THREE.Color();
  for(let i=0;i<75;i++) {
    dummy.position.set((i%15-7)*.735,.30,Math.floor(i/15)*.66-2.15);dummy.updateMatrix();keys.setMatrixAt(i,dummy.matrix);
    dummy.position.y=.257;dummy.updateMatrix();collars.setMatrixAt(i,dummy.matrix);
    color.setHSL(.52+(i%15)/15*.23,.86,.59);collars.setColorAt(i,color);
    dummy.position.y=.358;dummy.position.z-=.09;dummy.updateMatrix();legends.setMatrixAt(i,dummy.matrix);
  }
  deck.add(keys,collars,legends);
  box(deck,3.82,.04,1.37,0,.235,2.25,dark,.13);
  box(deck,3.1,.012,.018,0,.258,2.89,edge,.004);
  for(const x of [-5.8,5.8])for(const z of [-3.35,3.35])screw(fasteners,x,.27,z);
  // Quiet asymmetric gamer branding: two milled diagonal bars.
  for(let i=0;i<2;i++){const slash=box(deck,.07,.018,.40,5.2+i*.2,.27,2.3,light,.01);slash.rotation.y=-.5;}

  const pcb=roundedRect(12.1,6.75,.19);
  for(const x of [-5.65,5.65])for(const z of [-2.85,2.85])circleHole(pcb,x,-z,.12);
  plate(board,pcb,.11,-.15,boardMat,.008);
  for(const x of [-5.65,5.65])for(const z of [-2.85,2.85]) {
    cylinder(board,.17,.065,x,-.07,z,gold);screw(board,x,-.04,z);
  }
  // Routed copper traces have elbows and deliberate package terminations.
  const tracePoints=[];
  for(let i=0;i<22;i++){
    const x=-4.95+i*.45,z=.65+(i%5)*.16;
    tracePoints.push(new THREE.Vector3(x,-.086,2.65),new THREE.Vector3(x,-.086,z));
    tracePoints.push(new THREE.Vector3(x,-.086,z),new THREE.Vector3(x*.57,-.086,z-.44));
  }
  board.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(tracePoints),new THREE.LineBasicMaterial({color:'#63a3a1',transparent:true,opacity:.55})));
  const smd=new THREE.InstancedMesh(new THREE.BoxGeometry(.17,.10,.11),dark,112);
  for(let i=0;i<112;i++){
    const row=Math.floor(i/28),col=i%28;
    dummy.position.set(-5.55+col*.41,-.015,-.1+row*.29);dummy.updateMatrix();smd.setMatrixAt(i,dummy.matrix);
  }board.add(smd);
  for(const [x,z,w,d]of[[-1.55,-1.15,1.9,1.65],[1.15,-1.15,2.35,1.9]]){
    box(chips,w+.22,.09,d+.22,x,-.025,z,boardMat,.035);
    box(chips,w,.11,d,x,.065,z,dark,.04);
    box(chips,w*.71,.055,d*.67,x,.147,z,edge,.025);
    for(const side of [-1,1])for(let i=0;i<12;i++)box(chips,.047,.035,.10,x+(i-5.5)*w/13,.04,z+side*(d/2+.04),gold,.004);
    for(let i=0;i<3;i++)box(chips,w*.45,.006,.025,x,.178,z+(i-1)*.14,dark,.002);
  }
  // Removable SODIMMs and an M.2 stick, with gold edge contacts and retention clips.
  for(const x of [-2.5,2.25]){
    box(memory,3.45,.085,.84,x,.035,.9,boardMat,.025);
    for(let i=0;i<5;i++)box(memory,.49,.07,.49,x+(i-2)*.6,.11,.89,dark,.015);
    for(let i=0;i<22;i++)box(memory,.09,.018,.12,x+(i-10.5)*.145,.086,1.31,gold,.003);
    for(const dx of [-1.77,1.77])box(memory,.10,.20,.5,x+dx,.045,.9,edge,.015);
  }
  box(memory,3.4,.08,.72,-.4,.04,1.95,boardMat,.025);
  for(let i=0;i<3;i++)box(memory,.64,.09,.47,-1.25+i*.86,.12,1.95,dark,.015);
  screw(memory,1.11,.115,1.95);
  // Soft pouch battery, folded seams, connector and cable loom.
  box(battery,10.6,.26,1.23,0,-.12,2.78,dark,.10);
  for(let i=0;i<4;i++){
    box(battery,2.47,.025,1.05,(i-1.5)*2.58,.025,2.78,metal,.07);
    box(battery,.018,.035,.93,(i-1.5)*2.58+1.15,.045,2.78,edge,.004);
    for(let j=0;j<3;j++)box(battery,.63-j*.1,.008,.025,(i-1.5)*2.58,.045,2.56+j*.12,edge,.003);
  }
  tube(battery,[[4.7,.01,2.6],[5.15,.10,2.28],[4.8,.13,1.7]],.035,dark);
  box(battery,.43,.19,.28,4.8,.11,1.64,edge,.025);

  const fans=[];
  for(const x of [-4.5,4.5]){
    const shroud=roundedRect(2.55,2.6,.35);circleHole(shroud,0,0,1.06);
    const casing=plate(cooling,shroud,.19,.15,dark,.02);casing.position.x=x;casing.position.z=-1.95;
    const ring=new THREE.Mesh(new THREE.TorusGeometry(1.10,.027,8,48),edge);ring.rotation.x=Math.PI/2;ring.position.set(x,.26,-1.95);cooling.add(ring);
    const rotor=new THREE.Group();rotor.name=x<0?'Left cooling fan':'Right cooling fan';rotor.position.set(x,.18,-1.95);cooling.add(rotor);fans.push(rotor);
    const blades=new THREE.InstancedMesh(new RoundedBoxGeometry(.63,.085,.11,1,.024),metal,29);
    for(let i=0;i<29;i++){
      const a=i/29*Math.PI*2;dummy.position.set(Math.cos(a)*.64,0,Math.sin(a)*.64);dummy.rotation.set(0,-a+.64,0);dummy.updateMatrix();blades.setMatrixAt(i,dummy.matrix);
    }rotor.add(blades);dummy.rotation.set(0,0,0);
    cylinder(rotor,.30,.15,0,.03,0,edge,32);cylinder(rotor,.13,.015,0,.115,0,dark);
    for(const dx of [-1.10,1.10])for(const dz of [-1.10,1.10])screw(cooling,x+dx,.27,-1.95+dz);
    const fins=new THREE.InstancedMesh(new THREE.BoxGeometry(.045,.36,.60),edge,26);
    for(let i=0;i<26;i++){dummy.position.set(x+(i-12.5)*.085,.13,-3.36);dummy.updateMatrix();fins.setMatrixAt(i,dummy.matrix);}cooling.add(fins);
  }
  for(let i=0;i<3;i++)tube(cooling,[[-4.45,.32,-2.0+i*.2],[-3,.35,-1.65+i*.22],[-1.55,.35,-1.4+i*.23],[1.2,.35,-1.3+i*.23],[3.2,.35,-1.65+i*.22],[4.5,.32,-2.0+i*.2]],.07);
  for(const x of [-1.55,1.2])box(cooling,1.65,.09,1.4,x,.25,-1.15,copper,.07);

  // The lid is an actual thin shell around glass. Screen art is vector geometry:
  // an aurora ribbon, editor panes and rising activity chart, usable without a DOM.
  box(lid,13,.23,7.65,0,0,3.72,metal,.16);
  box(lid,12.58,.025,7.08,0,-.132,3.76,dark,.09);
  box(lid,12.12,.015,6.59,0,-.15,3.79,screenMat,.045);
  const screen=new THREE.Group();screen.position.set(0,-.164,3.79);lid.add(screen);
  // Negative Y faces the viewer after the lid rotates. Leave actual air between
  // artwork and opaque panels: coplanar chart/text boxes shimmer at oblique views.
  const screenPanel=(w,h,x,z,mat)=>box(screen,w,.009,h,x,mat===dark?0:-.022,z,mat,.025);
  screenPanel(11.9,.30,0,-3.03,dark);
  for(let i=0;i<3;i++)screenPanel(.10,.10,-5.55+i*.2,-3.03,[light,violet,white][i]);
  screenPanel(1.92,5.52,-4.79,.1,dark);
  for(let i=0;i<10;i++)screenPanel(1.14+(i%3)*.15,.04,-4.8,-2.17+i*.42,i===2?light:edge);
  const ribbonVertices=[];
  for(let i=0;i<65;i++){
    const x=-3.35+i*.14,z=-1.75+Math.sin(i*.075)*.42;
    ribbonVertices.push(x,-.012,z-.12-Math.sin(i*.05)*.2,x,-.012,z+.12+Math.sin(i*.05)*.2);
  }
  const ribbonGeo=new THREE.BufferGeometry();ribbonGeo.setAttribute('position',new THREE.Float32BufferAttribute(ribbonVertices,3));
  const indices=[];for(let i=0;i<64;i++)indices.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);ribbonGeo.setIndex(indices);
  ribbonGeo.attributes.position.setUsage(THREE.DynamicDrawUsage);
  const ribbonMat=new THREE.MeshBasicMaterial({color:'#6f7fff',side:THREE.DoubleSide});screen.add(new THREE.Mesh(ribbonGeo,ribbonMat));
  screenPanel(5.75,2.18,-.45,.4,dark);screenPanel(2.65,2.18,4.0,.4,dark);
  // Two moving series have real strip width, so chart detail remains readable
  // when this assembled workstation becomes a small slide-corner object.
  const screenSeries=[0,1].map(index=>{
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(65*2*3),3).setUsage(THREE.DynamicDrawUsage));
    geometry.setIndex(indices);
    const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:index?'#ffbd88':'#76e3f4',side:THREE.DoubleSide}));
    mesh.name=`Live telemetry waveform ${index+1}`;mesh.frustumCulled=false;screen.add(mesh);return mesh;
  });
  for(let i=0;i<4;i++)screenPanel(5.15,.014,-.42,-.3+i*.46,edge);
  const activityBars=new THREE.InstancedMesh(new RoundedBoxGeometry(.13,.009,1,2,.004),light,12);
  activityBars.name='Live screen activity chart';activityBars.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  activityBars.frustumCulled=false;screen.add(activityBars);
  for(let i=0;i<12;i++)activityBars.setColorAt(i,new THREE.Color(i%3?'#adf6ff':'#a39aff'));
  const chartPose=new THREE.Object3D(),chartHeights=new Array(12);
  for(let i=0;i<3;i++){
    screenPanel(2.71,.73,-1.9+i*3.03,2.21,dark);
    screenPanel(1.5,.035,-1.9+i*3.03,2.03,white);screenPanel(2.12,.065,-1.9+i*3.03,2.32,edge);
  }
  const statusMeters=new THREE.InstancedMesh(new RoundedBoxGeometry(1,.010,.069,2,.003),light,3);
  statusMeters.name='Live screen status meters';statusMeters.frustumCulled=false;
  statusMeters.instanceMatrix.setUsage(THREE.DynamicDrawUsage);screen.add(statusMeters);
  const meterWidths=[];
  cylinder(lid,.06,.024,0,-.155,7.27,dark,16);
  for(const x of [-5.9,5.9])box(lid,.16,.045,.16,x,-.15,.25,dark,.03);

  const peers=[],links=[],packets=[],peerCharts=[];
  for(let i=0;i<4;i++){
    const peer=new THREE.Group();peer.name=`Agent peer ${i+1}`;group.add(peer);
    box(peer,3.35,.15,2.10,0,0,0,metal,.10);box(peer,2.9,.028,1.0,0,.09,-.24,dark,.025);
    box(peer,1.05,.015,.43,0,.09,.62,dark,.035);box(peer,2.9,.025,.03,0,.075,1.045,i%2?violet:light,.006);
    const display=new THREE.Group();display.position.set(0,.09,-.97);display.rotation.x=-1.87;peer.add(display);
    box(display,3.35,.08,2.1,0,0,1.02,metal,.075);box(display,3.08,.015,1.78,0,-.05,1.04,screenMat,.04);
    box(display,2.34,.009,.028,0,-.076,.43,light,.003);
    const peerChart=new THREE.InstancedMesh(new RoundedBoxGeometry(.23,.010,1,2,.003),light,8);
    peerChart.name=`Peer ${i+1} live activity bars`;peerChart.frustumCulled=false;
    peerChart.instanceMatrix.setUsage(THREE.DynamicDrawUsage);display.add(peerChart);peerCharts.push(peerChart);
    peers.push(peer);
    // Mesh tubes retain their width on WebGL implementations that only support
    // one-pixel lines. Reuse the same vertices as the peer endpoints drift.
    const geometry=new THREE.BufferGeometry(),tubeIndices=[];
    geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(49*8*3),3).setUsage(THREE.DynamicDrawUsage));
    for(let ring=0;ring<48;ring++)for(let side=0;side<8;side++){
      const a=ring*8+side,b=ring*8+(side+1)%8,c=a+8,d=b+8;
      tubeIndices.push(a,b,c,b,d,c);
    }
    geometry.setIndex(tubeIndices);
    const link=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:'#d57c45',transparent:true,opacity:.82,depthWrite:false,side:THREE.DoubleSide}));
    link.name=`Curved peer route ${i+1}`;link.frustumCulled=false;group.add(link);links.push(link);
    const packet=new THREE.Mesh(new THREE.SphereGeometry(.115,12,8),new THREE.MeshBasicMaterial({color:'#fff2d4',transparent:true,opacity:1,depthWrite:false}));group.add(packet);packets.push(packet);

  }
  // A first construction audit measured 333 draw calls. Bake only the static
  // meshes inside each moving assembly; rotors, packets and instances stay live.
  const sourceGeometry = new Set();
  group.traverse(o=>{if(o.geometry)sourceGeometry.add(o.geometry);});
  function batchAssembly(parent) {
    for(const child of parent.children)if(child.isGroup)batchAssembly(child);
    if(parent===group)return;
    const buckets=new Map();
    for(const child of parent.children)if(child.isMesh&&!child.isInstancedMesh){
      if(!buckets.has(child.material))buckets.set(child.material,[]);
      buckets.get(child.material).push(child);
    }
    for(const [material,meshes]of buckets){
      if(meshes.length<2)continue;
      const geometries=meshes.map(mesh=>{
        mesh.updateMatrix();
        const geometry=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone();
        geometry.applyMatrix4(mesh.matrix);
        // Extrusions and rounded boxes both use these three common attributes.
        for(const name of Object.keys(geometry.attributes))if(!['position','normal','uv'].includes(name))geometry.deleteAttribute(name);
        return geometry;
      });
      const merged=mergeGeometries(geometries,false);
      geometries.forEach(geometry=>geometry.dispose());
      if(!merged)continue;
      const mesh=new THREE.Mesh(merged,material);mesh.castShadow=mesh.receiveShadow=true;
      meshes.forEach(mesh=>parent.remove(mesh));parent.add(mesh);
    }
  }
  batchAssembly(group);
  const retainedGeometry=new Set();group.traverse(o=>{if(o.geometry)retainedGeometry.add(o.geometry);});
  sourceGeometry.forEach(geometry=>{if(!retainedGeometry.has(geometry))geometry.dispose();});
  const peerAnchors=[[-12,4.1,-4.5],[12,4.1,-4.5],[-12,.1,6.8],[12,.1,6.8]];
  const route=new THREE.CubicBezierCurve3(new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3());
  const routePoint=new THREE.Vector3(),routeTangent=new THREE.Vector3(),routeNormal=new THREE.Vector3(),routeBinormal=new THREE.Vector3(),routeUp=new THREE.Vector3(0,1,0);
  let state;
  function update(value,time=0){
    const t=clampProgress(value),clock=Number.isFinite(time)?time:0;
    const focus=phase(t,.09,.34),explode=phase(t,.40,1);
    const connectorOpacity=.82*(1-phase(t,.005,.11));
    const uncover=phase(t,.40,.79),lift=phase(t,.49,.93),separate=phase(t,.64,1);
    // Lift the keyboard clear first, then open a central sightline through the layers.
    deck.position.set(5.9*uncover,4.9*uncover,1.05*uncover);
    deck.rotation.set(.10*uncover,0,-1.18*uncover);
    lid.position.set(-1.15*lift,.15+3.6*uncover,-3.65+.10*lift);lid.rotation.x=-1.82-.04*lift;
    board.position.set(-1.15*lift,1.5*lift,-.15*lift);board.rotation.x=.12*lift;
    cooling.position.set(-1.3*lift,3.65*lift,-.50*lift);cooling.rotation.x=.18*lift;
    // The packed cooling stack fits below the keyboard well; expand its section as it lifts.
    cooling.scale.y=.25+.75*lift;
    chips.position.set(-1.15*lift,2.5*lift,1.6*separate);chips.rotation.x=.12*lift;
    memory.position.set(-1.35*lift,2.25*lift,1.60*separate);memory.rotation.x=.13*lift;
    battery.position.set(-.8*separate,-.7*separate,.7*separate);battery.rotation.x=.10*separate;
    fasteners.position.set(0,.85*uncover,0);
    fans.forEach((fan,i)=>{fan.rotation.y=clock*(i?-.72:.72);});
    light.color.setHSL(.56+.018*Math.sin(clock*.18),.86,.65);
    // Continuous low-frequency motion remains active on a held slide and is an
    // exact function of time, so structural reversal cannot interrupt the chart.
    for(let i=0;i<12;i++){
      const height=(.36+i*.073)*(1+.34*Math.sin(clock*.72+i*.47));
      chartHeights[i]=height;chartPose.position.set(2.95+i*.19,-.024,1.32-height/2);
      chartPose.scale.set(1,1,height);chartPose.updateMatrix();activityBars.setMatrixAt(i,chartPose.matrix);
    }
    activityBars.instanceMatrix.needsUpdate=true;
    screenSeries.forEach((mesh,index)=>{
      const position=mesh.geometry.attributes.position;
      for(let i=0;i<65;i++){
        const x=-3.0+i*5.17/64;
        const z=.25+index*.40+Math.sin(i*.15-clock*(.84+index*.16)+index)*.30+Math.sin(i*.37-clock*.44)*.13;
        position.setXYZ(i*2,x,-.047-index*.004,z-.021);
        position.setXYZ(i*2+1,x,-.047-index*.004,z+.021);
      }
      position.needsUpdate=true;
    });
    for(let i=0;i<3;i++){
      const width=1.05+.71*Math.sin(clock*.61+i*1.7);meterWidths[i]=width;
      chartPose.position.set(-2.96+i*3.03+width/2,-.045,2.32);
      chartPose.scale.set(width,1,1);chartPose.updateMatrix();statusMeters.setMatrixAt(i,chartPose.matrix);
    }
    statusMeters.instanceMatrix.needsUpdate=true;
    const ribbonPosition=ribbonGeo.attributes.position;
    for(let i=0;i<65;i++){
      const x=-3.35+i*.14,z=-1.75+Math.sin(i*.075-clock*.43)*.36;
      const width=.13+(Math.sin(i*.05+clock*.17)+1)*.065;
      ribbonPosition.setXYZ(i*2,x,-.025,z-width);ribbonPosition.setXYZ(i*2+1,x,-.025,z+width);
    }
    ribbonPosition.needsUpdate=true;
    peers.forEach((peer,i)=>{
      const a=peerAnchors[i],side=Math.sign(a[0]),rear=i<2;
      peer.position.set(a[0],a[1]+Math.sin(clock*.28+i)*.22,a[2]);
      peer.rotation.y=-side*.18+Math.sin(clock*.14+i)*.025;
      peer.scale.setScalar((1-focus)*1.35);peer.visible=focus<.999;
      // Connections withdraw before the peer machines, making the handover to
      // the isolated workstation unambiguous even during a slow slide change.
      links[i].visible=packets[i].visible=connectorOpacity>.0001&&peer.visible;
      links[i].material.opacity=connectorOpacity;packets[i].material.opacity=connectorOpacity/.82;
      route.v0.set(side*5.95,.1,rear?-2.3:2.7);
      route.v1.set(side*8.7,1.0,rear?-5.4:6.7);
      route.v2.set(peer.position.x-side*2.4,peer.position.y+.9,peer.position.z+(rear?-1.15:1.25));
      route.v3.set(peer.position.x-side*1.65*peer.scale.x,peer.position.y+.12,peer.position.z+.3);
      const attr=links[i].geometry.attributes.position;
      for(let p=0;p<49;p++){
        route.getPoint(p/48,routePoint);route.getTangent(p/48,routeTangent);
        routeNormal.crossVectors(routeTangent,routeUp).normalize();routeBinormal.crossVectors(routeTangent,routeNormal).normalize();
        for(let ring=0;ring<8;ring++){
          const angle=ring/8*Math.PI*2,c=Math.cos(angle)*.065,s=Math.sin(angle)*.065;
          attr.setXYZ(p*8+ring,routePoint.x+routeNormal.x*c+routeBinormal.x*s,
            routePoint.y+routeNormal.y*c+routeBinormal.y*s,routePoint.z+routeNormal.z*c+routeBinormal.z*s);
        }
      }
      attr.needsUpdate=true;
      const travel=((clock*.10+i*.23)%1+1)%1;route.getPoint(travel,packets[i].position);
      for(let bar=0;bar<8;bar++){
        const height=.35+.19*Math.sin(clock*.82+bar*.6+i)+bar*.055;
        chartPose.position.set(-1.0+bar*.285,-.085,1.65-height/2);
        chartPose.scale.set(1,1,height);chartPose.updateMatrix();peerCharts[i].setMatrixAt(bar,chartPose.matrix);
      }
      peerCharts[i].instanceMatrix.needsUpdate=true;
    });
    state={progress:t,explode,focus,hue:light.color.getHexString(),peers:peers.filter(p=>p.visible).length,
      connectorOpacity,connectorsVisible:links.some(link=>link.visible),connectorRadius:.065,connectorColor:'d57c45',
      screen:{time:clock,chartHeights:[...chartHeights],meterWidths:[...meterWidths],waveformSamples:screenSeries.map(m=>m.geometry.attributes.position.getZ(32)),animatedCharts:10,ribbonLeadingZ:ribbonPosition.getZ(0),artworkGap:.013}};
  }
  update(0);
  return {group,update,get state(){return state;},dispose(){disposeTree(group);}};
}
