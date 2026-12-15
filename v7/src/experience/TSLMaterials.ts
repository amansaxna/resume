import * as THREE from 'three/webgpu';
import {
  color,
  cos,
  dot,
  float,
  length,
  mix,
  normalView,
  positionLocal,
  positionViewDirection,
  pow,
  sin,
  smoothstep,
  time,
  uv,
} from 'three/tsl';

/**
 * TSL (Three.js Shading Language) Node Materials for WebGPURenderer & WebGL2 Node Backend,
 * with clean standard-material fallbacks if classic WebGLRenderer is active.
 * Zero legacy ShaderMaterial strings are used.
 */

export function createTSLStarfieldMaterial(supportsNodes: boolean): THREE.Material {
  if (!supportsNodes) {
    return new THREE.PointsMaterial({
      color: 0xdff6f8,
      size: 0.14,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
  }

  const mat = new THREE.PointsNodeMaterial({
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const phase = positionLocal.x.mul(0.37).add(positionLocal.y.mul(0.53)).add(positionLocal.z.mul(0.19));
  const twinkle = sin(time.mul(1.8).add(phase)).mul(0.32).add(0.68);
  const hueMix = sin(phase.mul(1.7)).mul(0.5).add(0.5);

  const cTeal = color(0x7ef3ef);
  const cUltraviolet = color(0xa5a4ff);
  const cWarm = color(0xf8fafc);

  const starTint = mix(mix(cTeal, cUltraviolet, hueMix), cWarm, float(0.48));
  mat.colorNode = starTint.mul(twinkle);
  mat.opacityNode = twinkle.mul(0.88);
  mat.sizeNode = float(0.16).mul(twinkle.add(0.35));
  return mat;
}

export function createTSLNebulaMaterial(hexPrimary: number, hexSecondary: number, supportsNodes: boolean): THREE.Material {
  if (!supportsNodes) {
    return new THREE.MeshBasicMaterial({
      color: hexPrimary,
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
  }

  const mat = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const centered = uv().sub(0.5).mul(2.0);
  const radial = float(1.0).sub(smoothstep(float(0.0), float(1.0), length(centered)));
  const waveA = sin(uv().x.mul(7.0).add(time.mul(0.28))).mul(0.5).add(0.5);
  const waveB = cos(uv().y.mul(5.5).sub(time.mul(0.22))).mul(0.5).add(0.5);
  const cloud = waveA.mul(waveB);

  mat.colorNode = mix(color(hexPrimary), color(hexSecondary), cloud);
  mat.opacityNode = pow(radial, float(2.2)).mul(cloud.mul(0.18).add(0.05));
  return mat;
}

export function createTSLAtmosphereMaterial(hexAtmo: number, supportsNodes: boolean): THREE.Material {
  if (!supportsNodes) {
    return new THREE.MeshBasicMaterial({
      color: hexAtmo,
      transparent: true,
      opacity: 0.2,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
  }

  const mat = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const viewAlignment = dot(normalView, positionViewDirection).abs();
  const fresnel = pow(float(1.0).sub(viewAlignment), float(2.6));
  const subtlePulse = sin(time.mul(1.1)).mul(0.06).add(0.94);

  mat.colorNode = color(hexAtmo).mul(subtlePulse);
  mat.opacityNode = fresnel.mul(0.52);
  return mat;
}

export function createTSLEnergyFlowMaterial(hexA: number, hexB: number, supportsNodes: boolean): THREE.Material {
  if (!supportsNodes) {
    return new THREE.MeshBasicMaterial({
      color: hexA,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
  }

  const mat = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const flow = sin(positionLocal.z.mul(3.2).sub(time.mul(4.2))).mul(0.5).add(0.5);
  mat.colorNode = mix(color(hexA), color(hexB), flow);
  mat.opacityNode = flow.mul(0.55).add(0.28);
  return mat;
}

export function createTSLLandMarkerMaterial(supportsNodes: boolean): THREE.Material {
  if (!supportsNodes) {
    return new THREE.PointsMaterial({
      color: 0xffd27a,
      size: 0.08,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
  }

  const mat = new THREE.PointsNodeMaterial({
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const phase = positionLocal.x.mul(1.7).add(positionLocal.y.mul(2.3)).add(positionLocal.z.mul(3.1));
  const ping = sin(time.mul(2.4).add(phase)).mul(0.42).add(0.58);
  mat.colorNode = color(0xffd27a).mul(ping.add(0.35));
  mat.opacityNode = ping.mul(0.92);
  mat.sizeNode = float(0.085).mul(ping.add(0.45));
  return mat;
}
