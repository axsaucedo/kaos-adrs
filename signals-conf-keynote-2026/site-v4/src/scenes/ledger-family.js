// Ledger family generator: data as physical evidence. One scene per config,
// but each config picks its own layout (columns, rows, matrix), camera move,
// accent logic and channel rhythm - the anti-monotony levers. Thirty-six
// scenes sharing one visual grammar must not share one rhythm.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { channelGroup, eases, clamp01 } from '../core/motion.js';
import { family } from '../core/families.js';
import { lightProps } from '../core/lightcraft.js';

const FOV = 38;

function fitScale(extentY, extentX, closestZ, margin = 0.86, lift = 0) {
  // lift: unscaled world units the camera travels vertically (the rise
  // move). The composition scale shrinks, the camera travel does not, so
  // the lift comes off the available half-height before fitting.
  const halfH = closestZ * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * margin - lift;
  const halfW = (halfH + lift) * (innerWidth / innerHeight);
  return Math.min(1, halfH / Math.max(extentY, 0.001), halfW / Math.max(extentX, 0.001));
}

// cfg: { id, layout, data, accent(i,row)->color|null, unit, gap,
//        camera: {move:'dolly'|'track'|'orbit'|'rise', travel, lag},
//        rhythm: {window, lag, perItem}, tilt }
export function makeLedgerScene(cfg) {
  let group, mesh, items, channels, fam, gobo;

  return {
    id: cfg.id,
    // Within the ledger block the scenes are chapters of one evidence
    // ledger; full dips between them read as seven cold restarts (and the
    // entries as sprites failing to load). Shallow dip inside the block.
    dipFloor: 0.35,

    build(ctx) {
      fam = family('ledger', ctx.renderer);
      this.gradeProfile = fam.grade;
      group = new THREE.Group();
      ctx.root.add(group);

      const unit = cfg.unit ?? 0.4;
      const gap = cfg.gap ?? 0.16;
      const step = unit + gap;
      items = [];

      // Expand the layout into item seats with per-item build windows.
      const seat = (x, y, win, color) => items.push({ x, y, win, color });
      const steel = new THREE.Color('#8b9096');

      if (cfg.layout === 'bars') {
        // Solid slab per column, height animated: same data grammar, a
        // different physical object than the cube stacks. Anti-monotony.
        const n = cfg.data.length;
        const maxV = Math.max(...cfg.data);
        cfg.data.forEach((v, col) => {
          const a = (col / n) * (cfg.rhythm?.perItem ?? 0.6);
          items.push({
            x: (col - (n - 1) / 2) * step * 1.4,
            y: 0, h: v * step * 0.5, base: -(maxV * step) / 4,
            win: [a, Math.min(a + 0.38, 1)],
            color: cfg.accent?.(col, 0) ?? steel, bar: true,
          });
        });
      } else if (cfg.layout === 'columns') {
        const n = cfg.data.length;
        const maxV = Math.max(...cfg.data);
        cfg.data.forEach((v, col) => {
          const rows = Math.max(1, Math.round(v));
          for (let r = 0; r < rows; r++) {
            const a = (col / n) * (cfg.rhythm?.perItem ?? 0.65) + (r / rows) * 0.22;
            seat((col - (n - 1) / 2) * step, r * step - (maxV * step) / 2,
              [a, Math.min(a + 0.3, 1)], cfg.accent?.(col, r) ?? steel);
          }
        });
      } else if (cfg.layout === 'rows') {
        const n = cfg.data.length;
        const maxV = Math.max(...cfg.data);
        cfg.data.forEach((v, row) => {
          const cells = Math.max(1, Math.round(v));
          for (let c = 0; c < cells; c++) {
            const a = (row / n) * 0.45 + (c / cells) * (cfg.rhythm?.perItem ?? 0.4);
            seat(c * step - (maxV * step) / 2, ((n - 1) / 2 - row) * step * 1.6,
              [a, Math.min(a + 0.32, 1)], cfg.accent?.(row, c) ?? steel);
          }
        });
      } else if (cfg.layout === 'stack') {
        // Inverted tower: slab i rests on slab i-1, widths from the data,
        // the whole structure balanced on the founding unit at the bottom.
        // A single object whose silhouette carries the value - the ledger
        // family's escape from cubes-in-a-grid (contact-sheet finding:
        // the repetition was in the FORM, not the lighting).
        const n = cfg.data.length;
        cfg.data.forEach((v, i) => {
          const a = (i / n) * (cfg.rhythm?.perItem ?? 0.7);
          items.push({
            x: 0, y: (i - (n - 1) / 2) * step * 0.85,
            win: [a, Math.min(a + 0.35, 1)],
            color: cfg.accent?.(i, 0) ?? steel, slab: true,
            sx: Math.max(v, 1) * 1.1,
          });
        });
      } else if (cfg.layout === 'ladder') {
        // A ladder is vertical, ordered, and about what sits above what -
        // nothing like a bar chart. Two rails climb first, then the rungs
        // land bottom-up. The accent is occupancy: it stops where reality
        // stops while the structure keeps rising above it, so the argument
        // (levels exist that nobody has reached) is the silhouette itself.
        const n = cfg.data.length;
        const spacing = step * 1.7;
        const rungW = step * 4.2;
        const railH = (n - 1) * spacing + step * 2.0;
        for (const sxSign of [-1, 1]) {
          items.push({ x: sxSign * (rungW / 2), y: 0, win: [0.02, 0.28],
            color: steel, slab: true, rail: true, sx: 0.55, sy: railH / unit });
        }
        cfg.data.forEach((v, i) => {
          const a = 0.2 + (i / n) * (cfg.rhythm?.perItem ?? 0.6);
          items.push({ x: 0, y: (i - (n - 1) / 2) * spacing,
            win: [a, Math.min(a + 0.28, 1)],
            color: cfg.accent?.(i, 0) ?? steel, slab: true,
            sx: rungW / unit, sy: 0.62 });
        });
      } else if (cfg.layout === 'field') {
        // A count of failures drawn as ABSENCE. The field is everything
        // existing telemetry does see; the holes are the incidents, present
        // on the slide only as missing matter, rimmed in accent where the
        // field borders what it cannot see. Mass accumulating says volume;
        // holes in a field say blindness, which is the scene's point.
        const { rows, cols, holes } = cfg.field;
        const inHole = (r, c) => holes.some(([r0, c0, h, w]) =>
          r >= r0 && r < r0 + h && c >= c0 && c < c0 + w);
        const dim = new THREE.Color('#4a4e52');
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          if (inHole(r, c)) continue;
          const rim = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dr, dc]) => {
            const rr = r + dr, cc = c + dc;
            return rr >= 0 && rr < rows && cc >= 0 && cc < cols && inHole(rr, cc);
          });
          // The field lays in first; the rims light late, so the holes read
          // as a reveal rather than as cells that failed to load.
          const a = (c / cols) * 0.35 + (r / rows) * 0.18 + (rim ? 0.32 : 0);
          seat((c - (cols - 1) / 2) * step, ((rows - 1) / 2 - r) * step,
            [a, Math.min(a + 0.28, 1)], rim ? (cfg.accent?.(r, c) ?? dim) : dim);
        }
      } else if (cfg.layout === 'matrix') {
        const rows = cfg.data.length, cols = cfg.data[0].length;
        cfg.data.forEach((line, r) => line.forEach((v, c) => {
          if (!v) return;
          const a = (r / rows) * 0.4 + (c / cols) * 0.35;
          seat((c - (cols - 1) / 2) * step * 1.9, ((rows - 1) / 2 - r) * step * 1.6,
            [a, Math.min(a + 0.35, 1)], cfg.accent?.(r, c) ?? steel);
        }));
      }

      // Computed frustum fit against FINAL extent at the camera's closest z.
      const xs = items.map((i) => Math.abs(i.x) + (i.slab ? (i.sx * unit) / 2 : 0));
      const ys = items.map((i) => (i.bar ? Math.abs(i.base) + i.h
        : Math.abs(i.y) + (i.sy ? (i.sy * unit) / 2 : 0)));
      const camTravel = cfg.camera?.travel ?? 1.4;
      const closest = 12 - (cfg.camera?.move === 'dolly' ? camTravel : 0);
      const lift = cfg.camera?.move === 'rise' ? camTravel * 0.8 : 0;
      const s = fitScale(Math.max(...ys) + unit, Math.max(...xs) + unit, closest, 0.86, lift);
      group.scale.setScalar(s);

      // Bevelled units so the studio environment has edges to catch - the
      // flat BoxGeometry default is why the family floor read unlit next to
      // the material study.
      const geo = new RoundedBoxGeometry(unit, unit, unit, 3, unit * 0.14);
      const mat = new THREE.MeshStandardMaterial({
        color: 0xffffff, metalness: 0.65, roughness: 0.3, envMap: fam.env,
        envMapIntensity: 1.35,
      });
      mesh = new THREE.InstancedMesh(geo, mat, items.length);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      const d = new THREE.Object3D();
      items.forEach((it, i) => {
        mesh.setColorAt(i, it.color);
        d.position.set(it.x, it.y, 0); d.scale.setScalar(0.001); d.updateMatrix();
        mesh.setMatrixAt(i, d.matrix);
      });
      mesh.instanceColor.needsUpdate = true;
      group.add(mesh);
      group.rotation.x = cfg.tilt ?? 0.06;

      // Grounding + rear glow, scaled with the composition. Cool tint for
      // the ledger family (the hero's warm pool belongs to artifact).
      const ext = Math.max(...xs) + unit;
      // Glow: every ledger scene MUST differ here. The dress rehearsal found
      // seven scenes sharing one identical blue radial glow, which read as one
      // slide repeated; cfg.glow varies tint, seat, size and level per scene.
      const glow = cfg.glow ?? {};
      gobo = lightProps(ctx.root, {
        shadowY: (-(Math.max(...ys) + unit) - 0.35) * s,
        shadowSize: ext * 2.6 * s,
        goboTint: glow.tint ?? {
          inner: 'rgba(150, 220, 255, 0.42)', outer: 'rgba(120, 200, 235, 0.12)',
        },
        goboSize: glow.size ?? [11, 11],
        goboPos: glow.pos ?? [0, 0.4, -6],
        goboOpacity: glow.opacity ?? 0.34,
      });

      channels = channelGroup({
        build: { window: cfg.rhythm?.window ?? [0.08, 0.68], ease: 'linear',
                 lag: cfg.rhythm?.lag ?? 0.1, travel: 1 },
        cam:   { window: [0.0, 1.0], ease: 'sineInOut',
                 lag: cfg.camera?.lag ?? 0.3, travel: camTravel },
        drift: { window: [0.0, 1.0], ease: 'smootherstep', lag: 0.52, travel: 0.3 },
      });
    },

    update(p, dt, ctx) {
      channels.setProgress(p);
      channels.tick(dt);
      const b = channels.v('build');
      const d = new THREE.Object3D();
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const t = eases.smootherstep(clamp01((b - it.win[0]) / (it.win[1] - it.win[0])));
        if (it.bar) {
          // Slab bar: height grows from its baseline.
          const h = 0.001 + it.h * t;
          d.position.set(it.x, it.base + h / 2, 0);
          d.scale.set(1.15, h / (cfg.unit ?? 0.4), 1.15);
        } else if (it.slab) {
          // Slab: grows outward from its centreline as it lands. Rails
          // (ladder sides) grow along y instead; a rung or tower slab may
          // carry its own thickness in sy.
          d.position.set(it.x, it.y, -(1 - t) * 0.9);
          if (it.rail) d.scale.set(it.sx, 0.001 + it.sy * t, 1.4);
          else d.scale.set(0.001 + it.sx * t, it.sy ?? 1.05, 1.4);
        } else {
          // Enter from depth, not from below: a vertical enter offset walks
          // straight out of the frustum on tall layouts.
          d.position.set(it.x, it.y, -(1 - t) * 0.9);
          d.scale.setScalar(0.001 + t * 0.999);
        }
        d.updateMatrix();
        mesh.setMatrixAt(i, d.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;

      const cam = channels.v('cam');
      const move = cfg.camera?.move ?? 'dolly';
      ctx.camera.position.z = move === 'dolly' ? 12 - cam : 12;
      ctx.camera.position.x = move === 'track' ? cam - (cfg.camera.travel ?? 1.4) / 2 : 0;
      if (move === 'orbit') group.rotation.y = -0.2 + cam * 0.35;
      if (move === 'rise') ctx.camera.position.y = -0.4 + cam * 0.8;
      group.rotation.z = (channels.v('drift') - 0.15) * 0.05;
      // Constant slow yaw so the env highlights travel across the bevels.
      if ((cfg.camera?.move ?? 'dolly') !== 'orbit') {
        group.rotation.y = -0.12 + channels.v('drift') * 0.24;
      }
      group.position.x = ctx.pointerX.tap('wobble').value * 0.2;
      gobo.position.x = gobo.userData.home.x + ctx.pointerX.tap('wobble').value * 2.4;
      gobo.position.y = gobo.userData.home.y - ctx.pointerY.tap('wobble').value * 1.4;
    },

    dispose() {
      mesh.geometry.dispose();
      mesh.material.dispose();
    },
  };
}
