// Shared light-catching props: the cheap tricks that make a scene look lit
// rather than shaded. Promoted from the hero scene when the family floor
// was raised - every family default gets these, bespoke scenes tune them.

import * as THREE from 'three';

export function contactShadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx2 = c.getContext('2d');
  const g = ctx2.createRadialGradient(128, 128, 8, 128, 128, 120);
  g.addColorStop(0, 'rgba(0,0,0,0.55)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx2.fillStyle = g;
  ctx2.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

export function goboTexture(inner, outer) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g2d = c.getContext('2d');
  const grad = g2d.createRadialGradient(128, 128, 6, 128, 128, 126);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.5, outer);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g2d.fillStyle = grad;
  g2d.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Ground ellipse + rear glow, parented to root. Returns the gobo mesh so the
// scene can wobble it (depth layering: it should trail the cursor).
export function lightProps(root, {
  shadowY = -0.6, shadowSize = 6, goboTint,
  // Anti-same-ness levers (dress rehearsal: seven ledger scenes shared one
  // identical glow). Size may be [w,h] for an elliptical wash.
  goboSize = [11, 11], goboPos = [0, 0.4, -6], goboOpacity = 0.5,
} = {}) {
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(shadowSize, shadowSize),
    new THREE.MeshBasicMaterial({
      map: contactShadowTexture(), transparent: true, depthWrite: false,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = shadowY;
  root.add(shadow);

  const size = Array.isArray(goboSize) ? goboSize : [goboSize, goboSize];
  const gobo = new THREE.Mesh(
    new THREE.PlaneGeometry(size[0], size[1]),
    new THREE.MeshBasicMaterial({
      map: goboTexture(goboTint.inner, goboTint.outer),
      transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, opacity: goboOpacity,
    })
  );
  gobo.position.set(...goboPos);
  // Scenes wobble the gobo around its seat, not around the origin.
  gobo.userData.home = new THREE.Vector3(...goboPos);
  root.add(gobo);
  return gobo;
}
