import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const clamp = t => THREE.MathUtils.clamp(Number.isFinite(t) ? t : 0, 0, 1);
const phase = (t, a, b) => THREE.MathUtils.smootherstep(t, a, b);

function outline(w, h, r) {
  const p = new THREE.Shape(), x = -w / 2, y = -h / 2;
  p.moveTo(x + r, y); p.lineTo(x + w - r, y);
  p.quadraticCurveTo(x + w, y, x + w, y + r); p.lineTo(x + w, y + h - r);
  p.quadraticCurveTo(x + w, y + h, x + w - r, y + h); p.lineTo(x + r, y + h);
  p.quadraticCurveTo(x, y + h, x, y + h - r); p.lineTo(x, y + r);
  p.quadraticCurveTo(x, y, x + r, y); return p;
}
function slot(shape, w, h, r, x = 0, y = 0) {
  const points = outline(w, h, r).getPoints(6);
  const path = new THREE.Path(points.reverse().map(p => new THREE.Vector2(p.x + x, p.y + y)));
  shape.holes.push(path);
}
function hole(shape, x, y, r) {
  const p = new THREE.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); shape.holes.push(p);
}
function plate(shape, depth, bevel = .008) {
  const b = Math.min(bevel, depth / 4), d = depth - b * 2;
  const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: b > 0, bevelSize: b,
    bevelThickness: b, bevelSegments: 2, curveSegments: 10, steps: 1 });
  g.translate(0, 0, -d / 2); return g;
}
function grain() {
  const size = 64, data = new Uint8Array(size * size * 4);
  let seed = 73;
  for (let y = 0; y < size; y++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    for (let x = 0; x < size; x++) {
      const n = 205 + (seed % 37); const i = (y * size + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = n; data[i + 3] = 255;
    }
  }
  const t = new THREE.DataTexture(data, size, size); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 5); t.needsUpdate = true; return t;
}

