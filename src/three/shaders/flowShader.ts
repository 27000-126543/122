import * as THREE from 'three';
import { ShaderMaterial } from 'three';

export interface FlowShaderUniforms {
  uTime: THREE.IUniform<number>;
  uColor: THREE.IUniform<THREE.Color>;
  uSpeed: THREE.IUniform<number>;
  uIntensity: THREE.IUniform<number>;
}

export const flowVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const flowFragmentShader = `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uSpeed;
  uniform float uIntensity;

  varying vec2 vUv;

  void main() {
    float flow = fract(vUv.x - uTime * uSpeed);
    float glow = smoothstep(0.0, 0.3, flow) * smoothstep(0.6, 0.3, flow);
    vec3 finalColor = uColor * glow * uIntensity;
    float alpha = glow;
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export function createFlowMaterial(
  color: THREE.ColorRepresentation = 0x00ffff,
  speed: number = 1.0,
  intensity: number = 2.0
): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uSpeed: { value: speed },
      uIntensity: { value: intensity },
    },
    vertexShader: flowVertexShader,
    fragmentShader: flowFragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

export interface FlowArrowShaderUniforms extends FlowShaderUniforms {
  uArrowCount: THREE.IUniform<number>;
  uArrowLength: THREE.IUniform<number>;
  uGap: THREE.IUniform<number>;
}

export const flowArrowVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const flowArrowFragmentShader = `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uSpeed;
  uniform float uIntensity;
  uniform float uArrowCount;
  uniform float uArrowLength;
  uniform float uGap;

  varying vec2 vUv;

  void main() {
    float totalLength = uArrowLength + uGap;
    float pos = fract(vUv.x * uArrowCount - uTime * uSpeed);
    float pattern = step(pos, uArrowLength / totalLength);
    float edge = smoothstep(0.0, 0.1, pos) * smoothstep(uArrowLength / totalLength, uArrowLength / totalLength - 0.1, pos);
    float glow = pattern * edge;
    vec3 finalColor = uColor * glow * uIntensity;
    float alpha = glow;
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export function createFlowArrowMaterial(
  color: THREE.ColorRepresentation = 0x00ffff,
  speed: number = 1.0,
  intensity: number = 2.0,
  arrowCount: number = 5.0,
  arrowLength: number = 0.6,
  gap: number = 0.4
): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uSpeed: { value: speed },
      uIntensity: { value: intensity },
      uArrowCount: { value: arrowCount },
      uArrowLength: { value: arrowLength },
      uGap: { value: gap },
    },
    vertexShader: flowArrowVertexShader,
    fragmentShader: flowArrowFragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

export interface ScanLineShaderUniforms {
  uTime: THREE.IUniform<number>;
  uColor: THREE.IUniform<THREE.Color>;
  uSpeed: THREE.IUniform<number>;
  uLineWidth: THREE.IUniform<number>;
  uIntensity: THREE.IUniform<number>;
}

export const scanLineVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const scanLineFragmentShader = `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uSpeed;
  uniform float uLineWidth;
  uniform float uIntensity;

  varying vec2 vUv;

  void main() {
    float scanPos = fract(uTime * uSpeed);
    float distance = abs(vUv.y - scanPos);
    float line = smoothstep(uLineWidth, 0.0, distance);
    vec3 finalColor = uColor * line * uIntensity;
    float alpha = line;
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export function createScanLineMaterial(
  color: THREE.ColorRepresentation = 0x00ff88,
  speed: number = 0.5,
  lineWidth: number = 0.02,
  intensity: number = 3.0
): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uSpeed: { value: speed },
      uLineWidth: { value: lineWidth },
      uIntensity: { value: intensity },
    },
    vertexShader: scanLineVertexShader,
    fragmentShader: scanLineFragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}
