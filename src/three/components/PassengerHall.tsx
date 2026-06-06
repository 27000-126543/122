import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { DensityLevel } from '../../types';

interface CheckCounterProps {
  position: [number, number, number];
  index: number;
  isOpen: boolean;
}

function CheckCounter({ position, index, isOpen }: CheckCounterProps) {
  return (
    <group position={position}>
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[2, 1, 1]} />
        <meshStandardMaterial color="#374151" metalness={0.3} roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[2.2, 0.2, 1.2]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
      <mesh position={[0, 1.5, 0]}>
        <boxGeometry args={[1.5, 0.6, 0.1]} />
        <meshStandardMaterial
          color={isOpen ? '#1e3a8a' : '#450a0a'}
          emissive={isOpen ? '#1e40af' : '#7f1d1d'}
          emissiveIntensity={0.5}
        />
      </mesh>
      <Html position={[0, 2.2, 0]} center distanceFactor={8}>
        <div className={`px-2 py-0.5 rounded text-xs font-bold ${isOpen ? 'bg-green-500' : 'bg-red-500'} text-white`}>
          {index + 1}号检查台
        </div>
      </Html>
      <mesh position={[0.8, 0.8, 0.5]}>
        <cylinderGeometry args={[0.1, 0.1, 0.8, 8]} />
        <meshStandardMaterial color="#6b7280" />
      </mesh>
      <mesh position={[0.8, 1.2, 0.5]}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshStandardMaterial color="#fbbf24" />
      </mesh>
    </group>
  );
}

function QueueArea({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {[0, 1, 2].map((row) => (
        <mesh key={row} position={[0, 0.02, -2 - row * 1.5]}>
          <boxGeometry args={[3, 0.02, 0.1]} />
          <meshStandardMaterial color="#fbbf24" />
        </mesh>
      ))}
      <mesh position={[-1.5, 0.02, -4]}>
        <boxGeometry args={[0.1, 0.02, 5]} />
        <meshStandardMaterial color="#fbbf24" />
      </mesh>
      <mesh position={[1.5, 0.02, -4]}>
        <boxGeometry args={[0.1, 0.02, 5]} />
        <meshStandardMaterial color="#fbbf24" />
      </mesh>
    </group>
  );
}

function DensityWarningZone({ densityLevel }: { densityLevel: DensityLevel }) {
  const zoneRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef(0);

  const zoneColor = useMemo(() => {
    switch (densityLevel) {
      case 'normal': return '#22c55e';
      case 'warning': return '#eab308';
      case 'danger': return '#ef4444';
      default: return '#6b7280';
    }
  }, [densityLevel]);

  useFrame((_, delta) => {
    if (zoneRef.current && densityLevel !== 'normal') {
      pulseRef.current += delta * 2;
      const material = zoneRef.current.material as THREE.MeshStandardMaterial;
      material.opacity = 0.3 + Math.sin(pulseRef.current) * 0.2;
    }
  });

  return (
    <group>
      <mesh ref={zoneRef} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[10, 12, 64]} />
        <meshStandardMaterial
          color={zoneColor}
          emissive={zoneColor}
          emissiveIntensity={0.8}
          transparent
          opacity={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[
          Math.cos((Math.PI / 2) * i) * 11,
          0.04,
          Math.sin((Math.PI / 2) * i) * 11
        ]}>
          <boxGeometry args={[1.5, 0.05, 0.3]} />
          <meshStandardMaterial color={zoneColor} emissive={zoneColor} emissiveIntensity={0.5} />
        </mesh>
      ))}
    </group>
  );
}

interface PassengerHallProps {
  densityLevel?: DensityLevel;
}

export default function PassengerHall({ densityLevel = 'normal' }: PassengerHallProps) {
  const counters = useMemo(() => [...Array(8)].map((_, i) => i), []);

  return (
    <group position={[-35, 0, 10]}>
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <boxGeometry args={[45, 0.02, 40]} />
        <meshStandardMaterial color="#e5e7eb" roughness={0.8} />
      </mesh>
      <mesh position={[-21, 3, 0]}>
        <boxGeometry args={[0.5, 6, 40]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.2} roughness={0.8} />
      </mesh>
      <mesh position={[21, 3, 0]}>
        <boxGeometry args={[0.5, 6, 40]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.2} roughness={0.8} />
      </mesh>
      <mesh position={[0, 3, -19]}>
        <boxGeometry args={[45, 6, 0.5]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.2} roughness={0.8} />
      </mesh>
      <mesh position={[0, 5.5, 0]}>
        <boxGeometry args={[45, 0.5, 40]} />
        <meshStandardMaterial color="#6b7280" metalness={0.5} roughness={0.3} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[-10 + i * 10, 5.5, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 5, 8]} />
          <meshStandardMaterial color="#9ca3af" />
        </mesh>
      ))}
      {counters.map((i) => (
        <CheckCounter
          key={i}
          position={[-14 + (i % 4) * 7, 0, 10 + Math.floor(i / 4) * 10]}
          index={i}
          isOpen={i < 6}
        />
      ))}
      {counters.slice(0, 4).map((i) => (
        <QueueArea
          key={`queue-${i}`}
          position={[-14 + i * 7, 0, 5]}
        />
      ))}
      <DensityWarningZone densityLevel={densityLevel} />
      <Html position={[0, 7, -18]} center distanceFactor={15}>
        <div className="bg-slate-800/90 px-6 py-2 rounded-lg border border-slate-600">
          <div className="text-white text-lg font-bold">旅客检查大厅</div>
          <div className="text-slate-400 text-xs">Passenger Inspection Hall</div>
        </div>
      </Html>
    </group>
  );
}