// Native world units: complete deployment fits ±3.9 X, ±2.8 Y, ±2.4 Z.
// Structural progress and slow deterministic patrol time are independent.
export function createSwarm() {
  const group = new THREE.Group(); group.name = 'Coordinated autonomous compute swarm';
  const finish = grain();
  const aluminium = new THREE.MeshStandardMaterial({ color: '#a9b9bf', metalness: .86, roughness: .39,
    roughnessMap: finish, bumpMap: finish, bumpScale: .00035, envMapIntensity: .7 });
  const titanium = new THREE.MeshStandardMaterial({ color: '#425e70', metalness: .8, roughness: .38, envMapIntensity: .75 });
  const polymer = new THREE.MeshStandardMaterial({ color: '#182634', metalness: 0, roughness: .5 });
  const pcb = new THREE.MeshStandardMaterial({ color: '#185a64', metalness: .2, roughness: .45 });
  const copper = new THREE.MeshStandardMaterial({ color: '#d6a269', metalness: .85, roughness: .33 });
  const optical = new THREE.MeshStandardMaterial({ color: '#142c42', metalness: .25, roughness: .15 });
  const cyan = new THREE.MeshStandardMaterial({ color: '#88e6ee', emissive: '#2fc4e1', emissiveIntensity: .65, roughness: .35 });
  const amber = new THREE.MeshStandardMaterial({ color: '#ffb267', emissive: '#f07535', emissiveIntensity: .45, roughness: .4 });
  const materials = [aluminium, titanium, polymer, pcb, copper, optical, cyan, amber];
  const ownedGeometries = new Set();
  const box = (w, h, d, r = .015) => new RoundedBoxGeometry(w, h, d, 2, r);

  // Batch each material only within its independently moving assembly.
  function assembly(name, parent) {
    const g = new THREE.Group(); g.name = name; parent.add(g);
    const buckets = new Map();
    return {
      group: g,
      add(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
        geo.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
        const list = buckets.get(mat) || []; list.push(geo.index ? geo.toNonIndexed() : geo);
        if (geo.index) geo.dispose(); buckets.set(mat, list);
      },
      finish() {
        for (const [mat, geos] of buckets) {
          const merged = mergeGeometries(geos); geos.forEach(v => v.dispose());
          ownedGeometries.add(merged);
          const mesh = new THREE.Mesh(merged, mat); mesh.name = `${name} — ${materials.indexOf(mat)}`;
          mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh);
        }
        return g;
      },
    };
  }

  const rack = assembly('Docking backplane with nine recessed contact sockets', group);
  const back = outline(4.05, 3.18, .19);
  for (let row = -1; row <= 1; row++) for (let col = -1; col <= 1; col++)
    slot(back, .85, .45, .07, col * 1.3, row * .94);
  rack.add(plate(back, .14, .015), titanium, 0, 0, -.7);
  for (const x of [-1.93, 1.93]) rack.add(box(.1, 2.9, .17), aluminium, x, 0, -.63);
  for (const y of [-1.49, 1.49]) rack.add(box(3.85, .065, .08), copper, 0, y, -.79);
  for (const x of [-1.88, 1.88]) for (const y of [-1.41, 1.41]) {
    rack.add(new THREE.CylinderGeometry(.057, .057, .04, 12), polymer, x, y, -.6, Math.PI / 2);
    rack.add(new THREE.CylinderGeometry(.029, .029, .043, 8), aluminium, x, y, -.59, Math.PI / 2);
  }
  rack.finish();

  const socket = assembly('Nine dock recessed guides and power contacts', group);
  const agents = [];
  for (let i = 0; i < 9; i++) {
    const col = i % 3 - 1, row = 1 - Math.floor(i / 3);
    const root = new THREE.Group(); root.name = `Agent ${i + 1}: vented autonomous compute capsule`; group.add(root);
    const body = assembly(`Agent ${i + 1} hollow chassis, optical recess and PCB`, root);
    // Open U section: there is no hidden solid roof beneath the removable lid.
    const walls = new THREE.Shape();
    walls.moveTo(-.56, .3); walls.lineTo(-.56, -.215);
    walls.quadraticCurveTo(-.56, -.335, -.44, -.335); walls.lineTo(.44, -.335);
    walls.quadraticCurveTo(.56, -.335, .56, -.215); walls.lineTo(.56, .3);
    walls.quadraticCurveTo(.56, .335, .525, .335); walls.lineTo(.49, .335); walls.lineTo(.49, -.205);
    walls.quadraticCurveTo(.49, -.265, .43, -.265); walls.lineTo(-.43, -.265);
    walls.quadraticCurveTo(-.49, -.265, -.49, -.205); walls.lineTo(-.49, .335); walls.lineTo(-.525, .335);
    walls.quadraticCurveTo(-.56, .335, -.56, .3);
    body.add(plate(walls, .63, .009), aluminium);
    // A gasket, recess and locating lip remain readable when the lid opens.
    const gasket = outline(1.09, .65, .105); slot(gasket, .99, .55, .075);
    body.add(plate(gasket, .025, .003), polymer, 0, 0, .331);
    const face = outline(1.055, .595, .085);
    hole(face, -.265, .035, .115); slot(face, .255, .105, .026, .22, -.095);
    slot(face, .19, .045, .018, .23, .12);
    body.add(plate(face, .065, .007), titanium, 0, 0, .36);
    body.add(new THREE.TorusGeometry(.097, .013, 6, 24), copper, -.265, .035, .37);
    body.add(new THREE.CylinderGeometry(.085, .085, .022, 24), optical, -.265, .035, .34, Math.PI / 2);
    body.add(new THREE.CylinderGeometry(.038, .038, .018, 20), cyan, -.265, .035, .355, Math.PI / 2);
    body.add(box(.18, .025, .018, .009), cyan, .23, .12, .35);
    body.add(box(.23, .07, .025, .012), polymer, .22, -.095, .334);
    for (let p = 0; p < 5; p++) body.add(box(.023, .03, .025, .003), copper, .135 + p * .04, -.095, .355);
    // PCB is horizontal inside the shell: lids uncover silicon and a real fin stack.
    body.add(box(.89, .04, .51), pcb, 0, -.14, -.018);
    body.add(box(.32, .065, .29, .015), polymer, -.16, -.089, -.01);
    body.add(box(.29, .03, .27, .01), copper, -.16, -.043, -.01);
    for (let fin = 0; fin < 7; fin++) body.add(box(.025, .115, .235, .003), aluminium, -.28 + fin * .04, .025, -.01);
    for (const z of [-.16, -.055, .05, .155]) body.add(box(.19, .043, .069, .005), polymer, .27, -.095, z);
    for (const x of [-.41, .41]) for (const z of [-.2, .2]) {
      body.add(new THREE.CylinderGeometry(.025, .025, .08, 8), copper, x, -.08, z);
      body.add(new THREE.CylinderGeometry(.032, .032, .018, 8), titanium, x, -.027, z);
    }
    for (const x of [-.42, .42]) for (const y of [-.225, .225]) {
      body.add(new THREE.CylinderGeometry(.033, .033, .018, 12), aluminium, x, y, .404, Math.PI / 2);
      body.add(box(.032, .007, .005, .001), polymer, x, y, .415);
    }
    const rear = outline(1.04, .59, .08); slot(rear, .65, .17, .025, 0, -.02);
    body.add(plate(rear, .04, .004), titanium, 0, 0, -.318);
    for (let pin = 0; pin < 6; pin++) body.add(box(.045, .105, .15, .008), copper, -.25 + pin * .1, -.02, -.365);
    body.finish();

    const hinge = new THREE.Group(); hinge.name = `Agent ${i + 1} reversible hinged perforated lid`;
    hinge.position.set(0, .343, -.31); root.add(hinge);
    const cap = assembly(`Agent ${i + 1} pierced cover and machined hinge`, hinge);
    const roof = outline(1.08, .6, .095);
    for (let vent = 0; vent < 6; vent++) slot(roof, .065, .36, .025, -.285 + vent * .114, 0);
    cap.add(plate(roof, .048, .004), aluminium, 0, 0, .3, -Math.PI / 2);
    for (const x of [-.35, .35]) cap.add(new THREE.CylinderGeometry(.043, .043, .18, 12), titanium, x, -.008, 0, 0, 0, Math.PI / 2);
    cap.finish();

    socket.add(box(1.13, .1, .63), polymer, col * 1.3, row * .94 - .385, -.34);
    for (const side of [-1, 1]) socket.add(box(.07, .54, .38), titanium, col * 1.3 + side * .57, row * .94, -.43);
    socket.add(box(.66, .26, .09), polymer, col * 1.3, row * .94, -.73);
    for (let pin = 0; pin < 6; pin++) socket.add(box(.045, .09, .03, .004), copper, col * 1.3 - .25 + pin * .1, row * .94, -.675);
    agents.push({ root, hinge, col, row, dock: new THREE.Vector3(col * 1.3, row * .94, -.54),
      target: new THREE.Vector3(col * 2.35 + (row === 0 ? .12 : 0), row * 1.73, .5 + (i % 3) * .22) });
  }

  socket.finish();

  // Restrained orthogonal containment frame; its right gate opens on escalation.
  const perimeter = assembly('Permission perimeter with isolated escalation gate', group);
  for (const y of [-2.26, 2.26]) perimeter.add(box(6.45, .026, .026, .007), titanium, 0, y, -.42);
  perimeter.add(box(.026, 4.52, .026, .007), titanium, -3.225, 0, -.42);
  for (const x of [-3.225, 3.225]) for (const y of [-2.26, 2.26]) perimeter.add(box(.16, .16, .045, .025), cyan, x, y, -.42);
  perimeter.finish();
  const gate = assembly('Permission gate opens for the exceptional agent', group);
  gate.add(box(.032, 4.36, .032, .009), amber); gate.finish();

  const steps = 20, routeData = new Float32Array(9 * steps * 2 * 3);
  const routeGeometry = new THREE.BufferGeometry();
  routeGeometry.setAttribute('position', new THREE.BufferAttribute(routeData, 3).setUsage(THREE.DynamicDrawUsage));
  ownedGeometries.add(routeGeometry);
  const routeMaterial = new THREE.LineBasicMaterial({ color: '#64c9d4', transparent: true, opacity: .38, depthWrite: false });
  const routes = new THREE.LineSegments(routeGeometry, routeMaterial); routes.name = 'Nine independently routed task signals'; routes.frustumCulled = false; group.add(routes);
  const packetGeometry = box(.055, .055, .13, .012); ownedGeometries.add(packetGeometry);
  const packets = new THREE.InstancedMesh(packetGeometry, cyan, 18); packets.name = 'Travelling task packets'; packets.frustumCulled = false; group.add(packets);
  const packetPose = new THREE.Object3D(), endpoint = new THREE.Vector3(), point = new THREE.Vector3(), next = new THREE.Vector3();
  let currentState = {};

  function sampleRoute(agent, u, target) {
    // Smooth cubic routing starts behind each dock and approaches the rear connector.
    const a = agent.dock, b = agent.root.position, k = 1 - u;
    target.set(k * k * k * a.x + 3 * k * u * u * b.x + u * u * u * b.x,
      k * k * k * a.y + 3 * k * k * u * a.y + 3 * k * u * u * b.y + u * u * u * b.y,
      k * k * k * a.z + 3 * k * k * u * (a.z - .32) + 3 * k * u * u * (b.z - .75) + u * u * u * (b.z - .4));
    // X control one remains on its dock column.
    target.x += 3 * k * k * u * a.x;
  }

  function update(value, seconds = 0) {
    const t = clamp(value), time = Number.isFinite(seconds) ? seconds : 0;
    const release = phase(t, .12, .65), open = phase(t, .38, .84), breach = phase(t, .77, 1);
    agents.forEach((agent, i) => {
      const spread = phase(t, .12 + i * .012, .63 + i * .012);
      const patrol = spread * .055;
      agent.root.position.set(
        agent.col * 1.3 + (agent.target.x - agent.col * 1.3) * spread + Math.sin(time * .21 + i * 1.9) * patrol,
        agent.row * .94 + (agent.target.y - agent.row * .94) * spread + Math.sin(time * .26 + i * 1.4) * patrol,
        -.05 + (agent.target.z + .05) * spread + Math.sin(time * .18 + i) * patrol);
      if (i === 5) { agent.root.position.x += breach * .47; agent.root.position.z += breach * .48; }
      agent.root.rotation.set(-.08 * spread + Math.sin(time * .19 + i) * .017 * spread,
        -agent.col * .11 * spread + Math.sin(time * .16 + i * 2) * .025 * spread, agent.col * .045 * spread);
      agent.hinge.rotation.x = -1.23 * phase(t, .38 + i * .008, .82 + i * .008);
      for (let s = 0; s < steps; s++) {
        const index = (i * steps + s) * 6;
        sampleRoute(agent, s / steps, point); sampleRoute(agent, (s + 1) / steps, next);
        point.toArray(routeData, index); next.toArray(routeData, index + 3);
      }
      for (let p = 0; p < 2; p++) {
        const u = ((time * .058 + i * .137 + p * .5) % 1 + 1) % 1;
        sampleRoute(agent, u, point); sampleRoute(agent, Math.min(1, u + .008), endpoint);
        packetPose.position.copy(point); packetPose.lookAt(endpoint); packetPose.scale.setScalar(release);
        packetPose.updateMatrix(); packets.setMatrixAt(i * 2 + p, packetPose.matrix);
      }
    });
    gate.group.position.set(3.225 + breach * .2, 0, -.42 - breach * .5);
    gate.group.rotation.y = breach * .6;
    perimeter.group.visible = t > .27; gate.group.visible = t > .27;
    routes.visible = release > .001; packets.visible = routes.visible;
    routeMaterial.opacity = .12 + release * .27;
    routeGeometry.attributes.position.needsUpdate = true; packets.instanceMatrix.needsUpdate = true;
    currentState = { progress: t, release, lidOpening: open, permissionBreach: breach, agentCount: agents.length,
      capsules: agents.map(a => ({ position: a.root.position.toArray(), rotation: a.root.rotation.toArray().slice(0, 3), lidAngle: a.hinge.rotation.x })),
      gatePosition: gate.group.position.toArray() };
  }
  update(0, 0);
  return { group, update, get state() { return currentState; }, dispose() {
    ownedGeometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose()); routeMaterial.dispose(); finish.dispose();
    group.clear(); group.removeFromParent();
  } };
}
