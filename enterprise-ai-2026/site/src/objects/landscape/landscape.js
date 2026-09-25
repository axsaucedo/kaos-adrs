import * as THREE from "three";

export const palettes = Object.freeze({
  winter: {top:'#bdd9ea',middle:'#d3e5ec',horizon:'#edf0e8',glow:'#f8efce',sun:'#fff5d5',ridges:['#dce8ea', '#cddfe4', '#bbd3dc', '#a9c5d1', '#94b6c6', '#83a7ba']},
  cloud: {top:'#a8c2d3',middle:'#c8d8df',horizon:'#e5e3d8',glow:'#d9c0a9',sun:'#fff0ba',ridges:['#d3deda', '#c1d1d1', '#adc4c9', '#99b6c1', '#85a7b6', '#7395a8']},
  storm: {top:'#30495d',middle:'#435d72',horizon:'#7c92a1',glow:'#8eabb7',sun:'#ffe1a0',ridges:['#607b8e', '#557286', '#4b677d', '#415b72', '#354d65', '#293f57']},
  autumn: {top:'#91b9d3',middle:'#d7c5cb',horizon:'#f3c8ab',glow:'#ffe0a4',sun:'#fff0bd',ridges:['#dba99d', '#ce907c', '#be785f', '#ad624f', '#994f46', '#83443f']},
  spring: {top:'#b5dbe6',middle:'#d1e7e2',horizon:'#f4e9ca',glow:'#fff1c9',sun:'#fff6db',ridges:['#d6e0bf', '#c4d5ab', '#b0c999', '#9bbf8a', '#87ae7f', '#769d76']},
  sunset: {
    top: '#483047', middle: '#b65b69', horizon: '#ffc090',
    glow: '#ffd1a0', sun: '#ffebc6',
    ridges: ['#db9185', '#c97870', '#b35e5d', '#9b494e', '#803c46', '#64333e'],
  },
  dusk: {
    top: "#241b32",
    middle: "#953746",
    horizon: "#ff8557",
    glow: "#ffb66c",
    sun: "#ffe6bd",
    ridges: ['#b77279', '#995e6f', '#794759', '#593345', '#3d2939', '#261f2f'],
  },
  morning: {
    top:'#80bddf',
    middle:'#bcdfed',
    horizon:'#f5e4c4',
    glow: "#ffe4aa",
    sun: "#ffebbf",
    ridges:['#d6ddd1', '#c7d5cb', '#b5c9c1', '#a2bcb6', '#8aaca9', '#779b9f'],
  },
  rain: {
    top:'#35536b',
    middle:'#4b687e',
    horizon:'#8398a8',
    glow: "#abbac0",
    sun: "#ffe5ac",
    ridges:['#637d90', '#587489', '#4d6c83', '#436078', '#38536c', '#2c435b'],
  },
  snow: {
    top:'#afcadd',
    middle:'#d3e1e9',
    horizon:'#f0f1ee',
    glow: "#edf2ee",
    sun: "#eef4f0",
    ridges:['#e1e9ec', '#d5e2e8', '#c5d8e2', '#b2cbd8', '#9cbbcd', '#8aaabd'],
  },
  clear: {
    top:'#79bbe2',
    middle:'#b9deef',
    horizon:'#f3e7cc',
    glow: "#ffe0a5",
    sun: "#fff0be",
    ridges:['#d8ddc5', '#c9d4bc', '#b6c9ae', '#a0ba9e', '#8cac92', '#7b9d89'],
  },
  night: {
    top: "#090c13",
    middle: "#171d2b",
    horizon: "#424454",
    glow: "#545267",
    sun: "#9aabc0",
    ridges: ["#343949", "#2b3040", "#232a38", "#1c2330", "#151d27", "#0e151d"],
  },
  dawn: {
    top: "#262838",
    middle: "#b66a64",
    horizon: "#ffd28a",
    glow: "#fff3ac",
    sun: "#fff7c9",
    ridges: ["#b7a5a9", "#8f8fa1", "#637a94", "#3e617e", "#274762", "#182f48"],
  },
  eclipse: {
    top: '#1b112d', middle: '#49243f', horizon: '#9b4659',
    glow: '#f05b70', sun: '#ffbcc2',
    ridges: ['#904b65', '#783e5b', '#603149', '#4a293e', '#362237', '#251b2c'],
  },
});

