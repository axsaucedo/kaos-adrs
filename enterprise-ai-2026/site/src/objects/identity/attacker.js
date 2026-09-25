import * as THREE from 'three';
import { assembly, box, materials, mesh, outline, plate, phase } from '../memory/parts.js';

// Use the same machined finishes and bevels as the credential instrument.
// The intruder is prebuilt; only joints and its retreat move during playback.
export function createAttacker(parent) {
  const group = assembly(parent, 'Robotic credential intruder');
  const mat = materials('#c69a70');
  const eye = new THREE.MeshStandardMaterial({color:'#ff6473',emissive:'#ff203b',emissiveIntensity:1.4,roughness:.3});
  // Opaque depth-tested surfaces prevent visor/eye sorting inversions at oblique angles.
  const jointGeometry = new THREE.CylinderGeometry(.16,.16,.2,20);
  const boltGeometry = new THREE.CylinderGeometry(.047,.047,.025,12);
  const joint = (owner,x,y,z) => {
    const hub=mesh(owner,jointGeometry,mat.edge,x,y,z);hub.rotation.x=Math.PI/2;
    const bolt=mesh(owner,boltGeometry,mat.accent,x,y,z+.115);bolt.rotation.x=Math.PI/2;
  };
  const rod = (owner,a,b,radius,material) => {
    const from=new THREE.Vector3(...a),to=new THREE.Vector3(...b),delta=to.clone().sub(from);
    const part=mesh(owner,new THREE.CylinderGeometry(radius,radius,delta.length(),12),material);
    part.position.copy(from).add(to).multiplyScalar(.5);
    part.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
  };
  const head=assembly(group,'Armoured sensor head');head.position.set(0,2.02,0);
  box(head,1.36,.78,.72,mat.metal,0,0,0,.1);
  const visor=assembly(head,'Seating visor cartridge');
  box(visor,1.16,.51,.11,mat.dark,0,.01,.39,.07);
  box(visor,.92,.33,.035,mat.edge,0,.02,.457,.025);
  box(visor,.86,.28,.025,mat.dark,0,.02,.48,.02);
  // Inward-sloping apertures imply intent without a cartoon face.
  for(const sign of [-1,1]) {
    const slit=box(visor,.31,.045,.035,eye,sign*.245,.045,.535,.01);slit.rotation.z=sign*.23;
    box(head,.10,.45,.46,mat.edge,sign*.72,0,-.04,.025);
    joint(head,sign*.51,-.27,.37);
    for(let i=0;i<3;i++) box(head,.12,.022,.015,mat.dark,sign*.43,-.17-i*.045,.377,.004);
  }
  box(head,.67,.10,.6,mat.edge,0,.425,-.045,.025);
  box(head,.23,.024,.025,mat.accent,0,.437,.27,.006);
  const body=assembly(group,'Torso chassis');
  box(body,.30,.35,.30,mat.edge,0,1.47,0);
  box(body,1.13,.76,.58,mat.metal,0,1.02,0,.07);
  const panel=assembly(body,'Chest service panel');
  mesh(panel,plate(outline(.83,.50,.07),.065),mat.dark,0,1.02,.32);
  for(let i=0;i<4;i++) box(panel,.53,.028,.03,mat.edge,0,1.17-i*.09,.367,.005);
  box(body,.58,.25,.42,mat.edge,0,.53,-.035,.04);
  const arms=[], hands=[], fingers=[];
  for(const sign of [-1,1]) {
    const arm=assembly(group,sign<0?'Left retrieval arm':'Right retrieval arm');
    arm.position.set(sign*.69,1.23,0);arms.push({arm,sign});
    const elbow=[sign*1.13,-.38,.18],wrist=[sign*2.22,-1.12,1.16];
    joint(arm,0,0,0);joint(arm,...elbow);joint(arm,...wrist);
    rod(arm,[0,0,0],elbow,.115,mat.edge);
    rod(arm,[sign*.1,-.11,.10],[sign*.97,-.45,.28],.045,mat.accent);
    rod(arm,elbow,wrist,.105,mat.metal);
    rod(arm,[sign*1.13,-.51,.3],[sign*2.08,-1.15,1.26],.036,mat.edge);
    const hand=assembly(arm,'Opposed mechanical gripper');hand.position.set(...wrist);
    hands.push({hand,wrist,sign});
    box(hand,.21,.43,.22,mat.edge,0,0,.07,.03);
    for(const y of [-.17,.17]) {
      const jaw=assembly(hand,'Gripper jaw');fingers.push({jaw,y,sign});
      const finger=box(jaw,.36,.066,.11,mat.metal,-sign*.18,y,.22,.012);
      finger.rotation.z=sign*(y>0?-.15:.15);
      box(jaw,.065,.18,.11,mat.accent,-sign*.34,y*.65,.22,.012);
      box(jaw,.032,.09,.12,mat.dark,-sign*.38,y*.5,.22,.008);
    }
    box(hand,.038,.12,.028,eye,sign*.12,0,.195,.008);
  }
  function update(time,fault,protection) {
    const presence=Math.max(0,Math.min(1,fault))*(1-protection),retreat=1-presence;
    const headSeat=phase(presence,.12,.88),armSeat=phase(presence,.18,.94),handSeat=phase(presence,.35,1);
    group.visible=presence>.002;
    group.position.set(Math.sin(time*.48)*.06,.52+Math.sin(time*.75)*.1+retreat**3*18,-1.25-retreat*5);
    group.rotation.z=Math.sin(time*.42)*.018;
    head.position.y=2.02+1.5*(1-headSeat);
    head.rotation.y=Math.sin(time*.5)*.09+(1-headSeat)*.6;
    visor.position.z=.8*(1-phase(presence,.4,1));
    body.position.y=-.65*(1-headSeat);
    panel.position.z=1.1*(1-phase(presence,.28,.95));
    for(const {arm,sign} of arms) {
      arm.position.set(sign*(.69+1.25*(1-armSeat)),1.23+.3*(1-armSeat),-.4*(1-armSeat));
      arm.rotation.z=sign*(Math.sin(time*.85)*.022+(1-armSeat)*.38);
    }
    for(const {hand,wrist,sign} of hands) {
      hand.position.set(wrist[0]+sign*.6*(1-handSeat),wrist[1],wrist[2]+.7*(1-handSeat));
      hand.rotation.y=sign*.25*(1-handSeat);
    }
    for(const {jaw,y} of fingers) jaw.position.y=Math.sign(y)*(.12*(1-handSeat)+.045*(.5+.5*Math.sin(time*1.1)));

    eye.emissiveIntensity=1.15+.25*Math.sin(time*1.1);
    return {visible:group.visible,presence,headSeat,armSeat,handSeat,position:group.position.toArray()};
  }
  update(0,0,0);
  return {update};
}
