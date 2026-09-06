# Three.js keynote: engineering consultation

## Index

1. [Recommendation and dependency set](#1-recommendation-and-dependency-set)
2. [Procedural geometry versus authored assemblies](#2-procedural-geometry-versus-authored-assemblies)
3. [An ordinary Blender-to-browser asset pipeline](#3-an-ordinary-blender-to-browser-asset-pipeline)
4. [Making objects look manufactured and expensive](#4-making-objects-look-manufactured-and-expensive)
5. [Building a legible exploded assembly](#5-building-a-legible-exploded-assembly)
6. [Scroll pacing: independent curves, timing, and lag](#6-scroll-pacing-independent-curves-timing-and-lag)
7. [Free model sources and their actual limitations](#7-free-model-sources-and-their-actual-limitations)
8. [The five mistakes that most reliably make this look cheap](#8-the-five-mistakes-that-most-reliably-make-this-look-cheap)

This report follows the amendments: a Vite project served from the presenter's laptop, npm available, local assets allowed, all 44 scenes in real 3D, no single-file requirement or 16 MB limit. It is based on existing knowledge; no websites, packages, repository files, or measurements were consulted. Sizes below are planning estimates, except the supplied Three.js r185 figure. The description of Oryzo is taken from the brief, not independently verified.

## 1. Recommendation and dependency set

Use **Vite, Three.js, and GSAP with ScrollTrigger**, plus Three's own addons. Use one renderer and canvas for the presentation. Build a reusable studio lighting setup and a small number of visual families, then give all 44 chapters real 3D compositions within those families. Forty-four chapters do not require 44 renderers or 44 unrelated rendering systems.

The supplied r185 minified size of approximately **751 KB across two build files** makes library size unimportant here. Tree shaking removes unused geometries, loaders, and materials, but a functioning renderer retains substantial shared shader and rendering infrastructure. Do not spend time constructing a special minimal Three.js distribution. Ordinary named imports through Vite are sufficient; meaningful reductions depend on the actual import graph and cannot honestly be promised as a fixed percentage.

Suggested packages:

| Package | Purpose |
| --- | --- |
| `three` | Rendering, scene graph, materials, geometry, math |
| `gsap` | Timelines and ScrollTrigger; justified by 44 chapters and substantial choreography |
| `vite` as a development dependency | Local development and production bundling |
| `@gltf-transform/cli` as an optional development dependency | Inspect and optimize exported assets |

Use addons from the same installed `three` version:

```js
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
```

Add `MeshoptDecoder`, `DRACOLoader`, `KTX2Loader`, `GTAOPass`, or `UnrealBloomPass` only when a specific asset or shot needs them. Three already supplies `RoundedBoxGeometry`, `ExtrudeGeometry`, `LatheGeometry`, and `RectAreaLightUniformsLib`; they do not require separate npm packages. A runtime CSG package such as `three-bvh-csg` is optional. Prefer baking complicated Boolean results offline.

GSAP and ScrollTrigger together are broadly an **order-of-100-KB minified dependency**, varying with release and imports. That is a sensible trade for timeline editing here. GSAP does not automatically provide tasteful pacing, different motion rates, or good scene composition.

For presentation reliability, serve fonts, decoders, models, and textures locally as well. Test the actual production build on the presentation laptop, at the projector's effective resolution. Keep only the current scene and necessary neighbors active; prefetch ahead and release distant heavy resources according to a deliberate cache policy. Reuse materials, environments, and geometries across scenes.

## 2. Procedural geometry versus authored assemblies

**Use a hybrid.** Procedural construction is excellent for designed mechanisms made from turned, extruded, and repeated parts. Author the hero assembly in Blender when its shape or engineering specificity is important. Procedural backgrounds, annotation geometry, particles, arrays, and repeated hardware can surround it.

The reported absence of `GLTFLoader` in Oryzo supports a procedural interpretation, but does not prove it: custom vertex data, another loader, or separately loaded code are other possibilities. A count of `ShaderMaterial` references is not a count of bespoke artistic effects. Copy the visual discipline, not an inferred implementation requirement.

### What primitives can convincingly deliver

A premium **conceptual precision instrument** is quite achievable:

- Turned shafts, lens barrels, bushings, concentric rings, and stepped knobs with `LatheGeometry`.
- Plates, flanges, spacers, slots, and through-holes with `Shape`, `Path` holes, and `ExtrudeGeometry` with bevels.
- Housings with `RoundedBoxGeometry`, plus separately modeled lips, seams, lids, and fasteners.
- Repeated screws, pins, fins, and bearing balls with `InstancedMesh`.
- Straight cable runs and restrained bends with `TubeGeometry` over curves.
- Simple gear silhouettes extruded from a generated outline, provided they need not demonstrate correct meshing.
- Surface grain, engraved markings, and subtle roughness variation from generated textures or shader functions.

Three.js does **not** Boolean meshes merely by placing overlapping primitives together. Overlap works for hidden intersections; visible holes and cut faces need real topology. `ExtrudeGeometry` holes solve many plate-like cases much more simply than general CSG.

Model tiny bolts as heads, shoulders, and dark recesses when that survives the closest shot. Model actual threads only when a threaded surface occupies enough pixels to matter. Use a shared bolt model instanced across static placements; update instance matrices when those bolts participate in the explosion.

### Where the approach stops being economical or convincing

Authored geometry becomes the sensible choice for cast housings with blended fillets, irregular internal cavities, injection-molded ribs and bosses, routed cable harnesses, complex impellers, interlocking mechanisms, and faithful replicas. CAD conversion can be appropriate for engineering fidelity, followed by tessellation cleanup.

There is no theorem that these cannot be procedural. The boundary is **authoring cost and control**. Once procedural code becomes a miniature CAD program with dozens of repair exceptions, Blender or CAD is the simpler tool.

Exploding an assembly makes this boundary arrive sooner: a shell that looked convincing when closed now needs wall thickness, a finished inside, plausible mounting features, and understandable connections. You cannot reveal convincing internals that do not exist. Shaders cannot repair a wrong silhouette, create deep openings at arbitrary angles, or make overlapping parts mechanically fit.

For the keynote, choose one thoroughly designed 15–30-part hero machine. Reuse it across assembled, cutaway, exploded, subsystem, and detail shots. That provides more coherence and quality than inventing 44 equally complex machines.

## 3. An ordinary Blender-to-browser asset pipeline

### Export contract

1. Work at consistent scale, preferably meters. Establish a single assembly coordinate frame and a known forward/up convention.
2. Give separable components stable names such as `housing_top`, `rotor`, and `bearing_front`. Keep relevant object nodes separate. Use empty parent objects to define animation pivots where needed.
3. Model bevels, thickness, visible interiors, and joints. Validate the intended exploded arrangement in Blender before export. Apply geometry-producing modifiers intentionally; do not blindly apply transforms that destroy useful pivots or animation.
4. Use glTF-compatible Principled BSDF materials. Arbitrary Blender shader node networks do not transfer. Bake required detail or recreate the material in Three.js.
5. Export `.glb` for straightforward packaging. A GLB can contain the geometry, materials, and image textures in one file. Preserve meaningful nodes and part names.
6. Inspect triangle counts, material counts, UVs, normals, and the hierarchy. Optimize a copy with glTF Transform. Disable or constrain operations that join separable parts, flatten useful hierarchy, or remove identifiers.
7. Load with `GLTFLoader.loadAsync('/models/assembly.glb')`, collect the expected named nodes, and validate that none are missing. Store animation metadata separately from the geometry or in exported `extras`, which glTF loaders expose through `userData`.

A GLB is a container, not automatically a compressed geometry format. Start with an ordinary GLB. Add compression if measured startup time or asset size warrants it.

### Geometry size expectations

Part count alone predicts little. Thirty simple plates can be smaller than one finely tessellated casting. For a useful estimate, assume indexed geometry with float32 position, normal, and UV attributes:

- Each unique vertex: **32 bytes** before container overhead.
- Each triangle with uint32 indices: **12 bytes**.
- A mesh with 150,000 unique vertices and 300,000 triangles: approximately **8.4 MB of raw buffers**.
- Tangents add another **16 bytes per vertex**; hard edges and UV seams increase the unique vertex count.

For a carefully optimized 15–30-part assembly, **roughly 1–8 MB of compressed geometry** is a reasonable provisional allowance for a moderately detailed hero object. A dense CAD conversion can readily exceed **10–30 MB**, and texture payloads can exceed the geometry. These are allowances, not compression guarantees. Set the triangle budget from the closest camera shot and the laptop's measured frame time.

Compression reduces transfer/storage size. Decoding generally restores larger vertex buffers; it does not make millions of triangles cheap to render.

### Meshopt versus Draco

**Meshopt** is a good first choice for this presentation: fast decoding, support for optimized buffer data beyond triangle positions, and uncomplicated Three.js integration.

```js
import { MeshoptDecoder } from
  'three/addons/libs/meshopt_decoder.module.js';

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
const gltf = await loader.loadAsync('/models/assembly.glb');
```

The decoder must still ship, but it can be bundled through Vite. Depending on the distributed variant, its minified payload is on the order of **tens of KB**, potentially including embedded WebAssembly. Verify the installed variant when packaging rather than assuming it has no WASM.

**Draco** can deliver strong geometry compression, sometimes smaller for a particular mesh, but adds a more substantial decoder and decode work. Set `GLTFLoader.setDRACOLoader()` and configure a `DRACOLoader` with a local decoder directory. The WASM binary alone is broadly **a few hundred KB**, plus a JavaScript wrapper; variants and releases differ. Deploy the matched decoder files supplied for the chosen Three.js version. Preload/decode before the presenter reaches the scene.

Neither compression method should be allowed to compromise separate part nodes, small clearances, or visible bevels. Inspect quantization artifacts in a close-up. Choose using the actual exported assembly, not a generic compression ranking.

If texture memory becomes significant, use KTX2/Basis textures through `KTX2Loader.detectSupport(renderer)`. This adds a local transcoder but can lower GPU texture memory. PNG/JPEG file size alone does not describe GPU memory: an uncompressed 2048² RGBA texture is **16 MiB**, or about **21.3 MiB with a full mip chain**.

### Raw vertex buffers and typed arrays

Raw `BufferGeometry` is reasonable for your own generated parts:

```js
const geometry = new THREE.BufferGeometry();
geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
geometry.setIndex(new THREE.BufferAttribute(indices, 1));
```

But a decimal JavaScript typed-array literal is usually bulky and imposes parsing work. A packed local binary file is leaner than that literal. It also requires you to define layout, hierarchy, materials, bounds, and versioning yourself. GLB already solves those problems. For authored assemblies, use GLB; there is no useful reason to base64 assets in this amended setup.

## 4. Making objects look manufactured and expensive

**The order of investment is geometry, normals, lighting, material response, composition, then postprocessing.** A complicated shader on a sharp-edged box rarely looks more expensive than a beveled object under good studio light.

“No image textures” can mean no downloaded photographs, while allowing canvas-generated textures and generated environment maps. Those are still textures internally. A literal ban on all textures would also exclude matcaps and PMREM. The useful constraint here is **no external photographic assets**.

### A. Model what catches light

Manufactured objects need controlled edge radii. For a product a few tens of centimeters across, bevels on the order of **0.2–2 mm** are a plausible starting range, depending on the manufacturing process and the part. Judge the projected highlight at the final viewing size. If a bevel is consistently subpixel, either move the camera closer or modestly exaggerate it.

Use sufficient bevel segments to avoid visible facets, sensible hard edges, and authored/weighted normals where appropriate. Preserve the exported normals. Calling `computeVertexNormals()` indiscriminately can destroy carefully designed shading; normals alone cannot round a silhouette.

Add meaningful seams, screw seats, gasket compression, slight clearances, and changing wall thickness. These details explain assembly. Random greebles and scratches merely create noise.

### B. Start with a correct PBR baseline

```js
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const aluminum = new THREE.MeshStandardMaterial({
  color: 0xb5b8bd,
  metalness: 1.0,
  roughness: 0.28,
});
const polymer = new THREE.MeshStandardMaterial({
  color: 0x202329,
  metalness: 0.0,
  roughness: 0.48,
});
```

These are art-direction starting points, not calibrated material measurements. Painted metal normally presents a **dielectric paint surface**, not a half-metallic mix. A clear finish over paint can justify `MeshPhysicalMaterial.clearcoat`; brushed metal can justify its anisotropy controls, with appropriate tangent/UV orientation. Do not give every part transmission, clearcoat, and maximum reflectivity.

Color textures use an appropriate color space, usually sRGB. Roughness, metalness, normal, and occlusion textures contain data and must not receive sRGB color decoding. Tone-map and convert the final output once; with `EffectComposer`, put `OutputPass` at the end of a compatible linear workflow.

### C. Build the reflection environment as a studio

A metal surface mostly shows its surroundings. Flat gray surroundings produce flat gray metal. It needs broad light cards, dark intervals, and a readable highlight pattern.

A practical starting point with no downloaded environment:

```js
const pmrem = new THREE.PMREMGenerator(renderer);
const room = new RoomEnvironment();
const envTarget = pmrem.fromScene(room, 0.04);
scene.environment = envTarget.texture;
scene.environmentIntensity = 1.0;
room.dispose();
pmrem.dispose();
// Retain envTarget while it is used; dispose it during final teardown.
```

`RoomEnvironment` is a convenient baseline, not a final lighting design. For the hero, create a separate environment scene containing a dark room and a few large bright cards: a broad key, a narrow strip to trace edges, and weaker fill. Capture it through `PMREMGenerator.fromScene()` into a floating-point environment. Use radiance above display white for bright cards when building an HDR scene. PMREM supplies the filtered reflections needed at different roughness levels.

The environment used for reflections need not match the visible background. A restrained dark or warm neutral background can coexist with strongly structured reflection cards. This is a particularly effective product-rendering cheat.

An emissive card appears in the captured environment, but does not by itself illuminate arbitrary nearby geometry through real-time global illumination. Use real lights where you need direct illumination and shadows. `RectAreaLight` works with the standard/physical materials and requires `RectAreaLightUniformsLib.init()` for the WebGL setup; it does **not** cast ordinary Three.js shadow maps. A spotlight or directional light can supply the main shadow.

Generate PMREM once per lighting setup and reuse it. Do not regenerate it on scroll. Avoid environment rotations that make reflections swim independently of the scene; if lighting changes are intentional, make them slow and motivated.

### D. Add procedural material detail sparingly

For brushed metal, generated **256² or 512²** roughness/normal textures are often sufficient for a keynote view. Stretch fine noise along the machining direction; use radial detail for a turned face. Generate mipmaps and choose a repeat scale tied to physical size. Fine unfiltered shader noise shimmers as the camera moves.

An initial roughness modulation of only **±0.02–0.05** can provide life without making a new part look corroded. Treat this as an artistic range. Keep the grain's orientation consistent with how the part was made. Use geometry or a normal field for a prominent groove; use roughness variation for subtler machining traces.

Object-space or UV-space detail stays attached to moving parts. World-space noise can slide across a component as it explodes. Custom `ShaderMaterial` does not automatically acquire all of Three's PBR behavior; use standard materials wherever possible and reserve shader extensions for a specific visible need. `onBeforeCompile` is useful, but shader-chunk edits are version-sensitive and deserve version pinning.

### E. Matcaps are useful, with a clear limit

A generated matcap is a small prepainted lighting response indexed by the surface normal in view space. A **128² RGBA** matcap is **64 KiB raw**; **256²** is **256 KiB**, before mipmaps. It can be generated at startup without any asset request:

```js
const canvas = document.createElement('canvas');
canvas.width = canvas.height = 128;
const ctx = canvas.getContext('2d');
ctx.fillStyle = '#181b22';
ctx.fillRect(0, 0, 128, 128);
const gradient = ctx.createRadialGradient(42, 30, 3, 64, 64, 84);
gradient.addColorStop(0, '#f1eee8');
gradient.addColorStop(0.25, '#999da6');
gradient.addColorStop(0.6, '#343943');
gradient.addColorStop(1, '#101218');
ctx.fillStyle = gradient;
ctx.fillRect(0, 0, 128, 128);
const matcap = new THREE.CanvasTexture(canvas);
matcap.colorSpace = THREE.SRGBColorSpace;
const material = new THREE.MeshMatcapMaterial({ matcap });
```

That sketch demonstrates the mechanism, not a finished chrome material. A better generator shades a virtual sphere per pixel and adds broad and narrow reflection bands. Matcaps suit small background mechanisms, schematic inserts, and art-directed transitional shots. They have no genuine response to your scene lights or mutual reflections; highlights are tied to the view. They are a poor primary choice for a hero whose changing physical lighting is central to the effect.

### F. Contact shadows and screen-space effects

Give the assembled object a clear relationship to a surface before it opens. Use one restrained real shadow, with tightly fitted shadow-camera bounds and tuned bias/normal bias. A **1024² or 2048²** shadow map is a reasonable starting point for one hero, subject to the actual display and hardware. Huge shadow-camera bounds waste resolution.

Three useful levels of grounding:

1. **A soft transparent ellipse** under the object. Almost free. Animate its width and opacity with height. Excellent for distant scenes or a floating product.
2. **A dedicated contact-shadow render**: render relevant geometry toward a plane and blur the result. It costs extra rendering and becomes less physically plausible when parts rise far away. Update only when the relevant geometry changes.
3. **Screen-space ambient occlusion**, such as `GTAOPass`, to reinforce small gaps and overlaps. Keep the radius near the scale of the joints and the strength subtle.

AO is not a replacement for a cast shadow or real cavities. Screen-space methods cannot see hidden/offscreen geometry and can halo silhouettes. A baked dark seam on a moving joint must fade as the joint opens; otherwise it becomes a visible dirt decal. Do not bake a permanently assembled shadow onto surfaces that will separate.

Use bloom only for intentionally emissive features or exceptional highlights. It is not a general “premium” filter. Avoid screen-space reflections as the foundation of polished metal: disappearing offscreen content and disocclusion artifacts are especially conspicuous during an explosion. A good static reflection environment is cheaper and usually more stable.

Depth of field can help a held detail shot, but continuous blur makes mechanisms and labels harder to read. Grain and chromatic aberration should be absent or barely visible. For this keynote, crisp geometry, clean antialiasing, and stable highlights matter more.

### G. Spend performance on the image that matters

At 3840×2160, one RGBA16F color target alone is approximately **63 MiB** before depth, MSAA, or additional buffers. Multiple full-resolution effects can consume hundreds of MiB. Pixel ratio 2 multiplies pixel work by four relative to ratio 1 at the same CSS dimensions.

Cap pixel ratio initially around **1–1.5** and tune on the actual laptop/projector. Aim for a stable **16.7 ms frame** if presenting at 60 Hz; leave headroom for scene transitions and asset decoding. Inspect `renderer.info.render.calls`, triangle counts, and memory counters, recognizing that these counters are not complete GPU timing or memory measurements.

Most scenes need good PBR and lighting, not the full hero postprocessing stack. Keep shaders/material variants shared and prepare incoming scenes before they become visible; `renderer.compileAsync(scene, camera)` can help shader warmup where supported. Warmup does not eliminate every first-use upload or allocation.

## 5. Building a legible exploded assembly

An explosion is an explanation of assembly. **Design its final diagram first**, then its intermediate motion. Parts should leave along plausible extraction axes and reveal meaningful dependencies.

### Metadata and transform discipline

For each part, store its assembled transform, its explosion offset, and a start/end window. Optionally store a removal rotation, label anchor, and a staged path for components that must first clear a recess.

```js
const parts = [
  {
    node: assembly.getObjectByName('housing_top'),
    offset: new THREE.Vector3(0, 0.16, 0),
    start: 0.08,
    end: 0.32,
  },
  {
    node: assembly.getObjectByName('rotor'),
    offset: new THREE.Vector3(0, 0, 0.22),
    start: 0.30,
    end: 0.62,
  },
];
for (const part of parts) {
  if (!part.node) throw new Error('Missing assembly part');
  part.restPosition = part.node.position.clone();
  part.restQuaternion = part.node.quaternion.clone();
}
const clamp01 = x => Math.max(0, Math.min(1, x));
const smootherstep = x => x * x * x * (x * (x * 6 - 15) + 10);

function applyExplosion(progress) {
  for (const part of parts) {
    const u = clamp01((progress - part.start) / (part.end - part.start));
    const t = smootherstep(u);
    part.node.position.copy(part.restPosition).addScaledVector(part.offset, t);
  }
}
```

Here offsets are explicitly **in each node's parent coordinate space**. A common assembly-space offset must be transformed into that space before use. Prefer explosion wrappers that are siblings under one assembly root when practical. If both a parent and child move, their transforms compose; account for that deliberately to avoid a child exploding twice as far as intended.

Never repeatedly add motion to the current transform. Compute from the rest pose every frame so reverse scrolling is deterministic. Use quaternion `slerpQuaternions()` from stored endpoints for rotating removals, with a pivot wrapper when the hinge is not at the object's origin.

### Stagger by mechanical dependency

A useful starting sequence, expressed as fractions of one explosion chapter:

| Progress | Action |
| --- | --- |
| 0.00–0.12 | Hold assembled; establish silhouette and label |
| 0.12–0.28 | Release fasteners or locking collar |
| 0.22–0.46 | Lift outer cover |
| 0.38–0.70 | Extract the primary internal unit |
| 0.58–0.82 | Separate bearings, spacers, secondary elements |
| 0.82–1.00 | Hold exploded; reveal explanatory labels |

Overlap prevents a stop-start sequence, but preserve the order needed for clearance. A shaft trapped behind a cover must not visibly pass through it. For difficult removals, use a piecewise path: withdraw along the mechanical axis, then translate into the diagram position. Scroll interpolation is not collision detection; check the important intermediate poses yourself.

### Keep the diagram legible

- Pick a camera angle where extraction axes separate in screen space. A large world-space gap can project to almost zero.
- Start with a moderate perspective field of view, perhaps **30–45 degrees**, and a largely fixed camera during the explanatory portion. Orthographic projection is also legitimate real 3D when technical readability matters most.
- Frame the union of the assembled and exploded bounds, including label space. Do not auto-fit the camera every frame; that creates breathing and can cancel the perceived separation.
- Give a subassembly a coherent travel direction and consistent gaps. Staggered clutter is still clutter.
- Show perhaps **3–6 important labels at once**. Use progressive disclosure for 30 parts.
- Reserve clear plateaus for reading. De-emphasize unrelated parts through restrained color/roughness changes or controlled visibility; pervasive transparency introduces sorting problems and visual noise.

### Labels and leader lines

Use DOM labels for sharp text and accessibility. `CSS2DRenderer` is an option, but a normal positioned HTML overlay is often sufficient. Project a local anchor after transforms update:

```js
scene.updateMatrixWorld(true);
camera.updateMatrixWorld(true);
const world = part.node.localToWorld(anchorLocal.clone());
const view = world.clone().applyMatrix4(camera.matrixWorldInverse);
const ndc = world.clone().project(camera);
const visible = view.z < 0 && Math.abs(ndc.x) <= 1 &&
  Math.abs(ndc.y) <= 1 && ndc.z >= -1 && ndc.z <= 1;
const x = (ndc.x * 0.5 + 0.5) * canvasCssWidth;
const y = (-ndc.y * 0.5 + 0.5) * canvasCssHeight;
```

This tests the camera frustum, not occlusion by other components. For a few labels, raycast from the camera toward the anchor and hide or restyle a label when another part intercepts it. Alternatively, intentionally use an x-ray annotation style and make that convention consistent.

Draw leader lines in an SVG overlay using the same CSS coordinate system. Place labels in stable left/right columns with elbow connectors, rather than making text chase every surface motion. Reserve minimum vertical spacing and preserve ordering, so labels do not swap places continuously. If placing the overlay relative to the viewport, include the canvas bounding rectangle's offset.

Anchor endpoints must use the **actual displayed part pose**, including lag, rather than raw scroll progress. Otherwise the line disconnects during motion. Fade labels in after their parts mostly settle. If you need thick 3D lines, standard WebGL line widths are unreliable; use `Line2`/`LineMaterial` or narrow geometry.

## 6. Scroll pacing: independent curves, timing, and lag

The complaint describes three distinct problems: short transition distances, insufficient easing, and identical timing across layers. Fix all three. Increasing a smoothing constant alone cannot repair an overpacked sequence.

### Distinguish the controls

1. **Scroll window:** where an action begins and ends. A larger interval makes it slower per pixel of scrolling.
2. **Easing curve:** the distribution of motion within that window. This creates slow-fast-slow.
3. **Lag:** how quickly the displayed state follows its target over time. This removes wheel-step abruptness and gives layers different inertia.
4. **Amplitude:** how far each layer travels. A background that moves the same distance as the hero can remain distracting despite greater lag.

Scroll has no guaranteed time duration. The presenter can fling through a long section. Allocate enough scroll distance and offer optional keyboard next/previous chapter navigation for controlled live pacing; do not rely on trapping the user's wheel input.

### Curves that actually produce slow-fast-slow

For normalized `t` in [0, 1]:

```js
const sineInOut = t => 0.5 - 0.5 * Math.cos(Math.PI * t);
const smoothstep = t => t * t * (3 - 2 * t);
const smootherstep = t => t * t * t * (t * (t * 6 - 15) + 10);
const cubicInOut = t => t < 0.5
  ? 4 * t * t * t
  : 1 - Math.pow(-2 * t + 2, 3) / 2;
```

All start and finish with zero velocity with respect to normalized progress. `smootherstep` also has zero acceleration at both ends. `sineInOut` is especially gentle; `cubicInOut` is more concentrated in the middle. Very strong exponential curves can recreate the complaint by compressing nearly all movement into a short middle burst. Avoid elastic/bounce easing for heavy manufactured parts unless the motion actually represents a spring or impact.

A slow-fast-slow curve necessarily has a faster middle than linear motion over the same interval. If that middle still looks aggressive, **lengthen the interval or reduce travel**. Do not keep escalating easing strength.

In GSAP, `sine.inOut` is a direct equivalent of the cosine curve; `power1.inOut` and `power2.inOut` provide progressively stronger acceleration/deceleration. An ease-out alone starts fastest, so it does not satisfy the requested slow start.

### A small complete multi-rate driver

The following code uses three independent scroll windows, easing functions, and lag time constants. It assumes `applyForeground`, `applyMidground`, and `applyBackground` derive their transforms from stored rest poses. Cache section layout in response to resize/layout changes, not on every scroll event.

```js
const clamp = x => Math.max(0, Math.min(1, x));
const windowed = (p, a, b) => clamp((p - a) / (b - a));
const sine = t => 0.5 - 0.5 * Math.cos(Math.PI * t);
const smooth5 = t => t * t * t * (t * (t * 6 - 15) + 10);

const layers = [
  { a: 0.12, b: 0.80, tau: 0.10, ease: smooth5, value: 0,
    apply: applyForeground },
  { a: 0.04, b: 0.92, tau: 0.23, ease: sine, value: 0,
    apply: applyMidground },
  { a: 0.00, b: 1.00, tau: 0.45, ease: sine, value: 0,
    apply: applyBackground },
];

let sectionTop = 0;
let sectionTravel = 1;
function measureSection() {
  const rect = section.getBoundingClientRect();
  sectionTop = rect.top + window.scrollY;
  sectionTravel = Math.max(1, section.offsetHeight - window.innerHeight);
}
measureSection();
window.addEventListener('resize', measureSection);

let previousTime;
let forceSnap = true;
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) forceSnap = true;
});
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function frame(now) {
  const dt = previousTime === undefined ? 0 : (now - previousTime) / 1000;
  previousTime = now;
  const p = clamp((window.scrollY - sectionTop) / sectionTravel);

  for (const layer of layers) {
    const target = layer.ease(windowed(p, layer.a, layer.b));
    // Exact first-order response for a target held over this frame.
    const alpha = 1 - Math.exp(-dt / layer.tau);
    layer.value = forceSnap || reducedMotion.matches
      ? target
      : layer.value + (target - layer.value) * alpha;
    if (Math.abs(target - layer.value) < 1e-4) layer.value = target;
    layer.apply(layer.value);
  }

  forceSnap = false;
  updateLabelsFromDisplayedTransforms();
  renderer.render(scene, camera); // Or composer.render(), not both.
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
```

A `tau` of 0.45 seconds means the background closes approximately **63% of a fixed gap in 0.45 seconds**, and about **95% in 1.35 seconds**. It is not a hard 0.45-second delay. That can be too sluggish for narration, so shorten it when needed. The exponential formula behaves consistently across frame rates; a fixed `lerp(..., 0.05)` per frame does not.

Use these as initial ranges, not universal settings:

| Layer | Lag time constant | Motion extent relative to hero | Character |
| --- | --- | --- | --- |
| Foreground assembly | 0.08–0.15 s | 100% | Responsive, deliberate removal |
| Midground structure | 0.18–0.30 s | 20–40% | Supporting motion |
| Background | 0.35–0.55 s | 5–15% | Broad drift with very small rotation |

The example eases a target and then filters that target. `applyForeground` should normally map its input directly to a transform. If it calls the staggered `applyExplosion` from section 5, let that function own the per-part easing and use a linear target curve for this foreground channel. Otherwise you apply two strong easings and may accidentally produce a long pause followed by a rush.

Reduced-motion support needs more than zero lag: in the `apply` functions, select static illustrative poses or small crossfades instead of large travel and camera moves. No-inertia large movement is still large movement.

### Where GSAP helps—and where it does not

For 44 scenes, use GSAP to author part windows and parallel tracks. A typical part tween targets scalar state; your render loop maps it to the stored transform:

```js
const state = { cover: 0, rotor: 0, labels: 0 };
const timeline = gsap.timeline({ paused: true });
timeline.to(state, { cover: 1, duration: 0.30, ease: 'sine.inOut' }, 0.10);
timeline.to(state, { rotor: 1, duration: 0.36, ease: 'power2.inOut' }, 0.32);
timeline.to(state, { labels: 1, duration: 0.12, ease: 'sine.inOut' }, 0.82);
// Drive timeline.progress(filteredForegroundProgress) in your one render loop.
```

In this arrangement, the filtered progress should usually have a linear scroll mapping; the individual tweens supply easing. Give background and midground their own timelines or direct transform functions, each driven by its own filtered progress. Keep track lengths intentional because normalized `progress()` spans the actual timeline duration.

Use ScrollTrigger for section start/end measurement and pinning if useful. Its numeric `scrub` provides catch-up behavior, but **one scrubbed timeline gives its tracks a shared progress lag**. Offsets and tween easings change timing within that timeline, not independent inertia. Choose either ScrollTrigger's scrub smoothing or your own filter for a given channel; avoid stacking smoothing systems accidentally. Never create a new `gsap.to()` on every scroll event.

The hand-rolled filter above is enough mathematically. GSAP earns its dependency through timeline authoring, overlap, callbacks, and scene maintenance. It is worth using here; it is not required for the effect.

### Prevent background jumps between chapters

Independent lag does not fix discontinuous targets. A background whose position resets when a scene index changes will still jump or race to catch up.

Keep a persistent background root with **continuous keyframes across global presentation progress**. At each chapter boundary, match outgoing and incoming transforms; match their slopes where a drift should continue. If a background asset really changes, crossfade two stable compositions in a transition window. A framebuffer crossfade is useful for scene swaps but temporarily renders both scenes and must be budgeted accordingly.

Separate transition, explanation, and reading time. As a starting design, devote approximately the first 20–30% of a chapter to entering, a substantial middle plateau to explanation, and the final 20–30% to leaving—then adjust to the narration. Do not apply that template mechanically to every chapter; an exploded assembly deserves a longer held state than a connective visual.

Let one major motion lead each beat. During extraction, keep the camera quiet. During a camera move, let the assembly hold. Background drift can continue softly across both. Camera motion plus full explosion plus flying labels plus a background transition is usually too much simultaneous information.

For large seek jumps, restore the correct chapter pose and optionally crossfade; do not force the viewer through every missed animation. Refresh cached layout after fonts/content settle. Keep neighboring scene overlap explicit so the hero does not vanish while it is still catching up to its final pose.

## 7. Free model sources and their actual limitations

There is **no dependable free catalog where every detailed machine is permissively licensed, cleanly modeled, and already separated into useful assembly parts**. License and topology must be checked independently. These are known starting points, not a current inventory audit:

| Source | License situation | Fit for this task |
| --- | --- | --- |
| Poly Haven (`polyhaven.com`) | Published asset catalog is known for CC0 | Excellent starting point for unrestricted assets; mechanical assembly selection is limited and separation is not guaranteed |
| ambientCG (`ambientcg.com`) | Known for CC0 assets | More useful for supporting materials and selected objects than complete precision mechanisms |
| BlenderKit (`blenderkit.com`) | Mixed licensing; select items explicitly marked CC0 if that is the requirement | Potentially useful equipment/parts; free access does not itself establish a permissive license |
| Sketchfab (`sketchfab.com`) | Per-asset licensing and availability; look for CC0 or CC BY downloads | Broad mechanical selection, but many models are merged, non-downloadable, or more restrictive |
| Wikimedia Commons (`commons.wikimedia.org`) | Per-file public-domain or open-license terms | Occasional useful technical 3D files; inconsistent availability and preparation |

CC BY can be suitable if attribution is acceptable. CC BY-SA imposes share-alike conditions on adaptations; NC and ND restrictions are not interchangeable with permissive reuse. Verify the exact license attached to the exact downloadable file, and keep its attribution and license record with the project. This is practical sourcing guidance, not a current legal review.

GrabCAD and manufacturer CAD libraries can be mechanically rich, but **free download is not blanket permission to redistribute the model**. Do not put them in the “genuinely permissive” bucket without an explicit applicable license. CAD files also often need extensive tessellation, hierarchy cleanup, and material work.

Before choosing any asset, inspect it in Blender: separate object nodes, visible interior surfaces, reasonable normals, actual dimensions, and useful pivots. A downloaded “engine” may be a single exterior mesh. Splitting by loose parts is sometimes helpful, but it does not reconstruct missing components or manufacturing logic.

For this keynote, the dependable route is to author or commission the central machine, optionally incorporating individually vetted permissive components. Borrowing a perfect ready-to-explode hero from a free library is a possibility, not a plan.

## 8. The five mistakes that most reliably make this look cheap

1. **Sharp primitives with generic shiny materials.** Fix the silhouette, bevels, normals, wall thickness, seams, and manufacturing logic. Then use a small, coherent set of metal, paint, polymer, and gasket materials. More shader complexity does not compensate for missing geometry.

2. **Flat lighting or uncontrolled chrome reflections.** Build a studio environment with broad light cards, dark intervals, a deliberate edge highlight, and grounded shadows. Tune roughness before adding lights. Use postprocessing only to solve a visible problem.

3. **Everything moving together, or sprinting between scenes.** Give foreground, midground, and background different scroll windows, travel distances, curves, and lag constants. Use sine/smootherstep slow-fast-slow motion, longer transition distances, continuous background targets, and real reading plateaus.

4. **An explosion that becomes an unreadable pile.** Design the final camera-space diagram first. Preserve extraction order, check clearances, stage the reveal, hold the camera, and reveal only a few stable labels after the relevant parts settle.

5. **Unstable delivery: shimmer, hitches, and excessive effects.** Filter procedural detail, control pixel ratio, keep the renderer persistent, prepare the next scene, reuse resources, and constrain full-screen passes. Validate sustained frame time and transitions on the actual presentation laptop. A stable, clean image looks more expensive than an elaborate frame that stutters.
