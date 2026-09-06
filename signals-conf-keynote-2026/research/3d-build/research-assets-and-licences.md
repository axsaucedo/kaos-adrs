# 3D asset sourcing for the Signals keynote

Research report. Target: premium scroll-driven Three.js keynote, Vite project, run from the author's laptop. No CSP, no size budget. Dark near-black scene, mint-green accent, machined-metal look, exploded-view animations of hardware.

**VERIFIED** below means checked directly against the live API, licence file or the asset itself during this research — node counts, licence text, pixel statistics and download URLs were pulled and inspected, not recalled.

Current state of the project: `signals-conf-keynote-2026/site/index.html` is a single ~1000-line SVG/CSS scrollytelling file. There is no `package.json` and no Three.js yet — the Vite project and the WebGL layer are both still to be created. Palette already locked: mint `#5ee6a0`, near-black `#0f100f` / `#171818`, secondary `#ff5a6e` and `#e8b45c`.

---

## Index

1. [Headline findings](#1-headline-findings)
2. [Licence traps — read this first](#2-licence-traps--read-this-first)
3. [Models](#3-models)
   - 3.1 [Poly Haven — verified part counts](#31-poly-haven--verified-part-counts)
   - 3.2 [Khronos CAD assemblies — superb, unlicensed](#32-khronos-cad-assemblies--superb-unlicensed)
   - 3.3 [Kenney — true CC0, one GLB per object](#33-kenney--true-cc0-one-glb-per-object)
   - 3.4 [Quaternius and KayKit](#34-quaternius-and-kaykit)
   - 3.5 [Sketchfab — where the server racks actually are](#35-sketchfab--where-the-server-racks-actually-are)
   - 3.6 [Everything else](#36-everything-else)
   - 3.7 [Metaphor → asset mapping](#37-metaphor--asset-mapping)
4. [HDRI environment maps](#4-hdri-environment-maps)
5. [Matcaps and PBR textures](#5-matcaps-and-pbr-textures)
6. [Is Blender genuinely needed?](#6-is-blender-genuinely-needed)
7. [AI / generative 3D tools](#7-ai--generative-3d-tools)
8. [Recommended shortlist](#8-recommended-shortlist)

---

## 1. Headline findings

1. **The best free exploded-view assets are on Poly Haven, not where you'd expect.** **VERIFIED** by parsing actual glTF node graphs: `modular_pipes` has **106** separately named meshes, `modular_electricity_poles` **103**, `modular_electric_cables` **49**, `drill_press_01` **13** (with `_gear_a`, `_gear_b`, `_belt`, `_handle`), `vintage_hand_drill` **5** (`_cog1`, `_cog2`, `_crank`). All CC0, no attribution, no account. Parts are named *by function*, so you can drive animation off node names rather than guessing.

2. **The Khronos CAD assemblies are technically perfect and legally unusable.** `GearboxAssy` (95 mesh nodes), `2CylinderEngine` (67), `ReciprocatingSaw` (113), `Buggy` (190) — **VERIFIED**. But their READMEs grant no licence, only a conversion credit to Okino. They were **dropped from the maintained `glTF-Sample-Assets` repo**, which enforces SPDX tags on every asset; these have none. Read that as Khronos being unable to licence-clear them. Also **VERIFIED**: every node name is an empty string.

3. **`DamagedHelmet` — the most-used model in the Three.js ecosystem — has a CC BY-NC ancestor.** **VERIFIED** from its README: the 2016 version by *theblueturtle_* is Attribution **Non-Commercial** 4.0. Also single-mesh, so useless for exploding. And `Sponza` is under the **CryEngine Limited License**, not Creative Commons. Neither is safe here.

4. **For a near-black scene, spend nothing on downloads and everything on the environment.** Three.js's own `RoomEnvironment.js` is 185 lines of plain JS whose light sources are already crisp white emissive **rectangles**. Recolour the room shell to near-black and keep the rectangles, and you get a dark studio with premium rectangular softbox reflections, procedurally, zero download. If you'd rather ship a real HDRI, **`monochrome_studio_02`** is the pick — **VERIFIED** tags `dark ceiling` + `rectangle` + `softbox`, neutral, 1.56 MB at 1k.

5. **`nidorx/matcaps` — the library everyone links — has no licence.** **VERIFIED**: no LICENSE file, GitHub reports `license: null`, and the README admits the 884 MB of images were scraped from ZBrushCentral and Pixologic with authorship lost. **Blender's bundled matcaps are explicitly CC0** and are the drop-in replacement.

6. **Hunyuan3D is legally off the table for a European conference — and this is sharper than usually reported.** **VERIFIED** from `LICENSE` line 3 and §5(c): the licence excludes the EU, UK and South Korea, and §5(c) forbids you to *"use, reproduce, modify, distribute, or **display** … Works, **Output** or results"* outside the Territory. It covers the **output** and it covers **display**. Renting a US GPU does not fix it — putting a Hunyuan-generated mesh on screen at a European conference is, on the plain text, unlicensed.

---

## 2. Licence traps — read this first

| Asset / source | Trap | Verdict |
|---|---|---|
| **Khronos CAD models** (`GearboxAssy`, `2CylinderEngine`, `ReciprocatingSaw`, `Buggy`) | **No licence grant at all** — READMEs credit only Okino's file conversion. Removed from the maintained repo, which requires SPDX tags | 🚫 **Do not use for a public keynote.** See substitute below |
| **Khronos `DamagedHelmet`** | CC BY 4.0 rebuild over a **CC BY-NC 4.0** original; also single-mesh | 🚫 Avoid |
| **Khronos `Sponza`** | **CryEngine Limited License Agreement**, not CC | 🚫 Avoid |
| **`nidorx/matcaps`** | No LICENSE file; scraped from ZBrushCentral/Pixologic; authorship explicitly lost | 🚫 Don't ship |
| **ZBrush / Pixologic matcaps** | Commercial use permitted but **redistribution prohibited** — a website serves the PNG to every visitor | 🚫 Avoid |
| **NoEmotion HDRs** | CC BY-**ND** — NoDerivatives conflicts with downscaling or re-encoding | 🚫 Avoid |
| **GrabCAD** | ⚠️ **Non-commercial by default.** Commercial use needs written permission from each individual uploader; no reply means no permission | 🚫 Avoid |
| **McMaster-Carr** | Terms not publicly enumerated; files are for design-in/purchasing, not publication as decorative content | 🚫 Not without written confirmation |
| **Hunyuan3D** (all versions) | **EU/UK/South Korea excluded, and §5(c) covers Output and display** | 🚫 Unusable from Europe |
| **Stability SF3D / SPAR3D** | Community Licence terminates above **$1M aggregated annual revenue** | 🚫 Not for employer-branded work |
| **Meshy / Tripo free tiers** | Output is **CC BY 4.0** *and assets are made public* — anyone can find and resell them | ⚠️ Paid tier or don't use |
| **Quaternius** | No longer CC0 — the **QAL v1.0** licence page (updated 2026-08-28) contradicts the pack pages. §3(a) forbids redistributing assets "regardless of how much … modified" | ⚠️ Fine on stage; grey zone if you commit `.glb` files to a public repo |
| **FreePBR.com** | Free tier is **non-commercial** despite the name | 🚫 Avoid |
| **Poliigon free tier** | Forbids use "where the users have direct or indirect access to the assets" — a web bundle does exactly that | 🚫 Avoid |
| **Adobe Substance 3D assets** | May not let a third party "download, extract, or access the asset on a standalone basis" | 🚫 Avoid |
| **Autodesk Fusion Personal** | Non-commercial, home use, explicitly not for employment | 🚫 Not usable |
| **Onshape free tier** | All documents **public**, non-commercial | 🚫 Not usable |
| **CGTrader / TurboSquid free** | Royalty-free licences with redistribution bans; shipping a GLB to browsers is arguably redistribution | ⚠️ Avoid for a web build |
| **Thingiverse / Printables** | Many items NC or ND; STL has no materials, normals or UVs | ⚠️ Skip |

**Safe without qualification:** Poly Haven (CC0), Kenney (CC0), ambientCG (CC0), cgbookcase (CC0), texturecan (CC0), 3dtextures.me (CC0), Blender's bundled matcaps (CC0), TRELLIS and PartCrafter (MIT), Sketchfab `cc0` and `by` (the latter needs a credit).

---

## 3. Models

### 3.1 Poly Haven — verified part counts

<https://polyhaven.com/models> — **CC0**, no attribution, **no account**, 521 models. Formats: `.gltf` (1k/2k/4k/8k), `.blend`, `.fbx`, `.usd`, plus separate PBR maps. Note Poly Haven ships `.gltf` + `.bin` + textures, **not** `.glb`.

Download pattern **(VERIFIED)**:
`https://dl.polyhaven.org/file/ph-assets/Models/gltf/{res}/{slug}/{slug}_{res}.gltf`
Metadata: `https://api.polyhaven.com/files/{slug}` (send a browser User-Agent or you get 403).

**This is the only CC0 source with semantically named separate meshes.** Node graphs parsed directly:

| Model | Separate mesh nodes **(VERIFIED)** | Notes |
|---|---|---|
| `modular_factory_facade` | **192** | cornices, piers, corners |
| **`modular_pipes`** | **106** | `pipe_5cm_metal` … `pipe_200cm_metal`. ⭐ **The pipeline / conduit metaphor** |
| **`modular_electricity_poles`** | **103** | bolts, caps, connectors — conduit vocabulary |
| `chemistry_set` | **50** | beakers, test tubes |
| **`modular_electric_cables`** | **49** | `cable_straight_*`, `cable_scurve_*`, `cable_turn_*` |
| **`modular_fort_01`** | **22** | `_tower_round`, `_wall_thick_corner_01/02`, `_wall_thin_gate_01`… ⭐ **The citadel, as a kit you assemble and dismantle in code** |
| `modular_chainlink_fence` | 20 | |
| `modular_airduct_rectangular_01` / `_circular_01` | 18 / 16 | fans, bends, transitions |
| `filmstrip_projector_8mm` | 16 | spools, dials, switches |
| `modular_pipes_plastic_01` | 15 | |
| `vintage_radio_transceiver` | 14 | dial, cable, antenna, mic |
| **`drill_press_01`** | **13** | `_gear_a`, `_gear_b`, `_belt`, `_handle`, `_plate`, `_lid`, `_catch`, `_limiter`, `_bit`. ⭐ **Best CC0 exploded-view candidate** |
| `modular_metal_gutter` | 12 | |
| `modular_industrial_pipes_01` | 8 | `_pipe01`…`_pipe08` |
| `retro_multimeter` | 7 | needle, dial, knob, cables |
| `metal_tool_chest` | 7 | hinges, lid, lock |
| **`vintage_hand_drill`** | **5** | `_cog1`, `_cog2`, `_crank`, `_head`. ⭐ Small, legible, visibly mechanical |
| `bench_vice_01` | 4 | frame, clamp, dial, bar |
| `portable_generator` | 4 | body, `_dial`, `_switch`, `_toggle` |
| `overhead_crane` | 3 | `_rails`, `_winch`, body |

**Single-mesh — set dressing only, cannot be exploded (VERIFIED):** `circuit_board`, `worn_metal_rack`, `utility_box_01/02`, `security_camera_01`, `street_lamp_01`, `tool_cart`, `portable_welding_cart`, `old_military_compressor`, `vintage_spacecraft_instrument`.

⚠️ **Gap: Poly Haven has no server rack and no datacenter models.** Searching the full catalogue for "server" returns `life_jacket` and `lifebuoy`. See §3.5, or build racks procedurally — which is the better answer anyway (§7).

⚠️ **Meshes are shared across nodes** in Poly Haven and Khronos assets. **Animate node transforms, not mesh objects**, or parts will move in lockstep.

### 3.2 Khronos CAD assemblies — superb, unlicensed

Technically these are the best exploded-view assets in existence for free: real CAD hierarchy with genuine internal parts.

| Model | Mesh-bearing nodes **(VERIFIED)** | GLB size |
|---|---|---|
| Buggy | 190 | 7.89 MB |
| ReciprocatingSaw | 113 | 3.56 MB |
| GearboxAssy | 95 | 4.96 MB |
| 2CylinderEngine | 67 | 1.84 MB |

**But they carry no licence grant**, and they survive only in the **archived** `glTF-Sample-Models` repo, having been dropped from the SPDX-enforcing maintained one. Two further problems: **all node names are empty strings** (VERIFIED in both `.gltf` and `.glb`), so you'd explode by index and centroid rather than semantics; and meshes are shared across nodes.

**Licence-clean substitutes, in order of preference:**

- ⭐ **T-FLEX CAD "Gearbox (Propeller Turbine)"** on Sketchfab — a real CAD assembly, **CC BY** (credit required), 649,366 faces: <https://sketchfab.com/3d-models/9c5f775f4c4b447496c9846ce7638b4b>. This is the direct replacement for `GearboxAssy`. Verify the node graph after download.
- **`ChronographWatch`** from the current [glTF-Sample-Assets](https://github.com/KhronosGroup/glTF-Sample-Assets) repo — **VERIFIED 13 cleanly named mesh nodes**: `Backplate Khronos`, `Band Carbon Fiber`, `Bezel Frame`, `Button Metal`, `Glass Face`, `Hand Hours/Minutes/Seconds`, `Watch Face`. 7.45 MB. **CC BY 4.0** (© 2025 Darmstadt Graphics Group; original by graphiccompressor). [Download GLB](https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/ChronographWatch/glTF-Binary/ChronographWatch.glb). A chronograph exploding into its parts is a good visual rhyme for observability into a running system.
- **`drill_press_01`** (Poly Haven, CC0, 13 named parts) — no attribution at all.

Other Khronos assets, licences **VERIFIED**: `BoomBox`, `Corset`, `Lantern`, `SciFiHelmet`, `ToyCar`, `AntiqueCamera`, `MetalRoughSpheresNoTextures` are all **CC0** — but `ToyCar` is only 3 mesh nodes and `AntiqueCamera` only 2 (`camera`, `tripod`), so none work for exploding.

### 3.3 Kenney — true CC0, one GLB per object

<https://kenney.nl/assets/category:3D> — **CC0** (**VERIFIED** in the bundled `License.txt`: "free to use in personal, educational and commercial projects", crediting "is not mandatory"). **No attribution, no account, no email gate** — the ZIP href is plain HTML.

Formats **(VERIFIED by unzipping)**: **GLB, FBX, OBJ+MTL, DAE, STL** plus PNG textures. GLB in every pack, drop-in for `GLTFLoader`. **Every kit ships one GLB per model**, so separability is free — you assemble rather than split, which is usually easier.

| Pack | Files | Direct ZIP |
|---|---|---|
| **Factory Kit 3.0** — pipelines | 140 | `https://kenney.nl/media/pages/assets/factory-kit/edaac9d4f6-1777639602/kenney_factory-kit_3.0.zip` |
| **Space Station Kit** — racks, conduits | 90 | `https://kenney.nl/media/pages/assets/space-station-kit/6475288f2e-1712749919/kenney_space-station-kit.zip` |
| **Tower Defense Kit** — towers, citadel | 160 | `https://kenney.nl/media/pages/assets/tower-defense-kit/a402493eaa-1726471567/kenney_tower-defense-kit.zip` |
| **Modular Space Kit** | 40 | `https://kenney.nl/media/pages/assets/modular-space-kit/8261428a47-1771146076/kenney_modular-space-kit_1.0.zip` |
| **City Kit (Industrial) 2.0** | 40 | `https://kenney.nl/media/pages/assets/city-kit-industrial/0ec35b139d-1788171848/kenney_city-kit-industrial_2.0.zip` |
| **Blaster Kit 2.1** — hard-surface greeble | 40 | `https://kenney.nl/media/pages/assets/blaster-kit/261d80a716-1753959510/kenney_blaster-kit_2.1.zip` |
| **Space Kit** | 150 | `https://kenney.nl/media/pages/assets/space-kit/20874c75ac-1677698978/kenney_space-kit.zip` |

(URLs carry a hash and timestamp — re-scrape rather than hardcoding long-term.)

Mesh names that map straight onto your metaphors:
- **factory-kit**: `conveyor-*` (~30 variants — corner, cross, junction-t, slope), `cog-a…e`, `catwalk-{straight,corner,cross,stairs}`. Literally a data-pipeline vocabulary.
- **space-station-kit**: `computer-system`, `computer-screen`, `display-wall`, `container-tall` (server-rack stand-ins), `pipe`, `pipe-bend`, `pipe-ring`.
- **modular-space-kit**: `cables`, `corridor-{junction,intersection,transition}`, `gate-lasers`.

Note: `conveyor-kit` and `digital-shopping-pack` **do not exist** (404) — conveyors live inside factory-kit. Kenney has **no circuit-board and no robot/drone pack**.

Caveat: Kenney is stylised low-poly. Under your dark studio lighting it reads as deliberately graphic, not machined. Good for the systems/pipeline scenes, wrong for a hero exploded view.

### 3.4 Quaternius and KayKit

**Quaternius** — <https://quaternius.com> — ⚠️ **no longer CC0.** The pack pages still print "CC0" but `quaternius.com/license.html` now serves the **Quaternius Asset License (QAL) v1.0**, updated 2026-08-28 (**VERIFIED**). Commercial use allowed, no attribution required, no royalty. But **§3(a) forbids redistributing the assets "as a standalone asset, asset pack, stock file, template, or similar product … regardless of how much the Assets have been modified."** Committing `.glb` files to a public keynote repo is a grey zone. Treat the licence page as authoritative over the pack pages, and prefer Kenney for anything going into a public repo.
Formats: glTF/GLB, FBX, OBJ, blend. Relevant packs: **Modular Sci-Fi MegaKit**, Sci-Fi Essentials Kit, Ultimate Spaceships Pack, Animated Mech Pack, Animated Robot Pack.

**KayKit** (Kay Lousberg) — <https://kaylousberg.com> — **CC0**, no attribution, personal and commercial. Formats **OBJ, FBX, GLTF**, one file per model. Distributed via itch.io (free; itch offers "No thanks, take me to the downloads", so no account strictly needed — though itch is Cloudflare-gated to automated fetching). Relevant: **Space Base Bits**, City Builder Bits, Prototype Bits. **Low priority** — KayKit is overwhelmingly stylised fantasy/casual, and Poly Haven's `modular_fort_01` is better for the citadel.

### 3.5 Sketchfab — where the server racks actually are

**Account required** (free tier sufficient). Formats: original upload plus auto-converted glTF/GLB and USDZ.

API filter, better than the JS-rendered site:
`https://api.sketchfab.com/v3/search?type=models&downloadable=true&license=cc0&q=<term>`
Web: <https://sketchfab.com/3d-models?features=downloadable&licenses=cc0>

**Licence values:** `cc0`, `by`, `by-sa` are safe for a conference (`by` and `by-sa` need a credit). ⚠️ **Avoid** anything with `nc` (a sponsored corporate keynote is arguably commercial) and — critically — anything with **`nd`: NoDerivs kills exploded views outright, because an exploded animation is a derivative work.** Also avoid "Sketchfab Standard" and "Editorial" licences.

**Key finding: the CC0 downloadable pool is almost entirely museum photogrammetry.** Searching CC0 for "server rack", "circuit board", "pcb", "sci-fi tower" and "robot" returned **zero results each**. Your themes live in **CC-BY**. All verified downloadable, licence confirmed via the API:

| Model | Author | Faces | URL |
|---|---|---|---|
| Server Rack | Spellkaze | 744 | <https://sketchfab.com/3d-models/62f6779cb7e448b19aaf58544c3c7218> |
| Server Racking System | wpanayides | 299,604 | <https://sketchfab.com/3d-models/6fe2cacf836b4aed96c650b286db5486> |
| Server rack | Osho | 29,711 | <https://sketchfab.com/3d-models/5320622f6c0741b7aed399bfa2965dc4> |
| Network Server Rack | Khoa Nguyen | 1,144 | <https://sketchfab.com/3d-models/3b15fb8779274844b54e63a40194d450> |
| Electrical Control Panel sci-fi | aleksfotoart | 3,920 | <https://sketchfab.com/3d-models/c0dfab99f2c34b4aa76e895362608677> |
| Sci-Fi Tower | Jonathan Leclerc | 3,389 | <https://sketchfab.com/3d-models/c271103cd2f84ed3992baeda6416bbb0> |
| Mech Drone | Willy Decarpentrie | 9,131 | <https://sketchfab.com/3d-models/8d06874aac5246c59edb4adbe3606e0e> |
| Buster Drone | LaVADraGoN | 16,780 | <https://sketchfab.com/3d-models/294e79652f494130ad2ab00a13fdbafd> |
| ⭐ **Gearbox (Propeller Turbine)** | T-FLEX CAD | 649,366 | <https://sketchfab.com/3d-models/9c5f775f4c4b447496c9846ce7638b4b> |
| Turbo shaft engine Ivchenko AL-20 | 3dhdscan | 119,845 | <https://sketchfab.com/3d-models/8a417cb6d9244451921e973fa469b43f> |
| Raspberry Pi cam v2.1 | F2A | 325,300 | <https://sketchfab.com/3d-models/1bbd00ae9d334f52b1b8e5f11063f63c> |

**Time-saving tip**: the model info box shows a **Meshes** count. `Meshes: 1` means it cannot be exploded — filter on that before downloading anything.

### 3.6 Everything else

| Source | Licence | Attribution | Account | Formats | Verdict |
|---|---|---|---|---|---|
| **Smithsonian Open Access** (<https://3d.si.edu>) | **CC0** for most, but some items are "usage conditions apply" | No (CC0 items) | No | **GLB, GLTF, OBJ** | 2,000+ models, mostly cultural/natural history. Apollo hardware is the on-theme exception. ⚠️ Verify each item — CC0 is not blanket |
| **NASA 3D Resources** | NASA Media Usage Guidelines — **not** a CC licence | Requested | No | glb, blend, fbx, stl… | Satellites and probes. ⚠️ Must not imply NASA endorsement; the insignia is separately restricted |
| **Poimandres Market** (<https://market.pmnd.rs>) | CC0 | No | No | glTF | Small, well-formed, curated for R3F |
| **Blender demo files** | Mixed **CC0 / CC-BY** per file | Varies | No | `.blend` only | Needs a Blender export step; check each file |
| **Three D Scans** | Public-domain-like, no formal licence text | No | No | STL/OBJ | Sculpture only — ornamental relief for a "citadel" at best |
| **ambientCG models** | CC0 | No | No | — | ⚠️ **Food and nature only** (bread, pear, tree stump). Irrelevant here — but its *textures* are excellent (§5) |
| **Fab (Epic)** | Fab Standard, $0.99–24.99 | No | Yes | Varies | Commercial-safe. Note the Sketchfab store closed; only CC-BY and Standard migrated — **CC0, BY-SA, BY-NC, BY-ND could not migrate** |
| **KitBash3D / Cargo** | Full commercial, **$59–79/mo**, no free tier | No | Yes | Varies | ⚠️ Subscription-gated: existing work stays yours, but you cannot start new projects after it lapses |

### 3.7 Metaphor → asset mapping

| Keynote metaphor | Recommended | Why |
|---|---|---|
| **Exploded machined hardware** (hero) | `drill_press_01` (CC0, 13 named parts) or `ChronographWatch` (CC BY) or T-FLEX Gearbox (CC BY) | The only licence-clean assets with real internal mechanical parts |
| **Dense lattice that grows then fails** | **Procedural `InstancedMesh`** | Thousands of identical nodes that must *grow* and *fail* — parametric, so an authored model is strictly worse |
| **Server / datacenter hardware** | **Procedural rack** + Sketchfab CC-BY racks; Kenney `container-tall`, `display-wall` for stylised | ⚠️ No CC0 photoreal rack exists. Instanced 1U units are the right answer |
| **Circuit boards and chips** | `circuit_board` (single mesh) as a surface + procedural traces as an emissive shader | Board detail is a shader problem, not a geometry problem |
| **Citadel with conduits between towers** | `modular_fort_01` (22 pieces) + `modular_pipes` (106 pieces) | Kit-of-parts lets you build it as the narrative builds and dismantle it when it fails |
| **Network graph of many agents** | Procedural — instanced spheres + line segments | No asset needed |
| **Pipeline of processing stages** | Kenney **Factory Kit** (`conveyor-*`, `cog-a…e`) or `modular_pipes` | Conveyors read as pipeline instantly |
| **Rotating compute unit** | Procedural chamfered block, or `portable_generator` | A beveled procedural block under good lighting beats a mediocre model |
| **Control loop** | Procedural torus / curve geometry | No asset needed |

**The pattern worth noticing: six of the nine metaphors are better served procedurally than by any download.** Assets earn their place only where mechanical *internal* detail is the point — which is the exploded view, and little else.

---

## 4. HDRI environment maps

**Poly Haven** — <https://polyhaven.com/hdris> — **CC0** ("You can use our assets for any purpose, including commercial work. You do not need to give credit"), no account, redistribution allowed.

Pattern **(VERIFIED, HTTP 200)**:
`https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/{res}/{slug}_{res}.hdr`
Resolutions 1k–24k. CORS is `*`, so runtime loading works — but see the flag below.

### The crisp-versus-mushy question, checked against actual pixels

Tag data alone gets this wrong, so the images were inspected and luminance stats computed:

| HDRI | mean | p10 | pixels >235 | verdict |
|---|---|---|---|---|
| ⭐ **`monochrome_studio_02`** | 116 | 40 | **2.5%** | ✅ **The pick.** Two tall crisp rectangular strip softboxes + one octabox, **dark ceiling**, fully neutral, no colour cast |
| `monochrome_studio_04` | 117 | 39 | 1.8% | ✅ Same rig plus a diffuser panel, slightly softer |
| `wooden_studio_06` | 119 | 53 | 7.1% | ✅ Rectangles **plus black negative-fill flags** — the dark bands between highlights are what sells machined metal. ⚠️ Warm cast |
| `wooden_studio_02` | 120 | 69 | 2.8% | ✅ Three crisp rectangles, dramatic. ⚠️ Warm wood cast |
| `studio_small_09` | **133** | 27 | 1.3% | ⚠️ Octabox = roundish highlight; the big white cyc lifts blacks most of the set |
| `ferndale_studio_01` | 99 | 14 | 6.4% | ❌ Single **round** beauty dish — round highlight, not the premium rectangle |
| `wooden_studio_15` | 111 | 28 | **25.4%** | ❌ **Mushy** — a quarter of the image *is* the light source |

**The reliable heuristic, now verified:** tags `rectangle` / `softbox` → crisp rectangular reflections. Tags `umbrella` / `reflector` / `soft` → round and mushy. Tags `dark ceiling` / `black floor` → dark surround (38 HDRIs carry these).

**VERIFIED tags for the top candidates:**
- `monochrome_studio_02` → `dark ceiling, infinity, umbrella, **rectangle**, **softbox**`, white, neutral
- `monochrome_studio_04` → `dark ceiling, infinity, **rectangle**, **softbox**, diffuser`
- `ferndale_studio_02` → `dark ceiling, umbrella, rectangle, spotlight, **blue**` — ⚠️ carries a **blue** cast; passes the tag test but is not neutral

**Direct downloads (VERIFIED):**
- ⭐ [`monochrome_studio_02_1k.hdr` — 1.56 MB](https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/monochrome_studio_02_1k.hdr) · [page](https://polyhaven.com/a/monochrome_studio_02)
- [`monochrome_studio_04_1k.hdr` — 1.58 MB](https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/monochrome_studio_04_1k.hdr)
- [`wooden_studio_06_1k.hdr` — 1.63 MB](https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/wooden_studio_06_1k.hdr)

1k is correct here: it is used only as `scene.environment`, never displayed, and gets prefiltered into a small PMREM cubemap. 4k buys load time and nothing else.

**Mint curiosity:** `ferndale_studio_04` has green and cyan rectangular panels on a dark ceiling; the green panel samples at **`#76f6c5`**, close to your `#5ee6a0`. But a large warm orange source dominates the rest, so it is fiddly rather than drop-in.

**Names checked and corrected:** `empty_warehouse_01`, `st_fagans_interior` and `peppermint_powerplant` all exist but none are studio — `peppermint_powerplant` is a derelict daylit factory hall, named for the location, nothing mint about it. `brown_photostudio_01–07` are furnished living-room scenes, not seamless studios. **hdri-haven.com and hdrihaven.com both 301-redirect to polyhaven.com** — HDRI Haven no longer exists separately.

### ⭐ RoomEnvironment — better than expected, and the highest-value finding here

`three/examples/jsm/environments/RoomEnvironment.js` is **185 lines**: a `BackSide` box with a default **white** `MeshStandardMaterial`, lit by six **pure-white emissive rectangular planes** (intensities 50/50/17/43/20/100).

Out of the box: **no** — the white room floods a near-black scene with low-contrast bounce and reads generic.

**But the light sources are already crisp rectangles, and it is 185 lines of trivially editable plain JS.** Copy it into your project, set the room shell to near-black (`#0f100f`), keep the white emissive rectangles, and you get exactly the dark-studio-with-rectangular-softboxes look — procedurally, zero download, zero licence question.

Going further, `PMREMGenerator.fromScene(scene, sigma, near, far)` accepts **any** scene, so you can author your own softbox rig — including one panel tinted mint `#5ee6a0` — and bake it. Siblings `ColorEnvironment.js` and `DebugEnvironment.js` sit alongside it.

### Other HDRI sources

- **Blender's bundled world HDRIs** — CC0, but redundant: the in-tree `license.txt` states they were "created by Greg Zaal (Poly Haven)". Blender's "Studio" *is* `studio_small_01`. Get it from the source.
- **ambientCG HDRIs** — 300 assets, **zero studio** (only DaySky/EveningSky/NightSky/DayEnvironment/IndoorEnvironment). Useless here.
- ⚠️ **NoEmotion HDRs** — **CC BY-ND**. NoDerivatives conflicts with downscaling or re-encoding, attribution mandatory, ~300 MB files, outdoor only. Avoid.
- **hdrmaps.com free section** — 403s automated fetching; licence unverified. Unnecessary given Poly Haven.

### Practical notes

- **`scene.environment` only, never `scene.background`.** Set `background` to flat `#0f100f`. Putting a studio HDRI in the background destroys the dark aesthetic instantly. Single most important line.
- **`scene.environmentIntensity`** and **`scene.environmentRotation`** both exist on `Scene`. Use rotation to rake a softbox along the machined edges and to swing a warm or coloured region out of the reflection zone without touching any material. One line each, and this is much of what separates premium from default.
- ⚠️ **Tone mapping matters for mint. ACES desaturates saturated greens.** For `#5ee6a0` to survive, prefer **`NeutralToneMapping`** (Khronos PBR Neutral, preserves saturation) or **`AgXToneMapping`** (filmic highlight rolloff). Both ship in current Three.js.
- ⚠️ **Do not hot-link the CDN for a live keynote.** `cache-control` is only 4 h, and conference wifi plus a third-party CDN is a bad combination on stage. CC0 explicitly permits vendoring — **commit the 1k `.hdr` into the repo.**
- Three.js ships `UltraHDRLoader` (HDR as JPEG+gainmap, much smaller), but Poly Haven doesn't serve UltraHDR so you'd convert once yourself. At 1k, just ship the 1.56 MB `.hdr`.

---

## 5. Matcaps and PBR textures

### Matcaps

🚫 **`nidorx/matcaps`** — <https://github.com/nidorx/matcaps>, 3,354 stars, 884 MB, resolutions 64/128/256/512/1024. **VERIFIED: there is no LICENSE file.** GitHub reports `license: null`; `LICENSE`, `LICENSE.md`, `LICENSE.txt` and `COPYING` all 404. The `package.json` `"license": "ISC"` covers the build tooling only. The README names Pixologic's Matcap Library, ZBrushCentral and BadKing as sources, admits authorship was lost, and advises you to go find the original author yourself. It even ships `zmt.zip` — ZMT is the ZBrush material format. **Do not ship these on a public keynote.**

✅ **Blender's bundled matcaps — the clean replacement.** `release/datafiles/studiolights/matcap/`, 27 `.exr` with a `license.txt` reading "These matcap images are licensed as CC0 or public domain." Relevant: **`fullmetal`, `hard_surface_grey`, `metal_bronze`, `basic_dark`, `ceramic_dark`**.
⚠️ Two gotchas: use the `media/` endpoint on projects.blender.org (`raw/` returns git-LFS stubs), and the EXRs carry `diffuse.*`/`specular.*` channel groups that Three.js's `EXRLoader` **rejects** — needs a one-off flatten in Blender or `oiiotool`.

Other options: **`kchapelier/matcap-studio`** (MIT) is an authoring tool at <https://matcap-studio.kchapelier.com/> — author your own and own it outright. **`hughsk/matcap`** is MIT but shaders only. **`emmelleppi/matcaps`** is an unlicensed nidorx mirror. **ambientCG has zero matcaps.** Three.js's own two files: `040full.exr` traces to the Blender CC0 thread (effectively safe); `matcap-porcelain-white.jpg` is "courtesy of Milos Paripovic" — ⚠️ *"courtesy of" is permission to Three.js, not a licence grant to you*.

**Two findings that decide whether to use matcaps at all:**

1. **The matcap is indexed by view-space normal, so lighting is welded to the camera.** Object rotating in front of a static camera → highlights sweep correctly, looks great. **Camera orbiting a static object → the highlight never moves and it reads as a flat sticker.** This is a storyboard decision, not a material one: drive *object rotation* and *dolly* (dolly doesn't change view-space normals at all) and matcaps are the right tool; plan a lateral hero orbit and they visibly fail.
2. **`MeshMatcapMaterial` has no `emissive`, no `envMap`, no `roughness`, no `metalness`** — verified absent from the source. And `color` is a **pure multiply** (`outgoingLight = diffuseColor.rgb * matcapColor.rgb`), so you can tint a neutral chrome matcap toward mint but you can only ever *darken*. Multiplying a near-black matcap by mint gives near-black.

**So for mint, don't fight the material.** Put mint on **separate geometry** as `MeshBasicMaterial` or emissive `MeshStandardMaterial`, and add **`UnrealBloomPass`** — bloom is screen-space and doesn't care that the metal is a matcap. **Bloomed mint emissive against unlit near-black machined metal is the combination that sells "premium".**

**Recommendation: matcaps for prototyping and for background instanced geometry only.** Use `MeshPhysicalMaterial` + env map for the hero exploded assembly, because parts rotate as they separate and the moving specular is a large part of what reads as expensive.

### PBR textures for machined metal

✅ **ambientCG** — <https://ambientcg.com> — **CC0 1.0** (**VERIFIED**: commercial use, no attribution, "You can include the raw files in your project"), **no account**.
Pattern **(VERIFIED)**: `https://ambientcg.com/get?file={ID}_{RES}-{FMT}.zip`, JPG/PNG at 1K–8K.
Maps: `_Color _Roughness _Metalness _NormalGL _NormalDX _Displacement`. ⚠️ **Use NormalGL for Three.js.** No ORM pack — you pack it yourself.

**Shortlist, all IDs VERIFIED:**

| Purpose | IDs |
|---|---|
| **Brushed steel** | **`Metal009`** (canonical), `Metal010`, `Metal011`, `Metal012` |
| **Dark / anodised** | **`Metal046A`** (black, clean), `Metal046B`, **`Metal063`** (dark polished), `Metal027/028/029` (black powder-coat) |
| **Machined aluminium** | **`Metal050A`**, **`Metal051A/B/C`** — brushed **circular**, the most "CNC" texture on the site |
| **Smooth grey base** | `Metal032` (`creationMethod: PBRProcedural`, tags grey/metal/smooth) |
| Scratch overlays | `Metal037/038/039` |
| Panels | `MetalPlates001–017B` |
| Industrial floor | `DiamondPlate001–009` (variants are `008A/B/C/D`; bare `008` 404s) |

⚠️ Avoid the `Metal04x`–`Metal06x` rust range unless you want decay — though for the "lattice fails" beat, swapping in a rusted variant on scroll is a strong move.

⚠️ **Poly Haven textures are licence-clean but wrong content.** **VERIFIED**: searching all **856** texture slugs for `brushed|chrome|aluminium|machined|anodi` returns exactly one hit — `brushed_concrete_04`. **There is no brushed or anodised metal on Poly Haven**; its metal category is 16–25 assets of rust and corrugated roofing. Use Poly Haven for the HDRI, ambientCG for the metal.

| Site | Licence | Ship it? |
|---|---|---|
| **texturecan.com** | CC0 1.0, redistribution OK | ✅ |
| **cgbookcase.com** | CC0 1.0, ~566 textures to 8K | ✅ |
| **3dtextures.me** | CC0 | ✅ (treat "Patreon Exclusive" as separately licensed) |
| **sharetextures.com** | ⚠️ "Limited CC0" with carve-outs — no redistribution, no hotlinking | ⚠️ Prefer ambientCG |
| **FreePBR.com** | 🚫 Free tier **non-commercial** | 🚫 |
| **Poliigon free** | 🚫 Forbids assets users can "directly or indirectly access" | 🚫 |
| **Adobe Substance 3D** | 🚫 No third-party standalone access | 🚫 |

### Do you even need textures? Mostly no

- **`anisotropy` on `MeshPhysicalMaterial`** gives you brushed metal — the stretched directional highlight — procedurally. Needs tangents (`geometry.computeTangents()`). ⚠️ **Important: the anisotropic IBL path only compiles under `USE_ENVMAP`.** At `metalness: 1` in a dark scene, indirect specular is essentially all you see — **so anisotropy is invisible without an env map.**
- **A procedural roughness map gets you the rest.** 1024×64 canvas, per-row white noise box-blurred horizontally over ~8–24 px (smears along X, stays sharp across Y = a linear brush), two octaves, remapped to a **narrow 0.18–0.34** range — wide ranges look like dirt, narrow ranges look machined. `CanvasTexture`, `RepeatWrapping`, and **`colorSpace = NoColorSpace`** (roughness is linear data). Polar coordinates instead of X gives turned/spun aluminium. A few hundred bytes instead of 8–20 MB — and you can drive it from scroll progress, which a baked texture cannot do.
- **Albedo barely matters at `metalness: 1`** — colour becomes specular tint (F0), there is no diffuse lobe, and against near-black the object is essentially a mirror.
- **The premium read comes from: (1) env map highlight shape, (2) roughness breakup, (3) chamfers.** A 1–2 px bevel catching a specular line does more than any texture, and costs nothing.
- **If you do ship textures**, use `KTX2Loader` + basis transcoder — UASTC for normals, ETC1S for roughness/AO. The real win is VRAM: a 2K RGBA texture is 16 MB decoded vs ~4 MB as BC7, which is the difference between smooth and janky on a conference laptop.

---

## 6. Is Blender genuinely needed?

**Short answer: no, not for the animation — only as a repair tool, and only for models you should not have picked.**

### Exploding a separable model with zero Blender

`GLTFLoader` gives you a normal `Object3D` tree; glTF node names survive into `object.name`. If `traverse` finds 30 meshes, you never need Blender.

**The trap that wastes an afternoon**: `object.position` is in *parent* space, but explosion directions are naturally computed in *world* space. Downloaded CAD models almost always have nested transforms and a root rotation, so adding a world-space vector to a local-space position sends parts flying sideways. The fix is one method — `Object3D.attach()`, which reparents while preserving the world transform:

```js
const gltf = await new GLTFLoader().loadAsync('/drill_press_01.gltf');
gltf.scene.updateMatrixWorld(true);

const parts = [];
gltf.scene.traverse(o => { if (o.isMesh) parts.push(o); });

const root = new THREE.Group();
scene.add(root);
for (const p of parts) root.attach(p);   // flatten hierarchy, visual result identical
```

Cache home positions and compute directions:

```js
const assembly = new THREE.Box3().setFromObject(root);
const centre = assembly.getCenter(new THREE.Vector3());
const radius = assembly.getSize(new THREE.Vector3()).length() * 0.5;
const box = new THREE.Box3(), c = new THREE.Vector3();

for (const p of parts) {
  box.setFromObject(p); box.getCenter(c);
  const dir = c.clone().sub(centre);
  if (dir.lengthSq() < 1e-8) dir.set(0, 1, 0);     // part sitting on the centroid
  p.userData.home = p.position.clone();
  p.userData.dir  = dir.normalize();
  p.userData.dist = c.distanceTo(centre);          // drives stagger order
}
```

Stagger and drive from scroll:

```js
const smoothstep = (a, b, x) => {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

parts.sort((a, b) => b.userData.dist - a.userData.dist);   // outer shells peel first
const OVERLAP = 0.55;                                       // 0 = sequential, 1 = simultaneous
parts.forEach((p, i) => {
  const span = 1 / (parts.length * (1 - OVERLAP) + OVERLAP);
  p.userData.t0 = i * span * (1 - OVERLAP);
  p.userData.t1 = p.userData.t0 + span;
});

const SPREAD = radius * 1.6;
function setExplode(progress) {                             // 0..1 from scroll
  for (const p of parts) {
    const k = smoothstep(p.userData.t0, p.userData.t1, progress);
    p.position.copy(p.userData.home)
     .addScaledVector(p.userData.dir, k * SPREAD * (0.4 + 0.6 * p.userData.dist / radius));
  }
}
```

Three craft notes that matter more than the code:

- **Damp one scalar, not thirty positions.** `cur += (target - cur) * 0.08` on the scroll progress, then call `setExplode(cur)`. Per-part damping makes the assembly look gelatinous.
- **Axial beats radial.** Real engineering exploded views separate along shared axes. Snapping `dir` to the dominant axis (`new THREE.Vector3(0, 0, Math.sign(c.z - centre.z) || 1)`) reads as *engineering*; pure radial reads as *explosion*.
- ⚠️ **Animate node transforms, not mesh objects.** Poly Haven and Khronos assets share meshes across nodes, so moving a mesh moves every instance of it.

**Rotating a part about a sensible pivot** — a bolt unscrewing — also needs no Blender. Wrap it in a group placed at the pivot and `pivot.attach(bolt)`. You can synthesise any origin at runtime, which removes the usual "but I need to fix origins in Blender" objection.

### The one case code cannot fix

**A single merged mesh cannot be separated into semantic parts by any amount of Three.js code.** Geometry-island splitting (union-find over the index buffer after `BufferGeometryUtils.mergeVertices()`) is theoretically possible and practically a trap: **islands are not parts.** A booleaned housing is one island; a part with an internal cavity is two. You'd write ~100 lines to get fragments that correspond to nothing a human would call a part, then name them by hand anyway.

**Rule: if the model is one mesh, reject the model — do not repair it.**

### Checking separability before you commit

1. **[gltf.report](https://gltf.report/)** — drag the file in; full scene/mesh breakdown, client-side.
2. **CLI ground truth:**
   ```bash
   npm install --global @gltf-transform/cli
   gltf-transform inspect model.glb
   ```
   Thirty rows in the meshes table = separable. One row = walk away.
3. **[Babylon.js Sandbox](https://sandbox.babylonjs.com/)** — best for *semantic* checking; the Inspector tree is clickable and highlights parts in the viewport.
4. **[three.js editor](https://threejs.org/editor/)** — Outliner shows the node list, and you can rename and re-export GLB from here.
5. **On Sketchfab**, the info box's **Meshes** count, before downloading.

⚠️ **Do not use macOS Quick Look or Windows 3D Viewer** — they render beautifully and tell you nothing about structure.

### ⚠️ The commands that will silently destroy your model

This is the most important operational warning in this report.

- **`gltf-transform join`** — merges meshes. The exact inverse of what you need.
- **`gltf-transform flatten`** — collapses hierarchy, destroying semantic grouping.
- **`gltf-transform optimize`** — **the dangerous one, because it's the command everyone reaches for.** It runs `flatten` *and* `join` internally.
- **`gltfpack` with default flags** — also merges meshes and collapses the node tree. Use `gltfpack -i in.glb -o out.glb -kn -km -ke -cc` (`-kn` keeps named nodes, `-km` named materials, `-ke` extras). Note `-kn` only protects nodes that *are named* — so rename first.

Safe optimisation:
```bash
gltf-transform optimize in.glb out.glb --no-join --no-flatten \
  --compress meshopt --texture-compress webp
```
**Keep the pristine original in git; treat the compressed file as a build artifact.**

### What you can do without Blender

glTF-Transform's **SDK** (not the CLI) can rename nodes (`node.setName()`), delete them (`node.dispose()`), reparent them, and — usefully — **split a multi-primitive mesh into separate nodes**. That last one matters: exporters often split primitives by material, so a model showing "1 mesh" may actually be 1 mesh / 3 primitives (steel body, brass fittings, rubber seal) and *is* separable. Check before rejecting anything.

The three.js editor also does rename-and-re-export for free, in ten minutes, with no install.

### Minimum Blender workflow, honestly costed

If you do need it — most likely to rename unnamed CAD parts or split one irreplaceable merged model — you need about **eight operations**, not the application.

**Blender 5.2 LTS** (**VERIFIED** as current on blender.org), free, GPL, no restriction on what you make.

1. `File > Import > glTF 2.0`
2. **Outliner** (top-right) — the object list
3. **F2** — rename the hovered object. *The highest-value hour you'll spend*, because your animation code keys off `object.name`
4. **Tab** — edit mode
5. **L** / **Ctrl+L** — select linked geometry island
6. ⭐ **P > By Loose Parts** — the money operation; one object per disconnected island, often recovering the whole part list in one keystroke. (`P > By Material` is often the fastest first cut on machined models; `P > Selection` is the slow hand-picking path)
7. `Object > Set Origin > Origin to Geometry`
8. **Ctrl+A > All Transforms** — skipping this is the #1 cause of "why is my part moving diagonally"

Export: **glTF Binary (.glb)**, **+Y Up** on, Apply Modifiers on, Materials on, **compression OFF for the first export**.

**Ignore completely**: sculpting, rigging, weight painting, shader nodes, Cycles/EEVEE rendering, lighting, compositing, UV unwrapping, animation, physics, geometry nodes, particles. That's ~95% of Blender and ~100% of the tutorials you'll find. Search *"Blender separate by loose parts"*, not *"Blender beginner tutorial"* — the donut tutorial costs 15 hours and teaches nothing you need.

| Milestone | Hours |
|---|---|
| Navigation, selection, edit/object modal distinction | 1.5–2 |
| Outliner + renaming fluently | 0.5 |
| Separate by loose parts on a real messy model | 1–2 |
| Origins + apply transforms, and why | 0.5–1 |
| Export settings + the 2–3 failed exports you'll debug | 1–2 |
| **First correct part-separated .glb in your scene** | **4.5–7.5 h** |
| Second model | ~1 h |
| Third onward | 15–30 min |

**Honest summary: one focused working day.** Not a week, not an afternoon.

### Alternatives to Blender

| Tool | Cost | Conference-use licence | Part-separated glTF? |
|---|---|---|---|
| **three.js editor** | Free (MIT) | Unrestricted | Rename + re-export GLB. Cannot split a merged mesh |
| **glTF-Transform SDK** | Free (MIT) | Unrestricted | Rename, reparent, delete, split multi-primitive meshes |
| **FreeCAD** | Free (LGPL) | **Unrestricted** | ⭐ Imports STEP, exports GLB. The licence-clean STEP→glTF bridge |
| **CAD Assistant** (OpenCascade) | Free | Unrestricted | STEP→glTF preserving the assembly tree. Easiest GUI path |
| **Plasticity** | $149 one-off Indie | Commercial OK | ⭐ Best machined aesthetic (NURBS), exports STEP/OBJ — needs a conversion hop, and you'd be *modelling* |
| **Onshape** | Free / ~$1,500/yr | 🚫 Free tier = **public documents, non-commercial** | Exports GLB, parts individually |
| **Fusion Personal** | Free | 🚫 **Non-commercial, not for employment** | Not usable |
| **Spline** | Free (watermark) / $12+/mo | Paid OK | Exports glTF, objects separate. Stylised, not machined |
| **Womp** | Free / ~$10/mo | You own output | GLB export. Blobby — wrong register |

**The STEP route is worth knowing**: STEP assemblies are hierarchies of *named solids by construction*, so separation is guaranteed. FreeCAD or CAD Assistant converts to GLB free with no licence questions. Budget a `gltf-transform simplify` pass — CAD tessellation is enormous — but check your chamfers survive it.

### Verdict

**Do not learn Blender to build this.** The exploded view is ~60 lines of Three.js.

1. **Spend 30 minutes on model selection instead of tooling.** Check mesh counts before downloading. This eliminates the Blender question for most projects — and Poly Haven's function-named parts (§3.1) mean you get semantics for free.
2. **Verify with `gltf-transform inspect` or gltf.report** — ten seconds, the only ground truth.
3. **Separate nodes → write the code.** 2–3 hours including tuning, and the tuning is where quality comes from.
4. **One merged mesh → reject it**, go back to step 1.
5. **Only STEP available** → FreeCAD or CAD Assistant. Still no Blender.
6. **Only if a model is irreplaceable** → the one-day subset above.

**The one genuine reason to spend the day anyway**: it converts "I hope I can find a separable model" into "any model works". If this keynote is one of several 3D pieces, it pays back on the second project. For a one-off, model selection is the cheaper lever.

---

## 7. AI / generative 3D tools

**Verdict: no mesh-based AI 3D generator is good enough for this.** Not Meshy, Tripo, Rodin, Hunyuan or TRELLIS. The failure is structural, not a maturity gap.

All of them generate an implicit field (SDF/voxel/latent) and extract polygons via marching-cubes-class isosurface extraction. That pipeline has no awareness of joints, creases or edges. **A chamfer that should throw a hard specular line throws a smeared gradient instead — and studio lighting with sharp speculars is precisely the condition that makes this unmissable.** These tools look best in the soft ambient turntables on their own marketing pages, and worst in the lighting you have chosen.

Three failure modes, all of which your use case triggers:

1. **Output is one merged mesh** — single material slot ~90% of the time. Per §6, that cannot be exploded. **This alone disqualifies AI generation for the hero asset.**
2. **Lighting is baked into textures**, so you get double-lighting under a real env map. TripoSR is the cautionary example — it bakes lighting directly into output colour.
3. **Blobby topology with no crisp bevels.**

### The tools

| Tool | Cost | Output licence | Assessment |
|---|---|---|---|
| **Meshy 7** | Free · **Pro $20/mo** | ⚠️ **Free = CC BY 4.0 *and assets are public*** — anyone can find and resell them. Paid = full private ownership | Best-in-class *texturing* (v7 retrained with "style, lighting and background removed", so albedo genuinely behaves under an HDRI). ⚠️ **Meshy embeds custom split normals in GLB exports** to fake smoothness the topology lacks — import that into Three.js and you get blotchy speculars you'll chase for an hour. Clear them on import. 30–45 min Blender cleanup per asset |
| **Tripo 3.0/3.1** | Free · **Pro $19.90/mo**; API 1 credit = $0.01 (~$0.83/generation) | ⚠️ Free = CC BY 4.0 + public. Paid = full rights | **Best mainstream part option** — genuine *semantic* part segmentation as an API op (~$0.40/model). Tripo is VAST-AI-Research, authors of HoloPart, so this is plausibly real amodal completion. Better mechanical geometry than Meshy, native quad output; textures are the weak side. Typical audit: 50–200 non-manifold edges, **inverted normals on interior cavities** — vicious for exploded views, because pulling parts apart reveals black inverted faces |
| **Rodin / Hyper3D** | Free · Creator **$30/mo** · Business $120/mo | ✅ **All plans grant full commercial rights** — cleanest licence of the commercial three | Strongest hard-surface generator; native quad topology. ⭐ Ships **"BANG to Parts"**, productised from the **SIGGRAPH 2025 Best Paper** *"BANG: Dividing 3D Assets via Generative Exploded Dynamics"* — a paper literally about your use case. Code and weights were never released, so Rodin is the only way to use it. Limits: 5 explosion frames, "precise control over the exact number of parts can be challenging" |
| **TRELLIS / TRELLIS.2** (Microsoft) | Free | ✅ **MIT, code and weights** — no restrictions | Strongest open geometry model. O-Voxel handles **open surfaces, thin panels and grilles** instead of ballooning them — relevant for rack faces and vents. ⚠️ Manifoldness explicitly not guaranteed; no normal map in output. Optional deps `nvdiffrast`/`nvdiffrec` are NVIDIA non-commercial — avoid that render path |
| **Hi3DGen** (ByteDance) | Free | ✅ MIT code + weights | Best fine mechanical detail among open models — panel lines, rivets, seams. Geometry only, no textures, still one merged mesh |
| **TripoSG** | Free | ✅ MIT | Watertight manifolds, good silhouettes. Its advantage over Hunyuan isn't quality — **it's that MIT means you can legally show it in Europe** |
| 🚫 **Hunyuan3D** (all versions) | Free weights | 🚫 **EU/UK/S.Korea excluded; §5(c) covers Output and display** | Technically excellent — Hunyuan3D-Part supports **up to 50 parts**, each decoded as a complete SDF volume with reconstructed interiors, the strongest open part decomposition that exists. **All unusable from Europe.** Renting a US GPU does not help; *display* is what's prohibited |
| 🚫 **Stability SF3D / SPAR3D** | Free | 🚫 Licence **terminates above $1M aggregated revenue** | Notable for an explicit **delighting** step and the only real **quad remesh** option. But a generation behind, and the licence blocks employer-branded use |
| 🚫 **Luma Genie** | — | — | **Dead.** lumalabs.ai lists no 3D product; `/genie` no longer serves an app; no 3D endpoint in any SDK. Luma pivoted to video. Every "Genie Review 2026" page is AI-spun affiliate content |
| 🚫 **Sparc3D** | — | 🚫 **No LICENSE file = all rights reserved** | Real NeurIPS paper, but the repo is a README with no code and no checkpoints. Team shipped the paid SaaS Hitem3D instead |
| 🚫 **NVIDIA Edify 3D** | — | — | Withdrawn as a NIM preview June 2025; Shutterstock's version is enterprise-only |
| 🚫 **CSM.ai** | — | — | Acquired by Google, closed January 2026 |

### Part-aware generation — the exploded-view question

This is the requirement that eliminates most of the field. The research splits cleanly, and **only one family survives an exploded view**:

- **Family A — generative / amodal.** Each part is decoded as **its own SDF volume**. Parts are closed watertight solids by construction, because they were never *cut* out of anything. → PartCrafter, X-Part, HoloPart, PartPacker, OmniPart, AutoPartGen.
- **Family B — segmentation / cutting.** Face-labelling over an existing surface, then split by label. **Every cut leaves an open boundary loop.** Explode it and you're looking inside a hollow paper shell with backface artefacts and light leaking through. → PartField, SAMPart3D, P3-SAM, and most "split" buttons.

**The honest second-order point, which matters more than it sounds:** in Family A the interiors are closed but **invented**. The surface revealed when you pull a bolt out of a bracket is the back of a separately-hallucinated bolt-shaped blob sitting in a closed-over recess. It renders solid. **It is not a threaded hole, and it is mechanically meaningless.** For a talk making a technical-credibility claim, that is a real problem.

| Project | Licence | Verdict |
|---|---|---|
| ⭐ **PartCrafter** ([repo](https://github.com/wgsxm/PartCrafter)) | **MIT** | Try first. 8GB VRAM, free, local, up to 8 parts, genuine **separate mesh files**. Geometry only, no textures; parts interpenetrate slightly |
| **HoloPart**, **OmniPart** | MIT | Amodal part completion; Family-B-fixed-by-Family-A |
| 🚫 **PartPacker, PartField, AutoPartGen** | NVIDIA / FAIR **non-commercial** | Licence blocker |
| 🚫 **BANG** | Never released | Rodin product only |
| 🚫 **Hunyuan3D-Part** | Tencent | EU/UK excluded |

**Generic mesh segmentation as a post-process on a merged AI mesh: no.** It labels faces, so splitting leaves open loops, and auto-capping a non-planar boundary reliably isn't solvable. And it's all trained on Objaverse-family data — characters, creatures, furniture. **A card out of a rack or a bolt out of a bracket is squarely out of distribution.**

Worth one mention: **Meshy's Auto Split** was built for *3D printing*, so it's the one tool that documents **watertight auto-capped cuts**. Flat caps aren't modelled interiors — but under studio lighting a flat cap reads as a **solid cross-section**, which is arguably closer to a proper technical exploded view than a hallucinated interior. Killer constraint: untextured draft models only.

### CAD-native — the honest AI answer for mechanical parts

The industry has converged on **"text-to-code-to-CAD"** rather than text-to-CAD: the LLM writes *parametric code*, and a real kernel makes the geometry.

⭐ **LLM → build123d / CadQuery via MCP** — [build123d-mcp](https://github.com/pzfreo/build123d-mcp). Free, Apache-2.0/MIT, OCCT kernel, exports **STEP, GLB/glTF, STL, SVG, DXF**. Output is *your own code* — **zero licence encumbrance**, no account. On the public CADGenBench leaderboard (June 2026), adding `build123d-mcp` raised the same model's score from **0.360 → 0.457** and CAD validity from **88% → 100%**; the MCP loop is why — the agent renders, measures with OCCT, spots its mistake, fixes it.

**Why this fits your site**: every dimension is a knob, every part is a named object exportable as a separate glTF node, re-runs are deterministic, and fillets are *real B-rep fillets* so studio-lit speculars are exactly right. **Exploded views become a parameter sweep.** Cost: zero plus tokens. And it slots straight into the Claude Code workflow you already run. **This is the single highest-leverage recommendation in this section.**

**Zoo.dev** — <https://zoo.dev>. True B-Rep, exports **STEP, glTF, OBJ, STL**. Free (~20–40 credits/mo) · Plus $20/mo · Pro $99/mo. T&Cs: you **own all right, title and interest** in Inputs and Outputs — clean. Candid read: *"For simple to moderate parts, the results are genuinely useful as starting points. For complex parts, the results range from rough to wrong."* A bracket, a bolt, a rack upright, a plate with a hole pattern — yes. A full server chassis in one prompt — no. Assembly Mates are still roadmap, which for you is arguably better: you get separate solid bodies you position yourself, exactly what an exploded view wants.

**Sloyd.ai** — the one mesh-service outlier: parametric/procedural **template** generation with sliders, not diffusion. Structurally sidesteps every failure mode above — clean quad topology, deterministic UVs, **genuine sharp mechanical edges**, no cleanup pass. ⚠️ Guest tier is **personal use only**; Plus $15/mo for commercial. Trade-off: controllable variations of a template library, not arbitrary novel objects.

**Ruled out**: Adobe Project Neo (stylised flat-vector SDF, no fillets), Fusion Generative Design (organic topology-optimised — the opposite of machined), Kaedim (enterprise-only, $1,000+/mo), CADmium (dead). **Substance 3D** generates *materials, not geometry* — but genuinely worth considering as the anodised-aluminium layer over CAD geometry, since that's where speculars are won.

### Procedural vs AI: the verdict

**Procedural Three.js geometry is clearly better for this use case — not as a fallback, as the correct answer.**

1. **Exploded views are solved procedurally and unsolved in AI.** Build a rack from `BoxGeometry` + CSG and every part is already a named `Object3D` with a known pivot and closed geometry. The exploded view is `part.position.lerp(...)` driven by scroll.
2. **Studio lighting is the specific thing that punishes generated meshes.** A real bevel on `RoundedBoxGeometry` or `ExtrudeGeometry` with `bevelEnabled` gives a clean controllable specular line. You'd be paying money and cleanup time to buy a worse result than the primitive.
3. **No generated albedo means no baked lighting, full stop.** Meshy's delighting is best-in-field and still only removes *low-frequency* illumination.
4. **Your subjects are exactly what procedural is best at.** Racks, boards and towers are repetitive, modular, array-structured — the ideal `InstancedMesh` case, one draw call for 10,000 units. They are simultaneously what generators are *worst* at: out-of-distribution against Objaverse, with thin rails and grille slots that get fused or dropped.
5. **Procedural geometry is parametric, so it animates.** Your lattice can *grow* and *fail*. A static asset cannot.
6. **Weight.** A single generated GLB is 40–80K triangles with 4K textures; textures are 70–90% of glTF weight. Procedural geometry ships as *code*, weighs kilobytes, needs no Draco, no atlasing, no LOD swapping.

**Honest counter-arguments:** organic, irregular, weathered one-off hero objects are where procedural loses. And **CSG is not free** — `three-bvh-csg` requires two-manifold watertight input and can still produce not-quite-manifold output on numerical corner cases, so **do CSG at build time, not runtime** — bake to glTF in a Node script. Also, "procedural" is not automatically fast: generate at max parameters once and hide instances with zero-scale matrices rather than rebuilding buffers per scroll frame.

---

## 8. Recommended shortlist

| Need | Asset | Licence | Link |
|---|---|---|---|
| **Hero exploded view** (CC0, named parts) | `drill_press_01` — 13 named parts incl. `_gear_a/b`, `_belt` | **CC0** | [gltf](https://dl.polyhaven.org/file/ph-assets/Models/gltf/1k/drill_press_01/drill_press_01_1k.gltf) |
| **Small legible mechanism** | `vintage_hand_drill` — `_cog1`, `_cog2`, `_crank`, `_head` | **CC0** | polyhaven.com/a/vintage_hand_drill |
| **Complex CAD assembly** | T-FLEX "Gearbox (Propeller Turbine)" | **CC BY** — credit | [Sketchfab](https://sketchfab.com/3d-models/9c5f775f4c4b447496c9846ce7638b4b) |
| **Machined watch, 13 named parts** | `ChronographWatch` | **CC BY 4.0** — credit | [GLB](https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/ChronographWatch/glTF-Binary/ChronographWatch.glb) |
| **Citadel of towers** | `modular_fort_01` — 22 named kit pieces | **CC0** | [gltf](https://dl.polyhaven.org/file/ph-assets/Models/gltf/1k/modular_fort_01/modular_fort_01_1k.gltf) |
| **Conduits / pipeline** | `modular_pipes` — **106** named pipe segments | **CC0** | polyhaven.com/a/modular_pipes |
| **Pipeline stages** | Kenney **Factory Kit 3.0** — `conveyor-*`, `cog-a…e` | **CC0** | [ZIP](https://kenney.nl/media/pages/assets/factory-kit/edaac9d4f6-1777639602/kenney_factory-kit_3.0.zip) |
| **Studio lighting** | `monochrome_studio_02` 1k .hdr — dark ceiling, rectangular softboxes, neutral | **CC0** | [.hdr, 1.56 MB](https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/monochrome_studio_02_1k.hdr) |
| **Machined metal** | ambientCG `Metal009` (brushed steel), `Metal046A` (black anodised), `Metal051A` (brushed circular / CNC) | **CC0** | `https://ambientcg.com/get?file=Metal009_2K-JPG.zip` |
| **Bespoke mechanical part** | LLM → build123d via `build123d-mcp` | Apache-2.0/MIT — your own code | [repo](https://github.com/pzfreo/build123d-mcp) |

### The build recipe

1. **Start procedural.** Copy `RoomEnvironment.js` in, blacken the room shell to `#0f100f`, keep the white emissive rectangles. Dark `MeshPhysicalMaterial`, `metalness: 1`, `color ≈ #2a2d30`, canvas-generated streak roughness map, `anisotropy: 0.6–0.9`, beveled geometry, **`NeutralToneMapping`**.
2. **Vendor `monochrome_studio_02_1k.hdr`** into the repo as `scene.environment` only, background flat `#0f100f`, tuned with `environmentIntensity` / `environmentRotation`. Never hot-link the CDN on stage.
3. **Mint accents on separate emissive geometry + `UnrealBloomPass`** — never baked into the metal material.
4. **One or two authored assets** for the hero exploded moment: `drill_press_01` for CC0-clean, T-FLEX gearbox for CAD complexity.
5. **Racks, lattices, graphs and control loops procedurally** with `InstancedMesh`. CSG baked at build time, never at runtime.

### Attribution slide

Only three entries need one: **ChronographWatch** (CC BY 4.0 — Darmstadt Graphics Group, original by graphiccompressor), the **T-FLEX gearbox** (CC BY), and any other Sketchfab CC-BY model. Everything else on the shortlist is CC0. One credits slide clears the deck.

### Hard avoids

**Khronos CAD models** (no licence grant, dropped from the maintained repo) · **DamagedHelmet** (CC BY-NC ancestor) · **Sponza** (CryEngine licence) · **nidorx/matcaps** (no licence) · **Hunyuan3D** (EU/UK excluded, covers output *and display*) · **Stability SF3D/SPAR3D** (>$1M revenue terminates) · **Meshy/Tripo free tiers** (CC BY + assets made public) · **GrabCAD** (non-commercial by default) · **McMaster-Carr** (licence unclear) · **FreePBR / Poliigon / Adobe Substance** textures · **NoEmotion HDRs** (ND) · any Sketchfab **`nd`** licence (NoDerivs forbids exploded views outright).

And operationally: **never run `gltf-transform optimize` or bare `gltfpack`** on any assembly you intend to explode.
