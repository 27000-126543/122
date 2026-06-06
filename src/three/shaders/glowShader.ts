import * as THREE from 'three';
import { ShaderMaterial } from 'three';

export interface GlowShaderUniforms {
  uColor: THREE.IUniform<THREE.Color>;
  uIntensity: THREE.IUniform<number>;
  uPower: THREE.IUniform<number>;
}

export const glowVertexShader = `
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const glowFragmentShader = `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uPower;

  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = 1.0 - max(dot(normal, viewDir), 0.0);
    fresnel = pow(fresnel, uPower);
    vec3 finalColor = uColor * fresnel * uIntensity;
    float alpha = fresnel;
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export function createGlowMaterial(
  color: THREE.ColorRepresentation = 0x00ffff,
  intensity: number = 2.0,
  power: number = 2.0
): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uIntensity: { value: intensity },
      uPower: { value: power },
    },
    vertexShader: glowVertexShader,
    fragmentShader: glowFragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    depthWrite: false,
  });
}

export interface PulseGlowShaderUniforms extends GlowShaderUniforms {
  uTime: THREE.IUniform<number>;
  uPulseSpeed: THREE.IUniform<number>;
  uPulseMin: THREE.IUniform<number>;
  uPulseMax: THREE.IUniform<number>;
}

export const pulseGlowVertexShader = `
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const pulseGlowFragmentShader = `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uPower;
  uniform float uTime;
  uniform float uPulseSpeed;
  uniform float uPulseMin;
  uniform float uPulseMax;

  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = 1.0 - max(dot(normal, viewDir), 0.0);
    fresnel = pow(fresnel, uPower);
    float pulse = uPulseMin + (uPulseMax - uPulseMin) * (sin(uTime * uPulseSpeed) * 0.5 + 0.5);
    vec3 finalColor = uColor * fresnel * uIntensity * pulse;
    float alpha = fresnel * pulse;
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export function createPulseGlowMaterial(
  color: THREE.ColorRepresentation = 0xff4444,
  intensity: number = 2.0,
  power: number = 2.0,
  pulseSpeed: number = 3.0,
  pulseMin: number = 0.3,
  pulseMax: number = 1.0
): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uIntensity: { value: intensity },
      uPower: { value: power },
      uTime: { value: 0 },
      uPulseSpeed: { value: pulseSpeed },
      uPulseMin: { value: pulseMin },
      uPulseMax: { value: pulseMax },
    },
    vertexShader: pulseGlowVertexShader,
    fragmentShader: pulseGlowFragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    depthWrite: false,
  });
}

export interface EdgeHighlightShaderUniforms {
  uColor: THREE.IUniform<THREE.Color>;
  uIntensity: THREE.IUniform<number>;
  uEdgeWidth: THREE.IUniform<number>;
}

export const edgeHighlightVertexShader = `
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const edgeHighlightFragmentShader = `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uEdgeWidth;

  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = 1.0 - max(dot(normal, viewDir), 0.0);
    float edge = smoothstep(1.0 - uEdgeWidth, 1.0, fresnel);
    vec3 finalColor = uColor * edge * uIntensity;
    float alpha = edge;
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export function createEdgeHighlightMaterial(
  color: THREE.ColorRepresentation = 0xffff00,
  intensity: number = 3.0,
  edgeWidth: number = 0.3
): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uIntensity: { value: intensity },
      uEdgeWidth: { value: edgeWidth },
    },
    vertexShader: edgeHighlightVertexShader,
    fragmentShader: edgeHighlightFragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
}
