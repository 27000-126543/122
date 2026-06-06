import { extend } from '@react-three/fiber';
import * as THREE from 'three';
import { EffectComposer, Bloom, DepthOfField, Vignette, Noise } from '@react-three/postprocessing';

extend({
  EffectComposer,
  Bloom,
  DepthOfField,
  Vignette,
  Noise,
  ShaderMaterial: THREE.ShaderMaterial,
  Line: THREE.Line,
  LineSegments: THREE.LineSegments,
  Points: THREE.Points,
  InstancedMesh: THREE.InstancedMesh,
  LOD: THREE.LOD,
});
