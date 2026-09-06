// Post stack: one EffectComposer, one custom Grade effect. Each scene
// declares a grade profile (tint, tint strength, contrast, vignette, lift)
// and profiles cross-blend as a weighted stack between scenes, so sections
// are graded like scenes in a film instead of all looking the same.

import * as THREE from 'three';
import { EffectComposer, RenderPass, EffectPass, Effect, BlendFunction, ToneMappingEffect, ToneMappingMode } from 'postprocessing';

// The grade is authored in DISPLAY space (lift and a 0.5-pivot contrast are
// perceptual controls), but postprocessing buffers are linear. Convert in,
// grade, convert back out; the final pass encodes once. Doing these ops on
// linear values crushes shadows (contrast pivot 0.5 linear is ~73% grey).
const fragment = /* glsl */ `
uniform vec3 tint;
uniform float tintStrength;
uniform float contrast;
uniform float vignette;
uniform float lift;

vec3 l2s(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}
vec3 s2l(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 c = l2s(clamp(inputColor.rgb, 0.0, 1.0));
  // lift the blacks slightly (film feel), then contrast around mid grey
  c = c + lift * (1.0 - c);
  c = (c - 0.5) * contrast + 0.5;
  // tint via soft-light-ish mix
  c = mix(c, c * tint * 2.0, tintStrength);
  // vignette
  float d = distance(uv, vec2(0.5));
  c *= 1.0 - vignette * smoothstep(0.35, 0.85, d);
  outputColor = vec4(s2l(clamp(c, 0.0, 1.0)), inputColor.a);
}
`;

export class GradeEffect extends Effect {
  constructor() {
    super('GradeEffect', fragment, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map([
        ['tint', new THREE.Uniform(new THREE.Color(1, 1, 1))],
        ['tintStrength', new THREE.Uniform(0)],
        ['contrast', new THREE.Uniform(1)],
        ['vignette', new THREE.Uniform(0)],
        ['lift', new THREE.Uniform(0)],
      ]),
    });
  }
}

export const NEUTRAL_GRADE = {
  tint: new THREE.Color('#ffffff'),
  tintStrength: 0,
  contrast: 1.0,
  vignette: 0.15,
  lift: 0.0,
};

export function createPost(renderer, scene, camera) {
  // HalfFloat buffers keep the whole chain linear until the final pass
  // encodes once. The default UnsignedByte path double-encodes sRGB with
  // three's modern color management and washes the frame grey.
  const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType });
  const renderPass = new RenderPass(scene, camera);
  const grade = new GradeEffect();
  // Render targets skip renderer.toneMapping, so ACES is applied here over
  // the linear buffer, before the grade.
  const tone = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC });
  const gradePass = new EffectPass(camera, tone, grade);
  composer.addPass(renderPass);
  composer.addPass(gradePass);

  const scratch = new THREE.Color();

  return {
    composer,
    renderPass,
    // entries: [{ profile, weight }] - weighted blend of scene grades
    blendGrades(entries) {
      let tw = 0;
      const tint = scratch.setRGB(0, 0, 0);
      let ts = 0, contrast = 0, vignette = 0, lift = 0;
      for (const { profile, weight } of entries) {
        if (weight <= 0) continue;
        tw += weight;
        tint.r += profile.tint.r * weight;
        tint.g += profile.tint.g * weight;
        tint.b += profile.tint.b * weight;
        ts += profile.tintStrength * weight;
        contrast += profile.contrast * weight;
        vignette += profile.vignette * weight;
        lift += profile.lift * weight;
      }
      if (tw <= 0) { entries = [{ profile: NEUTRAL_GRADE, weight: 1 }]; tw = 1;
        tint.copy(NEUTRAL_GRADE.tint); ts = 0; contrast = 1; vignette = 0.15; lift = 0; }
      const u = grade.uniforms;
      u.get('tint').value.setRGB(tint.r / tw, tint.g / tw, tint.b / tw);
      u.get('tintStrength').value = ts / tw;
      u.get('contrast').value = contrast / tw;
      u.get('vignette').value = vignette / tw;
      u.get('lift').value = lift / tw;
    },
  };
}