export const headlineRegion = Object.freeze({
  left: 0.06,
  right: 0.48,
  top: 0.2,
  bottom: 0.52,
  color: "#f4eee7",
});
export const cameraDefaults = Object.freeze({
  height: 10,
  position: [0, 0, 20],
  near: 0.1,
  far: 100,
});

export function createLandscapeCamera(aspect = 16 / 9) {
  const camera = new THREE.OrthographicCamera(
    -5 * aspect,
    5 * aspect,
    5,
    -5,
    cameraDefaults.near,
    cameraDefaults.far,
  );
  camera.position.set(...cameraDefaults.position);
  return camera;
}

const color = (hex) =>
  new THREE.Vector3(
    ...hex
      .slice(1)
      .match(/../g)
      .map((n) => parseInt(n, 16) / 255),
  );
const vertex = `
  varying vec2 vUv;
  varying vec3 vPosition;
  void main() {
    vUv = uv;
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Long, individually drawn contours. Cubic sampling softens the corners without
// introducing random detail or turning the silhouette into a sine wave.
const contours = [
  [
    0.4, 0.42, 0.435, 0.405, 0.44, 0.425, 0.4, 0.435, 0.47, 0.44, 0.485, 0.44,
    0.41, 0.42, 0.44,
  ],
  [
    0.37, 0.39, 0.42, 0.38, 0.355, 0.38, 0.365, 0.36, 0.41, 0.43, 0.395, 0.37,
    0.36, 0.38, 0.4,
  ],
  [
    0.41, 0.44, 0.425, 0.395, 0.355, 0.34, 0.355, 0.37, 0.34, 0.32, 0.35, 0.395,
    0.41, 0.37, 0.35,
  ],
  [
    0.3, 0.32, 0.285, 0.26, 0.29, 0.325, 0.31, 0.275, 0.3, 0.345, 0.325, 0.295,
    0.27, 0.29, 0.32,
  ],
  [
    0.3, 0.285, 0.26, 0.235, 0.2, 0.19, 0.21, 0.235, 0.25, 0.235, 0.21, 0.19,
    0.22, 0.25, 0.27,
  ],
  [
    0.13, 0.15, 0.13, 0.115, 0.14, 0.16, 0.18, 0.16, 0.14, 0.13, 0.145, 0.175,
    0.195, 0.18, 0.16,
  ],
];
const contourCurves = contours.map(points => new THREE.SplineCurve(points.map(
  (y, i) => new THREE.Vector2(-.8 + i / (points.length - 1) * 1.6, y - .5),
)));

function ridgeGeometry(points) {
  const shape = new THREE.Shape();
  shape.moveTo(-0.8, -0.75);
  const curve = new THREE.SplineCurve(
    points.map(
      (y, i) =>
        new THREE.Vector2(-0.8 + (i / (points.length - 1)) * 1.6, y - 0.5),
    ),
  );
  for (let i = 0; i <= 1400; i++) {
    const t = i / 1400;
    const p = curve.getPoint(t);
    const segment = Math.min(
      points.length - 2,
      Math.floor(t * (points.length - 1)),
    );
    const linear =
      THREE.MathUtils.lerp(
        points[segment],
        points[segment + 1],
        t * (points.length - 1) - segment,
      ) - 0.5;
    shape.lineTo(p.x, THREE.MathUtils.lerp(linear, p.y, 0.48));
  }
  shape.lineTo(0.8, -0.75);
  shape.closePath();
  return new THREE.ShapeGeometry(shape);
}

/** A clock-free environment. All positions and colors are derived from t.
 * Geometry occupies width = 10 * aspect, height = 10, z = -2…8.
 * Use an orthographic camera for the intended framing; the host owns its camera.
 */
export function createLandscape({
  palette = "dusk",
  aspect = 16 / 9,
  grain = 0.35,
  reducedMotion = false,
} = {}) {
  if (!palettes[palette])
    throw new RangeError(`Unknown landscape palette: ${palette}`);
  const group = new THREE.Group();
  group.name = "Quiet landscape";
  let currentPalette = palette;
  let day = 0;
  let night = 0, cloud = 0, eclipse = palette === 'eclipse' ? 1 : 0, solarOccluded = false;
  let eclipseTransit = eclipse ? .5 : 0;
  let terrainAtSun = 0;
  let dawnRatio = palette === "dawn" ? 1 : 0;
  let progress = 0;
  let width = 10 * aspect;
  let disposed = false;
  const resources = [];
  const material = (uniforms, fragmentShader, extra = {}) => {
    const value = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: vertex,
      fragmentShader: `varying vec2 vUv; varying vec3 vPosition;\n${fragmentShader}`,
      toneMapped: false,
      ...extra,
    });
    resources.push(value);
    return value;
  };
  const plane = (name, mat, z) => {
    const geometry = new THREE.PlaneGeometry(1, 1);
    resources.push(geometry);
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.name = name;
    mesh.position.z = z;
    mesh.scale.set(width * 1.6, 15, 1);
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  };
  const skyUniforms = {
    uTop: { value: color(palettes[palette].top) },
    uMiddle: { value: color(palettes[palette].middle) },
    uHorizon: { value: color(palettes[palette].horizon) },
    uGlow: { value: color(palettes[palette].glow) },
    uProgress: { value: 0 },
    uSun: { value: new THREE.Vector2(0.77, 0.49) },
    uAspect: { value: aspect },
    uRays: { value: 1 },
    uGlowGain: { value: 1 },
  };
  const sky = plane(
    "Gradient atmosphere",
    material(
      skyUniforms,
      `
    uniform vec3 uTop, uMiddle, uHorizon, uGlow;
    uniform float uProgress, uAspect, uRays, uGlowGain;
    uniform vec2 uSun;
    void main() {
      vec2 uv = vec2(vPosition.x * 1.6 + 0.5, vPosition.y * 1.5 + 0.5);
      float horizon = 0.34 - uProgress * 0.025;
      float height = uv.y + (1.0 - smoothstep(0.30, 0.85, uv.x)) * 0.19;
      vec3 c = mix(uHorizon, uMiddle, smoothstep(horizon, 0.72, height));
      c = mix(c, uTop, smoothstep(0.60, 1.05, height));
      vec2 delta = (uv - uSun) * vec2(uAspect * 0.6, 1.6);
      float glow = exp(-dot(delta, delta) * 9.0) * .85 * uGlowGain;
      float angle = atan(delta.y, delta.x);
      float rays = pow(.5+.5*sin(angle*19.+sin(angle*7.)*1.8),14.);
      rays += .4*pow(.5+.5*sin(angle*37.),22.);
      c += uGlow * rays * exp(-length(delta)*3.5) * uRays * .10;
      c = mix(c, uGlow, glow);
      // This is the sky's own light falloff, not an overlay behind the title.
      float quiet = (1.0 - smoothstep(0.38, 0.69, uv.x)) * smoothstep(0.42, 0.66, uv.y);
      c *= 1.0 - quiet * 0.05;
      c *= 1.0 - uProgress * 0.075;
      gl_FragColor = vec4(c, 1.0);
    }
  `,
    ),
    -2,
  );

  const sunUniforms = {
    uColor: { value: color(palettes[palette].sun) },
    uOpacity: { value: 1 },
  };
  const sun = plane(
    "Low sun",
    material(
      sunUniforms,
      `
    uniform vec3 uColor;uniform float uOpacity;
    void main() {
      float d = length(vUv - 0.5);
      float edge = fwidth(d);
      float alpha = 1.0 - smoothstep(0.46 - edge, 0.46 + edge, d);
      gl_FragColor = vec4(uColor * (0.94 + vUv.y * 0.06), alpha*uOpacity);
    }
  `,
      { transparent: true, depthWrite: false },
    ),
    -1,
  );
  sun.scale.setScalar(0.86);
  const moonMaterial = sun.material.clone();
  resources.push(moonMaterial);
  moonMaterial.uniforms.uColor.value.copy(color("#cbd9eb"));
  const moon = plane("Rising moon", moonMaterial, -1.05);
  moon.scale.setScalar(.95);
  // A quiet luminous disc; no literal crater illustration or foreground beams.
  moonMaterial.fragmentShader = `varying vec2 vUv;uniform vec3 uColor;uniform float uOpacity;
    void main(){float d=length(vUv-.5);float a=1.-smoothstep(.45,.46,d);
    gl_FragColor=vec4(uColor*(.94+.06*(1.-smoothstep(0.,.46,d))),a*uOpacity);}`;

  const eclipseMoonMaterial = sun.material.clone();
  resources.push(eclipseMoonMaterial);
  eclipseMoonMaterial.uniforms.uColor.value.copy(color('#160a20'));
  eclipseMoonMaterial.uniforms.uSolarOffset = { value: new THREE.Vector2() };
  eclipseMoonMaterial.uniforms.uSolarRadius = { value: .86*.46/.905 };
  // Only the lunar shadow's intersection with the solar disc is painted.
  // The approaching/receding body itself never appears against open sky.
  eclipseMoonMaterial.fragmentShader = `varying vec2 vUv;
    uniform vec3 uColor;
    uniform vec2 uSolarOffset;
    uniform float uOpacity, uSolarRadius;
    void main() {
      vec2 p = vUv - .5;
      float lunarDistance = length(p);
      float solarDistance = length(p-uSolarOffset);
      float lunarEdge = fwidth(lunarDistance);
      float solarEdge = fwidth(solarDistance);
      float lunarMask = 1.-smoothstep(.46-lunarEdge,.46+lunarEdge,lunarDistance);
      float solarMask = 1.-smoothstep(uSolarRadius-solarEdge,uSolarRadius+solarEdge,solarDistance);
      gl_FragColor = vec4(uColor, lunarMask*solarMask*uOpacity);
    }`;
  const eclipseMoon = plane('Eclipse lunar occluder', eclipseMoonMaterial, -.90);
  eclipseMoon.scale.setScalar(.905);
  const coronaUniforms = { uOpacity: { value: 0 },
    uLunarOffset: { value: new THREE.Vector2() },
    uLunarRadius: { value: .905*.46/1.24 },
  };
  const corona = plane('Eclipse ruby corona', material(coronaUniforms, `
    uniform float uOpacity, uLunarRadius;
    uniform vec2 uLunarOffset;
    void main() {
      float d = length(vUv - .5);
      // Keep the bright ridge outside the lunar radius (.336 in these UVs),
      // so the occluder cannot swallow the most luminous half of the rim.
      float edge = exp(-pow((d - .349) / .012, 2.));
      float halo = exp(-pow((d - .355) / .078, 2.));
      float a = min(1., edge * .96 + halo * .23) * uOpacity;
      a *= 1. - smoothstep(.44, .5, d);
      // Apply the same physical lunar silhouette to the luminous rim and halo.
      // At totality only the corona outside the lunar disc can remain visible.
      float lunarDistance = length(vUv-.5-uLunarOffset);
      float lunarEdge = fwidth(lunarDistance);
      a *= smoothstep(uLunarRadius-lunarEdge,uLunarRadius+lunarEdge,lunarDistance);
      gl_FragColor = vec4(mix(vec3(.94,.055,.15),vec3(1.,.42,.47),edge), a);
    }
  `, { transparent: true, depthWrite: false }), -1.02);
  corona.scale.setScalar(1.24);

  const ridges = contours.map((points, i) => {
    const geometry = ridgeGeometry(points);
    resources.push(geometry);
    const uniforms = {
      uColor: { value: color(palettes[palette].ridges[i]) },
      uHaze: { value: color(palettes[palette].horizon) },
      uDepth: { value: i / 5 },
      uProgress: { value: 0 },
    };
    const mesh = new THREE.Mesh(
      geometry,
      material(
        uniforms,
        `
      uniform vec3 uColor, uHaze;
      uniform float uDepth, uProgress;
      void main() {
        float y = vPosition.y + 0.5;
        float haze = smoothstep(0.0, 0.55, y) * (1.0 - uDepth) * 0.14;
        vec3 c = mix(uColor, uHaze, haze);
        c *= mix(0.68, 1.0, smoothstep(-0.1, 0.48, y));
        c *= 1.0 - uProgress * 0.055;
        gl_FragColor = vec4(c, 1.0);
      }
    `,
      ),
    );
    mesh.name = `Ridge ${i + 1}`;
    mesh.position.z = i;
    mesh.scale.set(width, 10, 1);
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  });
  const ridgePoint = new THREE.Vector2();
  function terrainHeight(x) {
    let highest = -Infinity;
    for (let i = 0; i < ridges.length; i++) {
      const ridge = ridges[i];
      const t = THREE.MathUtils.clamp(((x-ridge.position.x)/width+.8)/1.6, 0, 1);
      const index = Math.min(contours[i].length-2, Math.floor(t*(contours[i].length-1)));
      const linear = THREE.MathUtils.lerp(contours[i][index], contours[i][index+1], t*(contours[i].length-1)-index)-.5;
      contourCurves[i].getPoint(t, ridgePoint);
      highest = Math.max(highest, THREE.MathUtils.lerp(linear, ridgePoint.y, .48)*10+ridge.position.y);
    }
    return highest;
  }

  const grainUniforms = {
    uAmount: { value: THREE.MathUtils.clamp(grain, 0, 1) },
  };
  const grainLayer = plane(
    "Host-controlled grain",
    material(
      grainUniforms,
      `
    uniform float uAmount;
    void main() {
      vec2 p = gl_FragCoord.xy;
      float noise = fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
      gl_FragColor = vec4(vec3(step(0.5, noise)), abs(noise - 0.5) * 0.12 * uAmount);
    }
  `,
      { transparent: true, depthTest: false, depthWrite: false },
    ),
    8,
  );
  grainLayer.renderOrder = 100;

  function update(t) {
    if (disposed) return;
    progress = THREE.MathUtils.clamp(Number.isFinite(t) ? t : 0, 0, 1);
    // Phase delays give separate lag without stateful lerp, inertia, or clocks.
    const motion = reducedMotion ? 0 : progress;
    ridges.forEach((ridge, i) => {
      const delayed = THREE.MathUtils.smoothstep(motion, i * 0.032, 1);
      ridge.position.x =
        (delayed - 0.35) * (0.008 + i * 0.008) * width * (i % 2 ? -1 : 1);
      ridge.position.y = -delayed * (0.06 + i * 0.055);
      ridge.material.uniforms.uProgress.value = progress;
    });
    // Independent discs avoid a sun-to-moon teleport at the sunset boundary.
    // Right-hand sunrise sweeps across a broad semicircle to the left-hand sunset.
    // Continue through the horizon: at day1.05 the entire disc is below the
    // mountain contours. No mid-air solar dissolve is used for sunset.
    const arc = THREE.MathUtils.clamp(day / .94, 0, 1.18) * Math.PI;
    const sx = .5 + Math.cos(arc) * .34;
    const sy = .49 + Math.sin(arc) * .37;
    sun.position.set((sx-.5)*width,(sy-.5)*10,-1);
    const haze = (1-THREE.MathUtils.smoothstep(sx,.30,.52))*THREE.MathUtils.smoothstep(sy,.48,.60);
    terrainAtSun = terrainHeight(sun.position.x);
    const radius = .86*.46;
    solarOccluded = true;
    for (let i = 0; i < 9; i++) {
      const dx = (i/8*2-1)*radius;
      if (sun.position.y+Math.sqrt(Math.max(0,radius*radius-dx*dx)) > terrainHeight(sun.position.x+dx)) {
        solarOccluded = false;
        break;
      }
    }
    sunUniforms.uOpacity.value = (solarOccluded ? 1-night : 1)*(1-cloud*.48)*(1-haze*.15);
    moonMaterial.uniforms.uOpacity.value = night;
    moon.position.set(.31*width,2.35,-1.05);
    eclipseMoon.position.set(sun.position.x+(eclipseTransit-.5)*1.9, sun.position.y, -.90);
    eclipseMoonMaterial.uniforms.uSolarOffset.value.set((sun.position.x-eclipseMoon.position.x)/.905, 0);
    eclipseMoonMaterial.uniforms.uOpacity.value = THREE.MathUtils.smoothstep(eclipse, 0, .08);
    eclipseMoon.visible = corona.visible = eclipse > 0;
    corona.position.set(sun.position.x, sun.position.y, -1.02);
    coronaUniforms.uLunarOffset.value.set((eclipseMoon.position.x-sun.position.x)/1.24,
      (eclipseMoon.position.y-sun.position.y)/1.24);
    coronaUniforms.uOpacity.value = THREE.MathUtils.smoothstep(eclipse, .48, 1);
    const warmth = (1-THREE.MathUtils.smoothstep(Math.sin(arc),.12,.65))*(1-night)*(1-cloud);
    skyUniforms.uRays.value = warmth*(1-eclipse);
    skyUniforms.uGlowGain.value = (1-.82*THREE.MathUtils.smoothstep(day,.045,.20)*(1-THREE.MathUtils.smoothstep(day,.78,.94)))*(1-.78*eclipse)*(1-.85*night);
    skyUniforms.uSun.value.set(sx,sy);
    skyUniforms.uProgress.value = day;
  }

  function setPalette(name) {
    if (!palettes[name])
      throw new RangeError(`Unknown landscape palette: ${name}`);
    currentPalette = name;
    eclipse = name === 'eclipse' ? 1 : 0;
    eclipseTransit = eclipse ? .5 : 0;
    dawnRatio = name === "dawn" ? 1 : 0;
    const p = palettes[name];
    for (const [uniform, key] of [
      ["uTop", "top"],
      ["uMiddle", "middle"],
      ["uHorizon", "horizon"],
      ["uGlow", "glow"],
    ])
      skyUniforms[uniform].value.copy(color(p[key]));
    sunUniforms.uColor.value.copy(color(p.sun));
    ridges.forEach((ridge, i) => {
      ridge.material.uniforms.uColor.value.copy(color(p.ridges[i]));
      ridge.material.uniforms.uHaze.value.copy(color(p.horizon));
    });
    update(progress);
  }

  // Explicit chapter palettes, blended continuously with the scroll position.
  const atmospherePalettes = [
    "dawn", "morning", "cloud", "rain", "storm", "snow", "winter", "clear", "autumn", "sunset", "dusk", "night", "eclipse",
  ].map((name) => {
    const p = palettes[name];
    return {
      ...Object.fromEntries(
        ["top", "middle", "horizon", "glow", "sun"].map((k) => [
          k,
          color(p[k]),
        ]),
      ),
      ridges: p.ridges.map(color),
    };
  });
  function setAtmosphere(value, solarDay = value / 11, moonlight = 0, cloudiness = 0, eclipseAmount = 0, transit) {
    const t = THREE.MathUtils.clamp(Number.isFinite(value) ? value : 0, 0, 12),
      i = Math.min(11, Math.floor(t)),
      u = i === 0 ? THREE.MathUtils.smootherstep(t, 0, 1) : t - i;
    const a = atmospherePalettes[i],
      b = atmospherePalettes[i + 1];
    day = Number.isFinite(solarDay) ? solarDay : 0;
    night = THREE.MathUtils.clamp(moonlight,0,1); cloud = THREE.MathUtils.clamp(cloudiness,0,1);
    eclipse = THREE.MathUtils.clamp(eclipseAmount,0,1);
    eclipseTransit = Number.isFinite(transit) ? THREE.MathUtils.clamp(transit,0,1)
      : .5*THREE.MathUtils.smootherstep(eclipse,0,1);
    const eclipsePalette = atmospherePalettes[12];
    for (const [uniform, key] of [
      ["uTop", "top"],
      ["uMiddle", "middle"],
      ["uHorizon", "horizon"],
      ["uGlow", "glow"],
    ])
      skyUniforms[uniform].value.copy(a[key]).lerp(b[key], u).lerp(eclipsePalette[key], eclipse);
    sunUniforms.uColor.value.copy(a.sun).lerp(b.sun, u).lerp(eclipsePalette.sun, eclipse);
    ridges.forEach((ridge, n) => {
      ridge.material.uniforms.uColor.value
        .copy(a.ridges[n])
        .lerp(b.ridges[n], u).lerp(eclipsePalette.ridges[n], eclipse);
      ridge.material.uniforms.uHaze.value.copy(a.horizon).lerp(b.horizon, u).lerp(eclipsePalette.horizon, eclipse);
    });
  }

  function setAspect(nextAspect) {
    if (!Number.isFinite(nextAspect) || nextAspect <= 0)
      throw new RangeError("Aspect must be positive.");
    width = 10 * nextAspect;
    skyUniforms.uAspect.value = nextAspect;
    for (const mesh of [sky, grainLayer]) mesh.scale.x = width * 1.6;
    for (const ridge of ridges) ridge.scale.x = width;
    update(progress);
  }

  update(0);
  return {
    group,
    update,
    setPalette,
    setAtmosphere,
    setAspect,
    get celestial() { return {sun:sun.position.toArray(),moon:moon.position.toArray(),sunOpacity:sunUniforms.uOpacity.value,moonOpacity:moonMaterial.uniforms.uOpacity.value,
      day, eclipse, eclipseTransit, shadowClipped: true,
      eclipseMoon:eclipseMoon.position.toArray(), eclipseMoonOpacity:eclipseMoonMaterial.uniforms.uOpacity.value,
      coronaOpacity:coronaUniforms.uOpacity.value, coronaMoonMasked: true,
      coronaLunarOffset:coronaUniforms.uLunarOffset.value.toArray(), solarOccluded, terrainAtSun}; },
    headlineRegion,
    cameraDefaults,
    grain: grainUniforms.uAmount,
    setGrain(value) {
      grainUniforms.uAmount.value = THREE.MathUtils.clamp(value, 0, 1);
    },
    setReducedMotion(value) {
      reducedMotion = Boolean(value);
      update(progress);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const resource of resources) resource.dispose();
      group.clear();
      group.removeFromParent();
    },
  };
}
