import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
export const cameraDefaults = Object.freeze({
  position: [7, 17, 18],
  target: [-1.1, 0, 0],
  fov: 34,
});
// One scene unit = 20 mm. Key pitch is 19.05 mm; travel is 4.0 mm.
const TAU = Math.PI * 2,
  P = 0.9525;
function path(w, d, r, Type = THREE.Shape) {
  const s = new Type(),
    x = -w / 2,
    y = -d / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d);
  s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function offsetPath(p, x, y) {
  p.curves.forEach((c) => {
    for (const k of ["v0", "v1", "v2", "v3"])
      if (c[k]) {
        c[k].x += x;
        c[k].y += y;
      }
  });
  return p;
}
function circleHole(s, x, z, r) {
  const p = new THREE.Path();
  p.absarc(x, -z, r, 0, TAU, true);
  s.holes.push(p);
}
function extrusion(s, h, b = 0.015) {
  const g = new THREE.ExtrudeGeometry(s, {
    depth: h - b * 2,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: b,
    bevelThickness: b,
    curveSegments: 32,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, b, 0);
  return g;
}
function texture(brushed = false) {
  let seed = 81;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const data = new Uint8Array(512 * 512 * 4);
  for (let y = 0; y < 512; y++) {
    const line = rand();
    for (let x = 0; x < 512; x++) {
      const v =
        205 + Math.floor(35 * (brushed ? line * 0.8 + rand() * 0.2 : rand()));
      const i = (y * 512 + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = v;
      data[i + 3] = 255;
    }
  }
  const t = new THREE.DataTexture(data, 512, 512);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(brushed ? 2 : 8, brushed ? 6 : 8);
  t.needsUpdate = true;
  return t;
}
function legendTexture(text) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const x = c.getContext("2d");
  x.fillStyle = "#b4bdb5";
  x.fillRect(0, 0, 256, 256);
  x.font = `${text.length > 3 ? 20 : 25}px monospace`;
  x.textAlign = "left";
  x.textBaseline = "top";
  x.fillStyle = "#202c27";
  x.fillText(text, 40, 35);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
// Rounded rectangular sections produce a moulded skirt and a cylindrical dish.
function capGeometry(w, height, tilt) {
  const N = 96,
    positions = [],
    uv = [],
    indices = [],
    groups = [];
  const perimeter = (w, d, r, i) => {
    const a = (i / N) * TAU,
      cs = Math.cos(a),
      sn = Math.sin(a);
    return [
      Math.sign(cs) * (w / 2 - r) + r * cs,
      Math.sign(sn) * (d / 2 - r) + r * sn,
    ];
  };
  const rings = [
    [w - 0.055, 0.83, 0.075, 0.015, 0],
    [w, 0.87, 0.085, 0.055, 0],
    [w - 0.018, 0.855, 0.085, 0.14, 0],
    [w - 0.18, 0.7, 0.12, height - 0.065, 0],
    [w - 0.22, 0.66, 0.13, height - 0.014, 0],
    [w - 0.255, 0.625, 0.135, height, 1],
  ];
  for (let k = 1; k <= 10; k++) {
    const f = 1 - k / 11;
    rings.push([(w - 0.255) * f, 0.625 * f, 0.135 * f, height, 1]);
  }
  rings.push([0.001, 0.001, 0.0002, height, 1]);
  for (let j = 0; j < rings.length; j++) {
    const [rw, rd, r, y, top] = rings[j];
    for (let i = 0; i < N; i++) {
      const [x, z] = perimeter(rw, rd, r, i);
      positions.push(
        x,
        y + tilt * z + (top ? -0.055 * (1 - (z / 0.315) ** 2) : 0),
        z,
      );
      uv.push(top ? x / (w - 0.23) + 0.5 : 0.01, top ? 0.5 - z / 0.65 : 0.01);
      if (j > 0) {
        const a = (j - 1) * N + i,
          b = (j - 1) * N + ((i + 1) % N),
          c = j * N + i,
          d = j * N + ((i + 1) % N);
        indices.push(a, c, b, b, c, d);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.addGroup(0, 5 * N * 6, 0);
  g.addGroup(5 * N * 6, indices.length - 5 * N * 6, 1);
  g.computeVertexNormals();
  return g;
}
export function createKeyboard() {
  const group = new THREE.Group();
  group.name = "FORMA K–01";
  const assembly = (name) => {
    const g = new THREE.Group();
    g.name = name;
    group.add(g);
    return g;
  };
  const chassis = assembly("Keyboard chassis"),
    housing = assembly("Keyboard enclosure"),
    circuit = assembly("Keyboard circuit board"),
    mountingPlate = assembly("Keyboard switch plate"),
    switches = assembly("Keyboard switches");
  const assemblies = [chassis, housing, circuit, mountingPlate, switches];
  let fixed = chassis;
  const grain = texture(),
    brush = texture(true),
    ownedTextures = new Set([grain, brush]);
  const physical = (color, metalness, roughness, extra = {}) =>
    new THREE.MeshPhysicalMaterial({ color, metalness, roughness, ...extra });
  const m = {
    metal: physical("#626966", 1, 0.47, {
      roughnessMap: brush,
      anisotropy: 0.45,
      bumpMap: brush,
      bumpScale: 0.0007,
    }),
    edge: physical("#a2a9a5", 1, 0.29, {
      anisotropy: 0.5,
      roughnessMap: brush,
    }),
    dark: physical("#202624", 0.85, 0.51, { roughnessMap: brush }),
    pbt: physical("#222236", 0, 0.43, {
      roughnessMap: grain,
      bumpMap: grain,
      bumpScale: 0.00035,
    }),
    rubber: physical("#111513", 0, 0.87, { roughnessMap: grain }),
    switch: physical("#404844", 0.05, 0.37, {
      roughnessMap: grain,
      clearcoat: 0.3,
    }),
    stem: physical("#bccbbd", 0, 0.4),
    steel: physical("#9ca5a2", 1, 0.3),
    pcb: physical("#18223d", 0.2, 0.57),
    ink: physical("#b1b6af", 0.1, 0.6),
    glass: physical("#0b100e", 0.2, 0.23, { clearcoat: 1 }),
    led: new THREE.MeshStandardMaterial({
      color: "#c2eacb",
      emissive: "#a1e6b7",
      emissiveIntensity: 1.2,
    }),
  };
  const mesh = (g, mat, parent = fixed, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(g, mat);
    o.position.set(x, y, z);
    o.castShadow = true;
    o.receiveShadow = true;
    parent.add(o);
    return o;
  };
  const box = (w, h, d, r, mat, x = 0, y = 0, z = 0, parent = fixed) =>
    mesh(new RoundedBoxGeometry(w, h, d, 4, r), mat, parent, x, y, z);
  const plate = (s, h, mat, y = 0, parent = fixed, b = 0.015) =>
    mesh(extrusion(s, h, b), mat, parent, 0, y, 0);
  const cyl = (r, h, mat, x, y, z, parent = fixed, segments = 96) =>
    mesh(
      new THREE.CylinderGeometry(r, r, h, segments, 1),
      mat,
      parent,
      x,
      y,
      z,
    );
  const tube = (points, r, mat, parent = fixed, segments = 48) =>
    mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))),
        segments,
        r,
        10,
        false,
      ),
      mat,
      parent,
    );
  const ring = (r, inner, h, mat, x, y, z, parent = fixed) => {
    const s = new THREE.Shape();
    s.absarc(0, 0, r, 0, TAU);
    circleHole(s, 0, 0, inner);
    const o = plate(s, h, mat, 0, parent, 0.004);
    o.position.set(x, y, z);
    return o;
  };
  function screw(x, y, z, parent = fixed) {
    ring(0.099, 0.058, 0.018, m.dark, x, y, z, parent);
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 0.07, 0, TAU);
    const socket = new THREE.Path();
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6;
      i
        ? socket.lineTo(Math.cos(a) * 0.029, Math.sin(a) * 0.029)
        : socket.moveTo(Math.cos(a) * 0.029, Math.sin(a) * 0.029);
    }
    socket.closePath();
    shape.holes.push(socket);
    const o = plate(shape, 0.025, m.steel, 0, parent, 0.004);
    o.position.set(x, y + 0.01, z);
  }
  function text(label, w, d, x, y, z, parent = fixed, color = "#a7ada6") {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.font = "30px monospace";
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 512, 64);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    ownedTextures.add(t);
    const o = mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({
        map: t,
        transparent: true,
        depthWrite: false,
      }),
      parent,
      x,
      y,
      z,
    );
    o.rotation.x = -Math.PI / 2;
    o.castShadow = false;
    return o;
  }
  const mounts = [
    [-6.84, -3.62],
    [6.84, -3.62],
    [-6.84, 2.98],
    [6.84, 2.98],
    [0, 2.98],
  ];
  const base = offsetPath(path(14.55, 7.3, 0.35), 0, 0.35);
  for (const [x, z] of mounts) circleHole(base, x, z, 0.08);
  plate(base, 0.19, m.dark, 0.15);
  const underglow = offsetPath(path(14.58, 7.32, 0.35), 0, 0.35);
  underglow.holes.push(offsetPath(path(14.39, 7.13, 0.3, THREE.Path), 0, 0.35));
  plate(underglow, 0.06, m.led, 0.28, chassis, 0.007);
  const seam = offsetPath(path(14.58, 7.32, 0.35), 0, 0.35);
  seam.holes.push(offsetPath(path(14.16, 6.9, 0.25, THREE.Path), 0, 0.35));
  plate(seam, 0.035, m.rubber, 0.35);
  fixed = housing;
  const body = offsetPath(path(14.6, 7.34, 0.36), 0, 0.35);
  body.holes.push(offsetPath(path(13.82, 5.18, 0.2, THREE.Path), 0, -0.4));
  circleHole(body, 6.38, -3.32, 0.23);
  body.holes.push(offsetPath(path(3.4, 0.52, 0.08, THREE.Path), 2.98, 3.31));
  for (const [x, z] of mounts) circleHole(body, x, z, 0.085);
  plate(body, 0.56, m.metal, 0.39, fixed, 0.045);
  // Bright milled perimeter: thin actual geometry, no painted edge effect.
  const lip = offsetPath(path(14.54, 7.28, 0.34), 0, 0.35);
  lip.holes.push(offsetPath(path(14.49, 7.23, 0.325, THREE.Path), 0, 0.35));
  plate(lip, 0.015, m.edge, 0.938, fixed, 0.004);
  const rows = [
    [
      ["ESC", 1],
      ["1", 1],
      ["2", 1],
      ["3", 1],
      ["4", 1],
      ["5", 1],
      ["6", 1],
      ["7", 1],
      ["8", 1],
      ["9", 1],
      ["0", 1],
      ["−", 1],
      ["=", 1],
      ["DEL", 1],
    ],
    [
      ["TAB", 1.35],
      ...["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"].map((x) => [x, 1]),
      ["[", 1],
      ["]", 1],
      ["\\", 0.65],
    ],
    [
      ["CAPS", 1.65],
      ...["A", "S", "D", "F", "G", "H", "J", "K", "L"].map((x) => [x, 1]),
      [";", 1],
      ["'", 1],
      ["ENTER", 1.35],
    ],
    [
      ["SHIFT", 2.05],
      ...["Z", "X", "C", "V", "B", "N", "M"].map((x) => [x, 1]),
      [",", 1],
      [".", 1],
      ["/", 1],
      ["↑", 1],
      ["FN", 0.95],
    ],
    [
      ["CTRL", 1.25],
      ["OPT", 1.25],
      ["CMD", 1.25],
      ["SPACE", 6.25],
      ["CMD", 1],
      ["←", 1],
      ["↓", 1],
      ["→", 1],
    ],
  ];
  const keys = [],
    byId = new Map(),
    switchPositions = [];
  rows.forEach((row, r) => {
    let x = -7 * P;
    for (const [id, u] of row) {
      const center = x + (u * P) / 2,
        z = -1.56 + r * P;
      keys.push({ id, u, x: center, z, row: r });
      switchPositions.push([center, z]);
      x += u * P;
    }
  });
  fixed = mountingPlate;
  const switchPlate = path(13.76, 5.1, 0.18);
  for (const [x, z] of switchPositions)
    switchPlate.holes.push(
      offsetPath(path(0.715, 0.715, 0.04, THREE.Path), x, -z),
    );
  plate(switchPlate, 0.075, m.dark, 0.69);
  plate(path(13.75, 5.1, 0.18), 0.065, m.pcb, 0.47, circuit);
  const copper = physical("#a06fbb", 0.8, 0.35);
  for (let i = 0; i < 24; i++) {
    const x = -6.2 + i * 0.53;
    box(0.018, 0.008, 4.4, 0.003, copper, x, 0.54, 0.25, circuit);
    for (let r = 0; r < 5; r++) {
      cyl(0.055, 0.014, m.steel, x, 0.55, -1.56 + r * P, circuit, 20);
    }
  }
  for (let i = 0; i < 8; i++) {
    box(0.42, 0.08, 0.32, 0.02, m.dark, -5 + i * 1.4, 0.575, 0.6, circuit);
  }
  fixed = housing;
  for (const [x, z] of mounts) screw(x, 0.95, z);
  fixed = chassis;
  for (const x of [-5.7, 5.7])
    for (const z of [-2.45, 2.48]) {
      box(1.35, 0.2, 0.52, 0.15, m.rubber, x, 0.09, z);
      const underside = new THREE.Group();
      fixed.add(underside);
      underside.position.set(x, 0.15, z + 0.41);
      underside.rotation.x = Math.PI;
      screw(0, 0, 0, underside);
    }
  const moving = [],
    keyLights = [],
    geometries = new Map(),
    legendMats = new Map();
  fixed = switches;
  for (const key of keys) {
    const { id, u, x, z, row } = key;
    box(0.715, 0.15, 0.715, 0.047, m.rubber, x, 0.7, z);
    box(0.64, 0.18, 0.64, 0.062, m.switch, x, 0.855, z);
    for (const dx of [-0.31, 0.31])
      box(0.065, 0.105, 0.24, 0.018, m.switch, x + dx, 0.86, z);
    for (const dz of [-0.3, 0.3])
      box(0.28, 0.035, 0.08, 0.014, m.edge, x, 0.795, z + dz);
    const movingKey = new THREE.Group();
    movingKey.position.set(x, 0.98, z);
    group.add(movingKey);
    movingKey.name = `key:${id}`;
    box(0.245, 0.24, 0.085, 0.012, m.stem, 0, 0.025, 0, movingKey);
    box(0.085, 0.24, 0.245, 0.012, m.stem, 0, 0.025, 0, movingKey);
    const height = [0.56, 0.5, 0.45, 0.49, 0.57][row],
      tilt = [-0.2, -0.1, 0.015, 0.12, 0.19][row];
    const geoKey = `${u}-${row}`;
    if (!geometries.has(geoKey))
      geometries.set(geoKey, capGeometry(u * P - 0.075, height, tilt));
    mesh(geometries.get(geoKey), m.pbt, movingKey, 0, 0.13, 0);
    if (id !== "SPACE") {
      const c = document.createElement("canvas");
      c.width = c.height = 256;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#d8ddff";
      ctx.font = `${id.length > 2 ? 43 : 65}px monospace`;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(id, 28, 24);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      ownedTextures.add(tex);
      const ink = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      });
      const decal = mesh(
        new THREE.PlaneGeometry(0.52, 0.5),
        ink,
        movingKey,
        -(u > 1 ? (u - 1) * P * 0.3 : 0),
        height + 0.14,
        0,
      );
      decal.rotation.x = -Math.PI / 2 + tilt;
      decal.castShadow = false;
    }
    if (id === "F" || id === "J")
      box(
        0.18,
        0.017,
        0.025,
        0.008,
        m.pbt,
        0,
        0.13 + height - 0.032,
        0.15,
        movingKey,
      );
    if (u > 1.3) {
      const offset = u > 3 ? 2.36 : (u * P - 0.58) / 2;
      for (const dx of [-offset, offset]) {
        box(0.24, 0.19, 0.34, 0.035, m.rubber, x + dx, 0.82, z);
        box(0.1, 0.23, 0.12, 0.018, m.stem, dx, 0.04, 0, movingKey);
      }
      tube(
        [
          [x - offset, 0.8, z],
          [x - offset, 0.79, z + 0.28],
          [x, 0.79, z + 0.32],
          [x + offset, 0.79, z + 0.28],
          [x + offset, 0.8, z],
        ],
        0.022,
        m.steel,
      );
    }
    const glow = new THREE.MeshStandardMaterial({
      color: "#8877ff",
      emissive: "#8877ff",
      emissiveIntensity: 2.2,
      roughness: 0.4,
    });
    const rim = box(
      u * P - 0.035,
      0.065,
      0.86,
      0.03,
      glow,
      0,
      0.09,
      0,
      movingKey,
    );
    rim.castShadow = false;
    keyLights.push({ material: glow, x, z, id });
    moving.push({ group: movingKey, id, x, z, row, rest: 0.98 });
    if (!byId.has(id)) byId.set(id, movingKey);
  }
  fixed = housing;
  // Encoder collar, scalloped grip, machined top, and engraved index.
  ring(0.46, 0.255, 0.045, m.rubber, 6.38, 0.965, -3.32);
  const knob = new THREE.Group();
  knob.position.set(6.38, 1.015, -3.32);
  fixed.add(knob);
  const knobShape = new THREE.Shape();
  for (let i = 0; i < 384; i++) {
    const a = (i / 384) * TAU,
      r = 0.39 + (i % 4 === 0 ? 0.009 : 0);
    i
      ? knobShape.lineTo(Math.cos(a) * r, Math.sin(a) * r)
      : knobShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  knobShape.closePath();
  plate(knobShape, 0.39, m.metal, 0, knob, 0.025);
  cyl(0.363, 0.019, m.edge, 0, 0.392, 0, knob);
  cyl(0.344, 0.012, m.dark, 0, 0.407, 0, knob);
  box(0.019, 0.005, 0.102, 0.008, m.ink, 0, 0.417, -0.232, knob);
  text("F O R M A   /   K–01", 3.35, 0.3, -4.85, 0.954, -3.32);
  text("INPUT INSTRUMENT   ·   REV 01", 3.0, 0.2, -0.82, 0.954, -3.32);
  text("01 / USB–C", 1.4, 0.16, -5.76, 0.965, 2.98);
  box(3.4, 0.08, 0.52, 0.07, m.rubber, 2.98, 0.91, -3.31);
  box(3.27, 0.016, 0.4, 0.045, m.glass, 2.98, 0.961, -3.31);
  const oledCanvas = document.createElement("canvas");
  oledCanvas.width = 1024;
  oledCanvas.height = 128;
  const oledTexture = new THREE.CanvasTexture(oledCanvas);
  oledTexture.colorSpace = THREE.SRGBColorSpace;
  oledTexture.anisotropy = 8;
  ownedTextures.add(oledTexture);
  const oled = mesh(
    new THREE.PlaneGeometry(3.13, 0.34),
    new THREE.MeshBasicMaterial({ map: oledTexture }),
    fixed,
    2.98,
    0.975,
    -3.31,
  );
  oled.rotation.x = -Math.PI / 2;
  oled.castShadow = false;
  cyl(0.032, 0.018, m.led, 5.1, 0.963, -3.31);
  fixed = chassis;
  // Port sleeve and strain relief. Cable has physically crossing helical braids.
  box(0.58, 0.3, 0.39, 0.1, m.dark, -5.68, 0.6, -4.09);
  box(0.43, 0.19, 0.32, 0.065, m.edge, -5.68, 0.6, -4.3);
  box(0.48, 0.24, 0.62, 0.07, m.rubber, -5.68, 0.6, -4.57);
  for (let i = 0; i < 5; i++)
    box(0.495, 0.255, 0.034, 0.045, m.rubber, -5.68, 0.6, -4.35 - i * 0.085);
  const curve = new THREE.CatmullRomCurve3(
    [
      [-5.68, 0.6, -4.79],
      [-5.7, 0.48, -5.25],
      [-6.03, 0.25, -5.58],
      [-7.1, 0.17, -6.3],
      [-8.5, 0.13, -6.35],
      [-9.7, 0.12, -5.9],
      [-10.6, 0.12, -5.2],
    ].map((p) => new THREE.Vector3(...p)),
  );
  mesh(new THREE.TubeGeometry(curve, 180, 0.103, 20, false), m.rubber);
  const plug = new THREE.Group();
  plug.position.set(-10.65, 0.15, -5.16);
  plug.rotation.y = -0.88;
  fixed.add(plug);
  box(0.32, 0.24, 0.64, 0.08, m.rubber, 0, 0, 0, plug);
  box(0.29, 0.15, 0.3, 0.055, m.edge, 0, 0, 0.42, plug);
  box(0.21, 0.08, 0.013, 0.03, m.rubber, 0, 0, 0.575, plug);
  const frames = curve.computeFrenetFrames(420, false);
  for (let strand = 0; strand < 12; strand++) {
    const pts = [];
    for (let i = 0; i <= 420; i++) {
      const t = i / 420,
        a = t * TAU * 43 * (strand % 2 ? 1 : -1) + (strand * TAU) / 12,
        r = 0.104 + 0.003 * Math.sin(t * TAU * 86);
      const point = curve
        .getPointAt(t)
        .addScaledVector(frames.normals[i], Math.cos(a) * r)
        .addScaledVector(frames.binormals[i], Math.sin(a) * r);
      pts.push(point);
    }
    mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(pts),
        840,
        0.009,
        5,
        false,
      ),
      strand % 3 ? m.dark : m.switch,
    );
  }
  // Batch within each independently moving layer; never merge across a seam.
  for (const parent of assemblies) {
    parent.updateMatrixWorld(true);
    const batches = new Map();
    parent.traverse((o) => {
      if (
        !o.isMesh ||
        o === oled ||
        Array.isArray(o.material) ||
        o.material.transparent
      )
        return;
      const k = o.material.uuid;
      if (!batches.has(k))
        batches.set(k, { material: o.material, geometries: [], meshes: [] });
      const g = o.geometry.clone().applyMatrix4(o.matrixWorld);
      batches.get(k).geometries.push(g.index ? g.toNonIndexed() : g);
      if (g.index) g.dispose();
      batches.get(k).meshes.push(o);
    });
    for (const b of batches.values()) {
      const g = mergeGeometries(b.geometries);
      if (g) {
        for (const o of b.meshes) {
          o.removeFromParent();
          o.geometry.dispose();
        }
        mesh(g, b.material, parent);
      }
      b.geometries.forEach((g) => g.dispose());
    }
  }
  const phase = (t, a, b) => {
    const u = THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);
    return u * u * (3 - 2 * u);
  };
  const hues = ["#3adfff", "#7066ff", "#df46ff", "#ff65b3"].map(
    (c) => new THREE.Color(c),
  );
  let state;
  const ctx = oledCanvas.getContext("2d");
  ctx.fillStyle = "#0b0e20";
  ctx.fillRect(0, 0, 1024, 128);
  ctx.fillStyle = "#a5c9ff";
  ctx.font = "30px monospace";
  ctx.fillText("FORMA / SPECTRUM", 38, 54);
  ctx.fillStyle = "#9d66ff";
  ctx.fillRect(38, 88, 930, 4);
  oledTexture.needsUpdate = true;
  function update(t, time = 0) {
    t = THREE.MathUtils.clamp(t, 0, 1);
    const open = phase(t, 0.12, 0.62),
      split = phase(t, 0.3, 0.88),
      fan = phase(t, 0.58, 1);
    chassis.position.set(0, -split * 0.75, 0);
    housing.position.set(0, open * 1.5, -open * 1.05);
    housing.rotation.set(open * 0.045, 0, 0);
    circuit.position.set(0, split * 0.42, 0);
    mountingPlate.position.set(0, split * 1.15, 0);
    switches.position.set(0, split * 1.85, 0);
    for (const k of moving) {
      const lift = phase(t, 0.2 + k.row * 0.045, 0.75 + k.row * 0.035);
      k.group.position.set(
        k.x * (1 + fan * 0.045),
        k.rest +
          lift * (2.8 + k.row * 0.11) +
          Math.sin(time * 0.45 + k.row * 0.9) * lift * 0.035,
        k.z + fan * (k.row - 2) * 0.14,
      );
      k.group.rotation.set(
        lift * 0.045,
        0,
        lift ? Math.sin(time * 0.27 + k.x * 0.3) * lift * 0.004 : 0,
      );
    }
    for (const k of keyLights) {
      const wave =
        (((time * 0.13 + k.x * 0.09 + k.z * 0.13) % hues.length) +
          hues.length) %
        hues.length;
      const i = Math.floor(wave),
        u = wave - i;
      k.material.emissive.copy(hues[i]).lerp(hues[(i + 1) % hues.length], u);
      k.material.color.copy(k.material.emissive);
      k.material.emissiveIntensity =
        2.2 + 0.55 * Math.sin(time * 0.8 + k.x * 0.22 + k.z * 0.4);
    }
    const hue = (((time * 0.08) % hues.length) + hues.length) % hues.length,
      index = Math.floor(hue);
    m.led.emissive
      .copy(hues[index])
      .lerp(hues[(index + 1) % hues.length], hue - index);
    m.led.color.copy(m.led.emissive);
    m.led.emissiveIntensity = 2;
    state = {
      progress: t,
      enclosure: open,
      layers: split,
      keycaps: fan,
      hue: m.led.emissive.getHexString(),
    };
    return state;
  }
  update(0);
  return {
    group,
    update,
    get state() {
      return state;
    },
    cameraDefaults,
    dispose() {
      const gs = new Set(),
        ms = new Set();
      group.traverse((o) => {
        if (o.geometry) gs.add(o.geometry);
        if (o.material)
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) =>
            ms.add(m),
          );
      });
      gs.forEach((g) => g.dispose());
      ms.forEach((m) => m.dispose());
      ownedTextures.forEach((t) => t.dispose());
      group.removeFromParent();
    },
  };
}
export default createKeyboard;
