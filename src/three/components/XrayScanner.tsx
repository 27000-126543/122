import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { XrayMachine } from '../../types';

interface XrayScannerProps {
  machine: XrayMachine;
  position?: [number, number, number];
}

const scanVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const scanFragmentShader = `
  uniform float uTime;
  uniform float uProgress;
  uniform vec3 uScanColor;
  varying vec2 vUv;
  
  void main() {
    float scanLine = fract(vUv.y * 10.0 - uTime * 2.0);
    float scanWidth = 0.05 + uProgress * 0.1;
    float scan = smoothstep(0.5 - scanWidth, 0.5, scanLine) * smoothstep(0.5 + scanWidth, 0.5, scanLine);
    
    float progressLine = step(vUv.y, uProgress);
    float glow = sin(vUv.y * 20.0 - uTime * 5.0) * 0.3 + 0.7;
    
    vec3 color = mix(uScanColor * 0.3, uScanColor, progressLine);
    color += uScanColor * scan * glow * 2.0;
    
    float alpha = 0.3 + progressLine * 0.4 + scan * 0.5;
    
    gl_FragColor = vec4(color, alpha);
  }
`;

function ScanPanel({ 
  progress, 
  isScanning 
}: { 
  progress: number; 
  isScanning: boolean;
}) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uProgress: { value: progress / 100 },
    uScanColor: { value: new THREE.Color('#22d3ee') }
  }), [progress]);

  useFrame((_, delta) => {
    if (materialRef.current && isScanning) {
      materialRef.current.uniforms.uTime.value += delta;
      materialRef.current.uniforms.uProgress.value = progress / 100;
    }
  });

  return (
    <mesh position={[0, 1.5, 0]}>
      <boxGeometry args={[2.8, 1, 0.05]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={scanVertexShader}
        fragmentShader={scanFragmentShader}
        uniforms={uniforms}
        transparent
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function ScanBeam({ 
  progress, 
  isScanning,
  length = 4 
}: { 
  progress: number; 
  isScanning: boolean;
  length?: number;
}) {
  const beamRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (beamRef.current && isScanning) {
      const zPos = -length / 2 + (progress / 100) * length;
      beamRef.current.position.z = zPos;
    }
  });

  if (!isScanning) return null;

  return (
    <mesh ref={beamRef} position={[0, 1.5, -length / 2]}>
      <boxGeometry args={[2.5, 1.2, 0.1]} />
      <meshStandardMaterial
        color="#22d3ee"
        emissive="#06b6d4"
        emissiveIntensity={3}
        transparent
        opacity={0.7}
      />
    </mesh>
  );
}

function ProgressIndicator({ progress, isScanning }: { progress: number; isScanning: boolean }) {
  return (
    <group position={[0, 2.8, 0]}>
      <mesh>
        <boxGeometry args={[2, 0.15, 0.1]} />
        <meshStandardMaterial color="#374151" />
      </mesh>
      <mesh position={[-1 + (progress / 100), 0, 0.06]}>
        <boxGeometry args={[progress / 50, 0.12, 0.02]} />
        <meshStandardMaterial
          color={isScanning ? '#22d3ee' : '#6b7280'}
          emissive={isScanning ? '#06b6d4' : '#000000'}
          emissiveIntensity={isScanning ? 1 : 0}
        />
      </mesh>
      <Html position={[0, 0.5, 0]} center distanceFactor={8}>
        <div className={`px-3 py-1 rounded text-xs font-bold ${
          isScanning ? 'bg-cyan-500 text-white' : 'bg-slate-600 text-slate-300'
        }`}>
          {isScanning ? `扫描中 ${progress}%` : '待机'}
        </div>
      </Html>
    </group>
  );
}

function StatusLight({ status }: { status: 'idle' | 'scanning' | 'error' }) {
  const lightRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef(0);

  const color = useMemo(() => {
    switch (status) {
      case 'idle': return '#22c55e';
      case 'scanning': return '#fbbf24';
      case 'error': return '#ef4444';
      default: return '#6b7280';
    }
  }, [status]);

  useFrame((_, delta) => {
    if (lightRef.current && status !== 'idle') {
      pulseRef.current += delta * (status === 'error' ? 6 : 3);
      const material = lightRef.current.material as THREE.MeshStandardMaterial;
      material.emissiveIntensity = 0.5 + Math.abs(Math.sin(pulseRef.current)) * 1.5;
    }
  });

  return (
    <group position={[0, 0.81, 2.8]}>
      <mesh ref={lightRef}>
        <cylinderGeometry args={[0.15, 0.15, 0.05, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1}
        />
      </mesh>
      <pointLight color={color} intensity={0.5} distance={3} />
    </group>
  );
}

export default function XrayScanner({ machine, position = [0, 0, 0] }: XrayScannerProps) {
  const { status, scanProgress, name } = machine;
  const isScanning = status === 'scanning';
  const hasError = status === 'error';

  return (
    <group position={position}>
      <mesh position={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[3, 0.8, 5]} />
        <meshStandardMaterial color="#374151" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.5, 0]} castShadow>
        <boxGeometry args={[3.2, 1.4, 5.2]} />
        <meshStandardMaterial color="#1f2937" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.5, 0]}>
        <boxGeometry args={[3, 1.2, 5]} />
        <meshStandardMaterial
          color={hasError ? '#450a0a' : '#0c4a6e'}
          emissive={hasError ? '#7f1d1d' : '#075985'}
          emissiveIntensity={hasError ? 0.5 : 0.3}
          transparent
          opacity={0.6}
        />
      </mesh>
      <ScanPanel progress={scanProgress} isScanning={isScanning} />
      <ScanBeam progress={scanProgress} isScanning={isScanning} length={4.5} />
      <StatusLight status={status} />
      <ProgressIndicator progress={scanProgress} isScanning={isScanning} />
      <mesh position={[-1.2, 2.5, 0]}>
        <boxGeometry args={[0.6, 0.4, 0.1]} />
        <meshStandardMaterial
          color={hasError ? '#7f1d1d' : '#1e3a8a'}
          emissive={hasError ? '#dc2626' : '#1e40af'}
          emissiveIntensity={0.5}
        />
      </mesh>
      <Html position={[0, 3.8, 0]} center distanceFactor={10}>
        <div className={`px-4 py-1.5 rounded text-xs font-bold ${
          status === 'idle' ? 'bg-green-500 text-white' :
          isScanning ? 'bg-yellow-500 text-black' :
          'bg-red-500 text-white animate-pulse'
        }`}>
          {name}
        </div>
      </Html>
      <mesh position={[0, 0.1, -3]}>
        <boxGeometry args={[2.5, 0.2, 1.5]} />
        <meshStandardMaterial color="#6b7280" metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.1, 3]}>
        <boxGeometry args={[2.5, 0.2, 1.5]} />
        <meshStandardMaterial color="#6b7280" metalness={0.3} />
      </mesh>
      {[-1, 1].map((x, i) => (
        <mesh key={`side-${i}`} position={[x * 1.6, 1.5, 0]}>
          <boxGeometry args={[0.1, 1.4, 5]} />
          <meshStandardMaterial color="#4b5563" metalness={0.6} />
        </mesh>
      ))}
      {[-1, 1].map((x, i) => (
        <mesh key={`btn-${i}`} position={[x * 0.5, 2.5, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.1, 16]} />
          <meshStandardMaterial color={i === 0 ? '#ef4444' : '#22c55e'} />
        </mesh>
      ))}
    </group>
  );
}
