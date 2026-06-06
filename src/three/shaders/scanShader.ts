import * as THREE from 'three';
import { ShaderMaterial } from 'three';

export interface ScanShaderUniforms {
  uTime: THREE.IUniform<number>;
  uProgress: THREE.IUniform<number>;
  uScanColor: THREE.IUniform<THREE.Color>;
  uScanWidth: THREE.IUniform<number>;
  uScanIntensity: THREE.IUniform<number>;
  uInternalColor: THREE.IUniform<THREE.Color>;
  uInternalAlpha: THREE.IUniform<number>;
}

export const scanVertexShader = `
  varying vec3 vPosition;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  void main() {
    vPosition = position;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const scanFragmentShader = `
  uniform float uTime;
  uniform float uProgress;
  uniform vec3 uScanColor;
  uniform float uScanWidth;
  uniform float uScanIntensity;
  uniform vec3 uInternalColor;
  uniform float uInternalAlpha;

  varying vec3 vPosition;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    float normalizedY = vPosition.y * 0.5 + 0.5;
    float scanPos = uProgress;
    float distance = abs(normalizedY - scanPos);
    float scanLine = smoothstep(uScanWidth, 0.0, distance);
    float scannedArea = step(normalizedY, scanPos);
    float fresnel = 1.0 - max(dot(normalize(vNormal), normalize(vViewPosition)), 0.0);
    vec3 internalStructure = uInternalColor * fresnel * uInternalAlpha;
    vec3 scanGlow = uScanColor * scanLine * uScanIntensity;
    vec3 finalColor = internalStructure * scannedArea + scanGlow;
    float alpha = (uInternalAlpha * scannedArea * fresnel) + scanLine;
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export function createScanMaterial(
  scanColor: THREE.ColorRepresentation = 0x00ffff,
  scanWidth: number = 0.02,
  scanIntensity: number = 3.0,
  internalColor: THREE.ColorRepresentation = 0x0088ff,
  internalAlpha: number = 0.3
): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uScanColor: { value: new THREE.Color(scanColor) },
      uScanWidth: { value: scanWidth },
      uScanIntensity: { value: scanIntensity },
      uInternalColor: { value: new THREE.Color(internalColor) },
      uInternalAlpha: { value: internalAlpha },
    },
    vertexShader: scanVertexShader,
    fragmentShader: scanFragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
}

export interface AutoScanShaderUniforms extends ScanShaderUniforms {
  uScanSpeed: THREE.IUniform<number>;
}

export const autoScanVertexShader = `
  varying vec3 vPosition;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  void main() {
    vPosition = position;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const autoScanFragmentShader = `
  uniform float uTime;
  uniform float uProgress;
  uniform vec3 uScanColor;
  uniform float uScanWidth;
  uniform float uScanIntensity;
  uniform vec3 uInternalColor;
  uniform float uInternalAlpha;
  uniform float uScanSpeed;

  varying vec3 vPosition;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    float normalizedY = vPosition.y * 0.5 + 0.5;
    float autoProgress = fract(uTime * uScanSpeed);
    float scanPos = mix(autoProgress, uProgress, step(0.0, uProgress));
    float distance = abs(normalizedY - scanPos);
    float scanLine = smoothstep(uScanWidth, 0.0, distance);
    float scannedArea = step(normalizedY, scanPos);
    float fresnel = 1.0 - max(dot(normalize(vNormal), normalize(vViewPosition)), 0.0);
    vec3 internalStructure = uInternalColor * fresnel * uInternalAlpha;
    vec3 scanGlow = uScanColor * scanLine * uScanIntensity;
    vec3 finalColor = internalStructure * scannedArea + scanGlow;
    float alpha = (uInternalAlpha * scannedArea * fresnel) + scanLine;
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export function createAutoScanMaterial(
  scanColor: THREE.ColorRepresentation = 0x00ffff,
  scanWidth: number = 0.02,
  scanIntensity: number = 3.0,
  internalColor: THREE.ColorRepresentation = 0x0088ff,
  internalAlpha: number = 0.3,
  scanSpeed: number = 0.3
): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: -1.0 },
      uScanColor: { value: new THREE.Color(scanColor) },
      uScanWidth: { value: scanWidth },
      uScanIntensity: { value: scanIntensity },
      uInternalColor: { value: new THREE.Color(internalColor) },
      uInternalAlpha: { value: internalAlpha },
      uScanSpeed: { value: scanSpeed },
    },
    vertexShader: autoScanVertexShader,
    fragmentShader: autoScanFragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
}

export interface ScanPlaneShaderUniforms {
  uTime: THREE.IUniform<number>;
  uProgress: THREE.IUniform<number>;
  uColor: THREE.IUniform<THREE.Color>;
  uWidth: THREE.IUniform<number>;
  uIntensity: THREE.IUniform<number>;
  uGridSize: THREE.IUniform<number>;
}

export const scanPlaneVertexShader = `
  varying vec2 vUv;
  varying vec3 vPosition;
  void main() {
    vUv = uv;
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const scanPlaneFragmentShader = `
  uniform float uTime;
  uniform float uProgress;
  uniform vec3 uColor;
  uniform float uWidth;
  uniform float uIntensity;
  uniform float uGridSize;

  varying vec2 vUv;
  varying vec3 vPosition;

  void main() {
    float scanPos = uProgress;
    float distance = abs(vUv.y - scanPos);
    float scanLine = smoothstep(uWidth, 0.0, distance);
    vec2 grid = fract(vUv * uGridSize);
    float gridLine = min(
      smoothstep(0.02, 0.0, grid.x) + smoothstep(0.98, 1.0, grid.x),
      1.0
    ) + min(
      smoothstep(0.02, 0.0, grid.y) + smoothstep(0.98, 1.0, grid.y),
      1.0
    );
    gridLine = min(gridLine, 1.0);
    float scannedArea = step(vUv.y, scanPos);
    vec3 scanGlow = uColor * scanLine * uIntensity;
    vec3 gridGlow = uColor * gridLine * 0.3 * scannedArea;
    vec3 finalColor = scanGlow + gridGlow;
    float alpha = scanLine + gridLine * 0.3 * scannedArea;
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export function createScanPlaneMaterial(
  color: THREE.ColorRepresentation = 0x00ff88,
  width: number = 0.03,
  intensity: number = 2.0,
  gridSize: number = 10.0
): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uWidth: { value: width },
      uIntensity: { value: intensity },
      uGridSize: { value: gridSize },
    },
    vertexShader: scanPlaneVertexShader,
    fragmentShader: scanPlaneFragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
}
