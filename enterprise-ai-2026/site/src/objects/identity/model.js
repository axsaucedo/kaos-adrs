import * as THREE from 'three';
import { createAttacker } from './attacker.js';
import { assembly, box, circle, dispose, materials, mesh, opening, outline, phase, plate, progress } from '../memory/parts.js';

// Delegation is a series of keyed, signed gates: authority, scope, execution.
// These are pierced physical frames, with removable ceramic credential plates.
export function createIdentity() {
  const group = new THREE.Group(); group.name = 'Delegation credential instrument';
  const mat = materials('#c69a70'), gates = [], credentials = [], indicators = [], bridges = [];
  const backplanes = [], retainers = [], latches = [], guideRails = [], shields = [], leds = [];
  const normalSignal = mat.signal.color.clone(), normalEmission = mat.signal.emissive.clone();
  const faultSignal = new THREE.Color("#ff5261");
  const boardMaterial = new THREE.MeshStandardMaterial({ color: '#244e50', metalness: .24, roughness: .5 });
  const shieldMaterial = new THREE.MeshPhysicalMaterial({ color: '#57bfe8', metalness: 0,
    roughness: .24, transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide });
  const shieldMetal = mat.edge.clone(), shieldAccent = mat.accent.clone(), shieldLight = mat.signal.clone();
  shieldMetal.color.set('#287ea6');
  shieldMetal.metalness = .38;
  shieldMetal.roughness = .3;
  shieldMetal.emissive.set('#13557c');
  shieldMetal.emissiveIntensity = .18;
  shieldAccent.color.set('#8ad9f5');
  shieldLight.color.set('#a4edff');
  shieldLight.emissive.set('#30b5ff');
  const shieldFinishes = [shieldMetal, shieldAccent, shieldLight];
  shieldFinishes.forEach(material => { material.transparent = true; material.opacity = 0; });
  const base = assembly(group, 'Identity instrument docking cradle');
  const baseShape = outline(2.06, 1.73, .13);
  for (const x of [-.7, .7]) opening(baseShape, .15, 1.16, .06, x, 0);
  mesh(base, plate(baseShape, .16), mat.edge, 0, -1.5, 0).rotation.x = -Math.PI / 2;
  for (const x of [-.77, .77]) box(base, .16, .22, 1.56, mat.dark, x, -1.6, 0);
  const frameShape = opening(outline(1.68, 2.66, .19), 1.18, 1.94, .13, 0, .04);
  for (const x of [-.66, .66]) for (const y of [-1.16, 1.16]) circle(frameShape, x, y, .041);
  const frameGeometry = plate(frameShape, .19, .022);
  const lipGeometry = plate(opening(outline(1.23, 1.99, .14), 1.12, 1.88, .1), .07, .008);
  const screwGeometry = plate(circle(outline(.1, .1, .04), 0, 0, .014), .03, .004);
  const sealShape = outline(.31, .31, .07); circle(sealShape, 0, 0, .077);
  const sealGeometry = plate(sealShape, .047, .008);
  const cardShape = outline(.93, 1.43, .08); opening(cardShape, .33, .1, .045, 0, .54);
  const cardGeometry = plate(cardShape, .08, .009);
  const traceGeometry = new THREE.CylinderGeometry(.014, .014, 1, 8);
  const pulseGeometry = new THREE.SphereGeometry(.033, 10, 8);
  const backplaneGeometry = plate(opening(outline(.96, 1.6, .09), .25, .1, .035, 0, .64), .045, .007);
  const ledGeometry = plate(outline(.038, .075, .014), .025, .004);
  const shieldFrameGeometry = plate(opening(outline(2.00, 2.99, .19), 1.60, 2.55, .13), .21, .025);
  const shieldPaneGeometry = plate(outline(1.66, 2.63, .13), .06, .012);
  const names = ['Authority root', 'Delegated scope', 'Runtime credential'];
  for (let i = 0; i < 3; i++) {
    const gate = assembly(group, `${names[i]} gate`); gates.push(gate);
    mesh(gate, frameGeometry, i === 0 ? mat.accent : mat.metal);
    const retainer = assembly(gate, `${names[i]} locating bezel`); retainers.push(retainer);
    mesh(retainer, lipGeometry, mat.dark, 0, .04, .12);
    for (const x of [-.66, .66]) for (const y of [-1.16, 1.16]) mesh(gate, screwGeometry, mat.edge, x, y, .12);
    const rails = [];
    for (const sign of [-1, 1]) {
      const rail = assembly(gate, `${names[i]} ${sign < 0 ? 'left' : 'right'} guide rail`);
      box(rail, .08, 1.61, .27, mat.edge, 0, -.04, -.06);
      for (const y of [-.67, .6]) box(rail, .13, .065, .15, mat.accent, 0, y, .06);
      rails.push({ rail, sign });
    }
    guideRails.push(rails);
    const backplane = assembly(gate, `${names[i]} secure processor backplane`); backplanes.push(backplane);
    mesh(backplane, backplaneGeometry, boardMaterial);
    box(backplane, .39, .38, .075, mat.dark, .09, .12, .061);
    box(backplane, .24, .23, .025, mat.edge, .09, .12, .106);
    for (let k = 0; k < 5; k++) {
      box(backplane, .022, .075, .026, mat.accent, -.06 + k * .075, -.11, .057);
      box(backplane, .024, .29 + k * .032, .013, mat.accent, -.32 + k * .14, -.39, .028);
    }
    for (const y of [-.66, .62]) mesh(backplane, screwGeometry, mat.edge, -.32, y, .045);
    // Keyed lower contacts seat into the cradle; three levels have distinct teeth.
    for (let k = 0; k <= i; k++) box(gate, .105, .15, .13, mat.accent, (k - i / 2) * .22, -1.36, 0);
    box(gate, .57 - i * .09, .065, .025, mat.signal, 0, 1.16, .12);
    const card = assembly(gate, `${names[i]} signed credential plate`); credentials.push(card);
    mesh(card, cardGeometry, mat.ink);
    mesh(card, sealGeometry, mat.accent, -.22, .27, .066);
    // Scope rows progressively narrow; the last row is the signature channel.
    for (let k = 0; k < 4; k++) box(card, .63 - ((k + i) % 3) * .09, .023, .012, mat.edge, -.015, .02 - k * .115, .049);
    for (let k = 0; k < 5; k++) box(card, .045, .072 + (k % 2) * .035, .013, mat.accent, -.25 + k * .12, -.5, .05);
    box(card, .78, .085, .1, mat.dark, 0, -.78, 0);
    const latch = assembly(gate, `${names[i]} credential latch`);
    box(latch, .43, .12, .22, mat.edge, 0, .89, .04);
    box(latch, .16, .03, .07, mat.accent, 0, .967, .06);
    latches.push(latch);
    // Individually lit status apertures move through a soft sequence, no flashing.
    for (let k = 0; k < 6; k++) {
      const ledMaterial = mat.signal.clone();
      box(gate, .064, .105, .038, mat.dark, .697, .6 - k * .21, .106);
      const led = mesh(gate, ledGeometry, ledMaterial, .697, .6 - k * .21, .138);
      leds.push({ material: ledMaterial, gate: i, index: k });
    }
    const indicator = mesh(gate, pulseGeometry, mat.signal, -.64, .65, .13); indicators.push(indicator);
    // A real edged cover arrives at the good-practice stage. Its transparent
    // inset leaves signed plates visible and avoids transmission render passes.
    const shield = assembly(gate, `${names[i]} protective shield`); shields.push(shield);
    mesh(shield, shieldFrameGeometry, shieldMetal);
    const pane = mesh(shield, shieldPaneGeometry, shieldMaterial, 0, 0, -.025);
    pane.castShadow = false;
    for (const sign of [-1, 1]) {
      box(shield, .13, 2.76, .64, shieldMetal, sign * .925, 0, -.3);
      for (const y of [-1.2, 1.2]) mesh(shield, screwGeometry, shieldAccent, sign * .90, y, .14);
      box(shield, .055, .48, .035, shieldLight, sign * .925, .69, .13);
    }
    if (i < 2) {
      const bridge = assembly(group, `Signed delegation path ${i + 1}`);
      const line = mesh(bridge, traceGeometry, mat.accent), packet = mesh(bridge, pulseGeometry, mat.signal);
      bridges.push({ bridge, line, packet });
    }
  }
  const from = new THREE.Vector3(), to = new THREE.Vector3(), delta = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const attacker = createAttacker(group);
  let snapshot;
  function update(t, seconds = 0, options = {}) {
    t = progress(t); const time = Number.isFinite(seconds) ? seconds : 0;
    const delegation = phase(t, .08, .4), inspection = phase(t, .42, .75);
    const protection = phase(t, .79, 1), serviceTravel = inspection * (1 - .85 * protection);
    gates.forEach((gate, i) => {
      // Deep stagger explains delegation; protected gates settle into a wider,
      // shallower row so a neighbour's solid shield wall cannot hide its card.
      gate.position.set((i - 1) * (1.78 + .17 * protection) * delegation,
        (1 - i) * .43 * delegation, (1 - i) * .55 * (1 - .75 * protection));
      // Straight service travel keeps the mating rails and plate orientation legible.
      credentials[i].position.set(0, .16 * serviceTravel, .2 + .83 * serviceTravel);
      backplanes[i].position.set(0, -.13 * serviceTravel, -.14 - .43 * serviceTravel);
      retainers[i].position.z = .39 * serviceTravel;
      latches[i].position.y = .3 * serviceTravel;
      guideRails[i].forEach(({ rail, sign }) => rail.position.x = sign * (.59 + .16 * serviceTravel));
      indicators[i].position.y = .56 + Math.sin(time * .3 + i * .9) * .13;
      // Covers approach on service rails, one after another, then lock flush.
      const seating = phase(t, .79 + i * .025, .94 + i * .03);
      const side = i === 1 ? 0 : i - 1;
      shields[i].position.set(side * 1.1 * (1 - seating),
        (i === 1 ? 1.4 : .5) * (1 - seating), .59 + 2.2 * (1 - seating));
      shields[i].rotation.y = side * .38 * (1 - seating);
      shields[i].rotation.x = -.18 * (1 - seating);
      shields[i].scale.setScalar(1);
      shields[i].visible = seating > 0;
    });
    leds.forEach(({ material, gate, index }) => {
      const scan = .5 + .5 * Math.cos(time * .65 - index * .7 - gate * .6);
      const fault = gate === 1 ? progress(options.fault || 0) : 0;
      material.color.copy(normalSignal).lerp(faultSignal, fault);
      material.emissive.copy(normalEmission).lerp(faultSignal, fault);
      material.emissiveIntensity = .18 + .78 * scan ** 3 + .18 * protection;
    });
    shieldMaterial.opacity = .18 * protection;
    shieldFinishes.forEach(material => { material.opacity = protection; material.depthWrite = protection > .98; });
    base.position.y = -.32 * inspection;
    bridges.forEach(({ bridge, line, packet }, i) => {
      from.copy(gates[i].position).add(new THREE.Vector3(.77, -.87, .02));
      to.copy(gates[i + 1].position).add(new THREE.Vector3(-.77, -.87, .02));
      delta.subVectors(to, from); line.position.copy(from).add(to).multiplyScalar(.5);
      line.scale.set(1, delta.length(), 1); line.quaternion.setFromUnitVectors(up, delta.normalize());
      packet.position.copy(from).lerp(to, .5 + Math.sin(time * .37 - i) * .45);
      bridge.visible = delegation > .64;
    });
    const attackerState = attacker.update(time, progress(options.fault || 0), protection);
    snapshot = { attacker: attackerState, progress: t, delegation, inspection, protection, serviceTravel, time,
      gates: gates.map(o => o.position.toArray()), credentials: credentials.map(o => o.position.toArray()),
      backplanes: backplanes.map(o => o.position.toArray()), shieldPositions: shields.map(o => o.position.toArray()),
      shieldsVisible: shields.map(o => o.visible), ledIntensity: leds.map(o => o.material.emissiveIntensity) };
  }
  update(0);
  return { group, update, get state() { return snapshot; }, dispose: () => dispose(group) };
}
