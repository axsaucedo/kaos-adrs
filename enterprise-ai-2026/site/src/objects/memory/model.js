import * as THREE from 'three';
import { assembly, box, circle, dispose, materials, mesh, opening, outline, phase, plate, progress } from './parts.js';

// A serviceable provenance archive. Y up; one unit represents about 50 mm.
// update(progress, seconds, { assembly: 1, cartridgesOnly: 0 }) is absolute and
// reversible; assembly 0 retains the repaired first drawer at its resting size.
export function createMemory() {
  const group = new THREE.Group(); group.name = 'Provenance cartridge archive';
  const mat = materials(), rack = assembly(group, 'Archive rack enclosure');
  const chassis = assembly(rack, 'Archive chassis');
  const cartridges = [], records = [], scanners = [], panels = [];
  const screwGeometry = plate(circle(outline(.11, .11, .045), 0, 0, .017), .035, .005);
  const railGeometry = new THREE.CylinderGeometry(.027, .027, 1.7, 10);
  const recordGeometry = plate(outline(2.6, 1.12, .075), .035, .005);
  // Front and rear frames surround a genuine through opening.
  for (const z of [-.86, .84]) {
    const face = opening(outline(3.8, 3.28, .15), 3.38, 2.89, .1);
    for (const x of [-1.77, 1.77]) for (const y of [-1.49, 1.49]) circle(face, x, y, .04);
    mesh(chassis, plate(face, .13), mat.metal, 0, 0, z);
    for (const x of [-1.77, 1.77]) for (const y of [-1.49, 1.49]) mesh(chassis, screwGeometry, mat.edge, x, y, z + .085);
  }
  box(chassis, 3.58, .16, 1.66, mat.dark, 0, -1.53, 0);
  for (const x of [-1.72, 1.72]) box(chassis, .11, 2.96, 1.72, mat.edge, x, 0, 0);
  for (const x of [-1.45, 1.45]) box(chassis, .37, .18, .9, mat.dark, x, -1.72, -.05);
  const top = assembly(rack, 'Vented archive service lid');
  const topOutline = outline(3.58, 1.68, .1);
  for (let i = 0; i < 9; i++) opening(topOutline, .11, 1.12, .045, (i - 4) * .3, 0);
  mesh(top, plate(topOutline, .11), mat.metal).rotation.x = -Math.PI / 2;
  top.position.y = 1.58;
  for (const sign of [-1, 1]) {
    const side = assembly(rack, sign < 0 ? 'Left archive service panel' : 'Right archive service panel');
    const wall = opening(outline(1.62, 2.82, .09), 1.15, 1.8, .1);
    mesh(side, plate(wall, .11), mat.metal).rotation.y = Math.PI / 2;
    box(side, .065, 1.86, 1.19, mat.dark, -.035 * sign, 0, 0);
    side.position.x = sign * 1.85; panels.push({ side, sign });
  }
  const trayFrame = plate(opening(outline(3.18, 1.48, .1), 2.84, 1.19, .07), .085);
  const frontShape = outline(3.19, .49, .07);
  opening(frontShape, 1.0, .14, .055, .05, -.055);
  const fasciaGeometry = plate(frontShape, .13);
  const scannerGeometry = new THREE.CylinderGeometry(.052, .052, .22, 16);
  const packetGeometry = new THREE.BoxGeometry(.06, .025, .05);
  for (let i = 0; i < 4; i++) {
    const y = (i - 1.5) * .69;
    for (const x of [-1.6, 1.6]) { const rail = mesh(chassis, railGeometry, mat.accent, x, y - .18, 0); rail.rotation.x = Math.PI / 2; }
    const tray = assembly(group, `Archive cartridge ${i + 1}`); cartridges.push(tray);
    mesh(tray, trayFrame, mat.edge, 0, -.16, 0).rotation.x = -Math.PI / 2;
    mesh(tray, fasciaGeometry, mat.metal, 0, 0, .8);
    box(tray, .33, .15, .025, mat.accent, -1.19, .025, .885);
    // Small identifier notches and a recessed status aperture explain the face.
    for (let k = 0; k <= i; k++) box(tray, .023, .073, .028, mat.dark, -1.29 + k * .055, .025, .905);
    box(tray, .23, .055, .022, mat.signal, 1.18, .025, .885);
    const record = assembly(tray, `Layered provenance records ${i + 1}`); records.push(record);
    for (let r = 0; r < 3; r++) {
      mesh(record, recordGeometry, r === 2 ? mat.accent : r === 1 ? mat.ink : mat.dark, 0, -.13 + r * .065, -.055).rotation.x = -Math.PI / 2;
    }
    // Parallel physical data tracks; lineage packets move along these channels.
    for (let k = 0; k < 5; k++) box(record, 2.32 - k * .18, .013, .022, mat.edge, -.08, .022, -.44 + k * .19);
    const scanner = assembly(tray, `Optical scan head ${i + 1}`); scanners.push(scanner);
    box(scanner, .21, .11, 1.13, mat.dark, 0, .16, -.05);
    for (const z of [-.42, .35]) mesh(scanner, scannerGeometry, mat.edge, 0, .16, z).rotation.z = Math.PI / 2;
    box(scanner, .028, .016, .96, mat.signal, 0, .097, -.05);
    const packet = mesh(record, packetGeometry, mat.signal, 0, .04, -.06); record.userData.packet = packet;
  }
  let snapshot;
  function update(t, seconds = 0, options = {}) {
    t = progress(t); const time = Number.isFinite(seconds) ? seconds : 0;
    // The opening-act handoff is independent of memory-section inspection.
    // Eject first, then fan into a row while the complete enclosure leaves left.
    const cartridgesOnly = progress(options?.cartridgesOnly ?? 0);
    const assemblyProgress = progress(options?.assembly ?? 1);
    const rackArrival = phase(assemblyProgress, .15, .7);
    const extraction = phase(cartridgesOnly, 0, .34), row = phase(cartridgesOnly, .16, .88);
    // Spread the physical departure across the full extraction, with zero
    // endpoint velocity. Thirty units clear the host's complete idle yaw range.
    const departure = phase(cartridgesOnly, .12, 1);
    const service = phase(t, .12, .62), inspect = phase(t, .42, 1);
    rack.position.set(-30 * departure + 8 * (1-rackArrival), 3 * (1-rackArrival), -1.2 * (1-rackArrival));
    rack.visible = cartridgesOnly < .999 && assemblyProgress > .15;
    top.position.y = 1.58 + .66 * service + 3.2 * (1-phase(assemblyProgress,.5,.94));
    panels.forEach(({ side, sign }) => side.position.x = sign * (1.85 + .47 * service + 2.8 * (1-phase(assemblyProgress,.43,.9))));
    cartridges.forEach((tray, i) => {
      const eject = phase(t, .18 + i * .055, .8 + i * .04);
      tray.position.set((i % 2 ? 1 : -1) * .28 * inspect, (i - 1.5) * (.69 + .2 * inspect), .87 * eject);
      tray.position.x = THREE.MathUtils.lerp(tray.position.x, (i - 1.5) * 1.75, row);
      tray.position.y = THREE.MathUtils.lerp(tray.position.y, .5, row);
      tray.position.z = THREE.MathUtils.lerp(tray.position.z, 1.3, extraction);
      tray.scale.setScalar(THREE.MathUtils.lerp(1, .52, row));
      tray.rotation.set(.65 * row, (i - 1.5) * -.055 * row, 0);
      // Keep the repaired drawer anchored. The other full-size drawers enter
      // from alternating sides and seat on the arriving rack's existing rails.
      const arrival = i === 0 ? 1 : phase(assemblyProgress,.24+i*.10,.64+i*.12);
      tray.visible = i === 0 || assemblyProgress > .24+i*.10;
      tray.position.x += (i % 2 ? 1 : -1) * 9 * (1-arrival);
      tray.position.y += 1.6 * (1-arrival);
      tray.position.z += 2.1 * (1-arrival);
      const recordLift = THREE.MathUtils.lerp(inspect, 1.05, row);
      records[i].position.y = .19 * recordLift;
      scanners[i].position.x = Math.sin(time * .27 + i * .9) * .99;
      scanners[i].position.y = .19 * recordLift;
      records[i].userData.packet.position.x = Math.sin(time * .22 + i * .7) * .93;
    });
    // Three-stop construction: one cartridge, four separate cartridges, rack.
    const build = options.buildSequence ?? -1;
    if (build >= 0) {
      const stack = phase(build, 1, 1.4), center = phase(build, 1.4, 1.7);
      const seat = phase(build, 1.7, 2), frame = phase(build, 1.02, 1.65);
      rack.visible = build > 1;
      rack.position.set(0, 0, -18 * (1-frame));
      top.position.y = 1.58;
      panels.forEach(({side,sign}) => side.position.x = sign * 1.85);
      cartridges.forEach((tray,i) => {
        const arrive = i === 0 ? 1 : phase(build, .08 + i*.12, .52 + i*.15);
        const fan = phase(build, 0, 1);
        tray.visible = i === 0 || build > .08 + i*.12;
        tray.scale.setScalar(1); tray.rotation.set(0,0,0);
        tray.position.set((i-1.5)*3.55*fan*(1-center) + (i?18*(1-arrive):0),
          THREE.MathUtils.lerp(-1.035, (i-1.5)*.69, stack),
          2.5 * phase(build, 1, 1.35) * (1-seat));
        records[i].position.y=0; scanners[i].position.y=0;
      });
    }
    snapshot = { buildSequence:build, progress: t, service, inspect, time, cartridgesOnly, extraction, row, assembly: assemblyProgress, rackArrival,
      rackPosition: rack.position.toArray(), rackVisible: rack.visible, departure, rackCleared: cartridgesOnly >= .999,
      cartridges: cartridges.map(o => o.position.toArray()), cartridgeScale: cartridges[0].scale.x, cartridgeVisible: cartridges.map(o=>o.visible),
      scanHeads: scanners.map(o => o.position.x) };
  }
  update(0);
  return { group, update, get state() { return snapshot; }, dispose: () => dispose(group) };
}
