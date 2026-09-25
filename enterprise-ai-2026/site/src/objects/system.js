import * as THREE from 'three';
import { circle, dispose, materials, mesh, phase, plate, progress } from './memory/parts.js';

// A four-stage mechanical SDLC funnel: nesting tool sleeves open into a row.
// Native axis is +Z (open mouth toward the viewer). The host owns placement.
export function createSystem() {
  const group = new THREE.Group(); group.name = 'Mechanical SDLC funnel';
  const mat = materials('#bc8152');
  mat.metal.color.set('#b5bdc0'); mat.metal.roughness = .34;
  mat.edge.color.set('#3a4a53'); mat.edge.roughness = .43;
  const sizes = [1.75, 1.3, .94, .66], lengths = [2.15, 1.82, 1.48, 1.14];
  const names = ['Code', 'Test', 'Operate', 'Monitor and debug'];
  const stages = [], indicators = [], ownedMaterials = Object.values(mat);
  // A very quiet finish remains visible on the inner bores under oblique light.
  mat.edge.emissive.set('#263039'); mat.edge.emissiveIntensity = .08;
  const lathe = (points, segments = 80) => {
    const g = new THREE.LatheGeometry(points.map(p => new THREE.Vector2(...p)), segments);
    g.rotateX(Math.PI / 2); return g;
  };
  const screwGeometry = lathe([[.014, -.014], [.035, -.014], [.04, -.009], [.04, .009], [.034, .016], [.014, .016], [.014, -.014]], 16);
  const washerGeometry = lathe([[.041, -.006], [.053, -.006], [.056, 0], [.053, .007], [.041, .007], [.041, -.006]], 24);
  // The side-by-side target accounts for each sleeve's outside flange diameter.
  const radii = sizes.map(r => r + .08), gap = .34;
  const width = radii.reduce((a, r) => a + r * 2, 0) + gap * 3;
  let cursor = -width / 2;
  for (let i = 0; i < 4; i++) {
    const r = sizes[i], length = lengths[i], rear = r * .82, wall = .085;
    const sleeve = new THREE.Group(); sleeve.name = `${names[i]} tapered sleeve`; group.add(sleeve);
    const targetX = cursor + radii[i]; cursor += radii[i] * 2 + gap;
    stages.push({ sleeve, targetX, radius: r, length });
    // Separate outer and inner surfaces meet at radiused annular ends. Every
    // mouth is a real opening with a continuous, visibly thick bore behind it.
    const outer = [[rear - .025, -length / 2], [rear, -length / 2 + .025],
      [rear, -length / 2 + .09], [r, length / 2 - .065], [r, length / 2 - .022], [r - .022, length / 2]];
    mesh(sleeve, lathe(outer), i === 0 ? mat.accent : mat.metal).name = `${names[i]} brushed outer shell`;
    const inner = [[r - wall, length / 2], [r - wall - .013, length / 2 - .032],
      [rear - wall, -length / 2 + .028], [rear - wall, -length / 2]];
    const innerMesh = mesh(sleeve, lathe(inner), mat.edge);
    innerMesh.name = `${names[i]} open inner bore`;
    const front = new THREE.Shape(); front.absarc(0, 0, r + .08, 0, Math.PI * 2, false);
    circle(front, 0, 0, r - wall);
    for (let j = 0; j < 8; j++) {
      const a = j * Math.PI / 4; circle(front, Math.cos(a) * (r - .008), Math.sin(a) * (r - .008), .029);
    }
    mesh(sleeve, plate(front, .085, .012), mat.metal, 0, 0, length / 2 - .012).name = `${names[i]} drilled front flange`;
    const backProfile = [[rear - wall, -.022], [rear + .032, -.022], [rear + .047, -.007],
      [rear + .047, .018], [rear + .029, .033], [rear - wall, .033], [rear - wall, -.022]];
    mesh(sleeve, lathe(backProfile), mat.edge, 0, 0, -length / 2 + .008).name = `${names[i]} rear locating collar`;
    // A thin light-guide sits in the machined groove just inside the flange.
    const lightProfile = [[r - wall + .009, -.005], [r - wall + .027, -.005],
      [r - wall + .027, .005], [r - wall + .009, .005], [r - wall + .009, -.005]];
    mesh(sleeve, lathe(lightProfile), mat.signal, 0, 0, length / 2 + .035).name = `${names[i]} rim light guide`;
    for (let j = 0; j < 8; j++) {
      const a = j * Math.PI / 4, x = Math.cos(a) * (r - .008), y = Math.sin(a) * (r - .008);
      mesh(sleeve, washerGeometry, mat.edge, x, y, length / 2 + .039);
      mesh(sleeve, screwGeometry, mat.accent, x, y, length / 2 + .052);
    }
    // Indexed barrel bands and an inset service strip explain the cylindrical
    // construction without turning the instrument into decorative orbit rings.
    for (const f of [.2, .72]) {
      const bandRadius = THREE.MathUtils.lerp(rear, r, f), z = -length / 2 + length * f;
      const bandProfile = [[bandRadius - .006, -.019], [bandRadius + .014, -.019],
        [bandRadius + .02, -.012], [bandRadius + .02, .012], [bandRadius + .014, .019], [bandRadius - .006, .019]];
      mesh(sleeve, lathe(bandProfile), mat.edge, 0, 0, z);
    }
    const guide = new THREE.Mesh(new THREE.BoxGeometry(.10, .025, length * .52), mat.edge);
    guide.position.set(0, -.92 * r, -.025); guide.rotation.x = -.17; sleeve.add(guide);
    const marker = mesh(sleeve, new THREE.BoxGeometry(.042, .036, .09), mat.signal);
    indicators.push(marker);
  }
  const finishes = new Map(ownedMaterials.map(m => [m, m.opacity]));
  for (const material of finishes.keys()) material.alphaHash = true;
  let state;
  function update(p = {}, seconds = 0) {
    const time = Number.isFinite(seconds) ? seconds : 0;
    const t = progress(p.progress ?? 0), spread = phase(t, .56, .80);
    const strength = progress(p.strength ?? 0);
    group.visible = strength > .001;
    group.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0);
    group.scale.setScalar(Number.isFinite(p.scale) ? p.scale : 1);
    group.rotation.set((p.tilt ?? .13) + Math.sin(time * .11) * .012,
      (p.turn ?? -.13) + Math.sin(time * .09) * .035, 0);
    for (const [material, opacity] of finishes) {
      material.opacity = opacity * strength;
    }
    stages.forEach(({ sleeve, targetX, radius, length }, i) => {
      // Smallest first: clear every front flange before any sideways travel.
      const extraction = i === 0 ? 0 : phase(t, (3-i)*.18, (4-i)*.18);
      const returnDepth = phase(t, .82, 1);
      sleeve.position.set(targetX * spread, 0, i * 2.7 * extraction * (1-returnDepth));
      sleeve.rotation.set(0, 0, 0);
      indicators[i].position.set(0, -.92 * radius + .023, Math.sin(time * .28 + i * .7) * length * .19);
      indicators[i].rotation.x = -.17;
    });
    state = { ...p, progress: t, spread, strength, time, nativeWidth: width,
      rotation: group.rotation.toArray().slice(0, 3), stages: stages.map(({ sleeve }) => ({
        name: sleeve.name, position: sleeve.position.toArray(), rotation: sleeve.rotation.z, yaw:sleeve.rotation.y,
      })) };
  }
  update();
  return { group, update, get state() { return state; }, dispose: () => {
    // Dispose the one unused finish too; disposeTree handles all attached data.
    mat.ink.dispose(); mat.dark.dispose(); dispose(group);
  } };
}
