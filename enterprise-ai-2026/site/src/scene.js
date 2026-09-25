import { createAssurance } from "./objects/assurance/model.js";
import * as THREE from "three";
import { createSealedBox } from "./objects/sealed-box/model.js";
import { createLaptop } from "./objects/laptop/model.js";
import { createEngine } from "./objects/engine/model.js";
import { createSwarm } from "./objects/swarm/model.js";
import { createMemory } from "./objects/memory/model.js";
import { createGalaxy } from "./objects/landscape/galaxy.js";
import { createIdentity } from "./objects/identity/model.js";
import { kinds } from "./journey.js";
import { createWildlife } from "./objects/landscape/wildlife.js";
import { createWeather } from "./objects/landscape/weather.js";
import { createSystem } from "./objects/system.js";
import {
  createLandscape,
  createLandscapeCamera,
} from "./objects/landscape/landscape.js";

// A persistent landscape and one full-stage hardware world share one renderer.
export function createStage(host, onFailure, onRestored) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.autoClear = false;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.05, 120);
  const landscapeScene = new THREE.Scene(),
    landscapeCamera = createLandscapeCamera(16 / 9);
  const landscape = createLandscape({ aspect: 16 / 9, grain: 0.45 });
  landscapeScene.add(landscape.group);
  landscape.group.position.y = -0.85;
  const system = createSystem();
  scene.add(system.group);
  const models = new Map();
  const galaxy = createGalaxy();
  landscapeScene.add(galaxy.group);
  const weather = createWeather();
  landscapeScene.add(weather.group);
  let environment,
    lost = false,
    width = 1920,
    height = 1080,
    manual = null,
    lastObjectProgress = 0,
    lastLaptopT = 0,
    lastState = null;
  const pointer = new THREE.Vector2(),
    lightPointer = new THREE.Vector2();
  function bakeEnvironment() {
    const studio = new THREE.Scene();
    studio.background = new THREE.Color("#101514");
    for (const [w, h, p, x, y, z] of [
      [14, 8, 5, -5, 12, 4],
      [3, 11, 4, 12, 7, 1],
      [16, 2, 8, -2, 6, -9],
      [8, 3, 2.4, 0, 5, 12],
    ]) {
      const o = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(p, p, p) }),
      );
      o.position.set(x, y, z);
      o.lookAt(0, 0, 0);
      studio.add(o);
    }
    const pmrem = new THREE.PMREMGenerator(renderer),
      next = pmrem.fromScene(studio, 0.025);
    scene.environment = next.texture;
    scene.environmentIntensity = 1.0;
    environment?.dispose();
    environment = next;
    pmrem.dispose();
    studio.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose();
    });
  }
  bakeEnvironment();
  const lights = [];
  for (const [color, power, pos] of [
    [0xf5f2e9, 2.5, [-8, 12, 7]],
    [0xc5d4d8, 2, [9, 5, -8]],
    [0xe2eee7, 0.7, [7, 3, 11]],
  ]) {
    const light = new THREE.DirectionalLight(color, power);
    light.position.set(...pos);
    scene.add(light);
    lights.push(light);
  }
  scene.add(new THREE.HemisphereLight(0xd2e0d6, 0x0d1310, 0.35));
  const wildlife = createWildlife();
  landscapeScene.add(wildlife.group);
  function model(kind) {
    if (!models.has(kind)) {
      const m = {
        laptop: createLaptop,
        sealed: createSealedBox,
        engine: createEngine,
        swarm: createSwarm,
        memory: createMemory,
        assurance: createAssurance,
        identity: createIdentity,
      }[kind]();
      const wrapper = new THREE.Group();
      wrapper.add(m.group);
      const units = {
        laptop: 0.52,
        sealed: 0.028,
        engine: 0.022,
        swarm: 1,
        memory: 1,
        assurance: 1,
        identity: 1,
      }[kind];
      m.group.scale.setScalar(units);
      if (kind === "engine") m.group.position.set(-0.55, -1, 0);
      if (kind === "sealed") m.group.position.y = -0.65;
      wrapper.visible = false;
      scene.add(wrapper);
      models.set(kind, Object.assign(m, { wrapper }));
    }
    return models.get(kind);
  }
  function resize(w, h) {
    width = Math.max(1, Math.round(w));
    height = Math.max(1, Math.round(h));
    renderer.setSize(width, height, false);
  }
  // Warm every material and geometry, including normally hidden repair/exploded states.
  let warming=true,warmedFrames=0;
  for(const kind of kinds) model(kind);
  async function warmup(){
    const visibility=[];
    try{
      camera.position.set(0,4,17);camera.lookAt(0,0,0);
      for(const root of [scene,landscapeScene])root.traverse(o=>{visibility.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false;});
      await renderer.compileAsync(landscapeScene,landscapeCamera);
      await renderer.compileAsync(scene,camera);
      // Render to the actual output: offscreen targets use different color-space
      // shaders and would leave transparent front/back variants cold on first visit.
      renderer.setSize(256,144,false);
      for(let i=0;i<3;i++){
        for(const [kind,m] of models){
          if(kind === "engine") m.update(i/2,0,0,{retainEngine:true,spread:1});
          else m.update(i/2,0,{fault:1,repair:i/2,cartridgesOnly:i/2,assembly:i/2});
        }
        system.update({strength:i===1?.5:1,progress:i/2,scale:1,x:0,y:0,z:0,turn:0},0);
        weather.update({cloud:1,rain:1,snow:1,storm:1,night:1,aurora:1,autumn:1},3.4);
        for(const root of [scene,landscapeScene])root.traverse(o=>{o.visible=true;o.frustumCulled=false;});
        const localLights=[];scene.traverse(o=>{if(o.isPointLight)localLights.push(o);});
        // The enclosure contains local lights. Warm each light count as well as
        // each assembly state, so its arrival/departure cannot trigger compilation.
        for(let count=0;count<=localLights.length;count++){
          localLights.forEach((light,j)=>light.visible=j<count);
          renderer.clear();renderer.render(landscapeScene,landscapeCamera);renderer.clearDepth();renderer.render(scene,camera);warmedFrames++;
        }
        await new Promise(resolve=>setTimeout(resolve,0));
      }
      renderer.getContext().finish();
    }finally{
      renderer.setSize(width,height,false);
      for(const [o,visible,culled] of visibility){o.visible=visible;o.frustumCulled=culled;}
      for(const m of models.values())m.wrapper.visible=false;
      warming=false;
    }
  }
  const ready=warmup();
  const aim = new THREE.Vector3();
  function draw(state, time = 0, reduced = false, dt = 1 / 60, frozen = false) {
    if (lost || warming) return;
    lastState = state;
    const clock = reduced ? 0 : time;
    if (reduced || frozen) {
      pointer.set(0, 0);
      lightPointer.set(0, 0);
    } else lightPointer.lerp(pointer, 1 - Math.exp(-dt * 1.2));
    landscape.setAtmosphere(state.atmosphere, state.day, state.night, state.cloud, state.eclipse, state.eclipseTransit);
    weather.update(state, clock);
    landscape.update(state.travel + Math.sin(clock * 0.023) * 0.006);
    landscape.group.position.x = Math.sin(state.travel * Math.PI * 2) * 0.25;
    landscapeCamera.zoom =
      1 + state.travel * 0.035 + Math.sin(clock * 0.019) * 0.004;
    landscapeCamera.updateProjectionMatrix();
    wildlife.update(state, clock);
    galaxy.update(state,clock,reduced || frozen);
    camera.position.set(
      state.cameraX + pointer.x * 0.055,
      state.cameraY + pointer.y * 0.035,
      state.cameraZ,
    );
    aim.set(0, 0, 0);
    camera.lookAt(aim);
    lights[0].position.x =
      -8 + Math.sin(clock * 0.16) * 0.6 + lightPointer.x * 1.2;
    lights[1].position.z = -8 + Math.cos(clock * 0.13) * 0.7;
    scene.environmentRotation.y =
      Math.sin(clock * 0.09) * 0.025 + lightPointer.x * 0.035;
    lights[2].intensity = state.objects.engine.opacity > 0.1 ? 1.15 : 0.7;
    system.update(state.system, clock);
    for (const kind of kinds) {
      const p = state.objects[kind];
      // Preload the next assembly before its first visible frame.
      if (p.opacity <= 0.0001 || p.scale <= 0.0001) {
        if (models.has(kind)) models.get(kind).wrapper.visible = false;
        continue;
      }
      const m = model(kind);
      m.wrapper.visible = true;
      const hover = kind === "laptop" ? 0.12 : 0.1;
      m.wrapper.position.set(
        p.x,
        p.y + Math.sin(clock * 0.48 + (kind === "engine" ? 2 : 0)) * 0.075,
        p.z,
      );
      m.wrapper.rotation.set(
        p.tilt + Math.sin(clock * 0.17) * 0.004,
        p.turn + Math.sin(clock * 0.34) * p.spin,
        p.roll + Math.sin(clock * 0.11) * 0.003,
      );
      m.wrapper.scale.set(p.scale,p.scale*p.stretchY,p.scale*p.stretchZ);
      const progress = manual?.kind === kind ? manual.t : p.progress;
      lastObjectProgress = progress;
      if (kind === "laptop") lastLaptopT = progress;
      if (kind === "engine")
        m.update(progress, reduced ? null : (clock * 0.018) % 0.5, clock * 0.6, {retainEngine:true,spread:p.spread,openFront:p.openFront,componentRow:p.componentRow});
      else m.update(progress, clock, {fault:p.fault,repair:p.repair,cartridgesOnly:p.cartridgesOnly,assembly:p.assembly,buildSequence:p.buildSequence});
    }
    renderer.setViewport(0, 0, width, height);
    renderer.setScissorTest(false);
    renderer.setClearColor(0x0d1011, 1);
    renderer.clear();
    renderer.render(landscapeScene, landscapeCamera);
    renderer.clearDepth();
    renderer.render(scene, camera);
  }
  renderer.domElement.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    lost = true;
    onFailure("context");
  });
  renderer.domElement.addEventListener("webglcontextrestored", () => {
    try {
      bakeEnvironment();
      lost = false;
      onRestored();
    } catch (e) {
      onFailure("restore", e);
    }
  });
  return {
    renderer,
    ready,
    resize,
    draw,
    setPointer(x, y) {
      pointer.set(x, y);
    },
    clearManual() {
      manual = null;
    },
    getObjectProgress() {
      return lastObjectProgress;
    },
    setObjectProgress(t, kind = "sealed") {
      manual = { kind, t };
    },
    getState() {
      const gl = renderer.getContext(),
        ext = gl.getExtension("WEBGL_debug_renderer_info");
      return {
        lost,
        warmed:!warming,warmedFrames,galaxy:galaxy.state,
        environment: !!scene.environment,
        models: [...models.keys()],
        renderer: ext
          ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
          : gl.getParameter(gl.RENDERER),
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries,
        programs: renderer.info.programs.length,
        textures: renderer.info.memory.textures,
        laptop: models.get("laptop")?.state,
        instrument: system.state,
        objects: Object.fromEntries(
          [...models].map(([kind, m]) => [kind, m.state || m.group.userData.state || null]),
        ),
        weather: Object.fromEntries(['day','rain','snow','cloud','storm','vortex','night','autumn','spring','aurora','wind','frost','eclipse'].map(k=>[k,lastState?.[k]])),
        landscapeMotion: {...wildlife.state, clouds:weather.state, celestial:landscape.celestial},
        laptopT: lastLaptopT,
        objectProgress: lastObjectProgress,
        journey: lastState,
        parts: Object.fromEntries(
          [...models].map(([k, m]) => [
            k,
            Object.fromEntries(
              [
                "Laptop display",
                "Laptop motherboard",
                "Laptop deck",
                "Left cooling fan",
                "Enclosure",
                "Sealed core",
                "Crankshaft",
                "Front crankcase service cover",
                "Centrifugal governor + throttle feedback",
              ].map((name) => {
                const part = m.group.getObjectByName(name);
                return [
                  name,
                  part
                    ? {
                        position: part.position.toArray(),
                        rotation: part.rotation.toArray().slice(0, 3),
                      }
                    : null,
                ];
              }),
            ),
          ]),
        ),
        poses: Object.fromEntries(
          [...models].map(([k, m]) => [
            k,
            {
              visible: m.wrapper.visible,
              position: m.wrapper.position.toArray(),
              rotation: m.wrapper.rotation.toArray().slice(0, 3),
              scale: m.wrapper.scale.x,
            },
          ]),
        ),
      };
    },
    dispose() {
      models.forEach((m) => {
        m.dispose();
      });
      system.dispose();
      weather.dispose();
      galaxy.dispose();
      landscape.dispose();
      environment?.dispose();
      wildlife.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
