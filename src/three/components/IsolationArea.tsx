import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

function IsolationRoom({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <boxGeometry args={[8, 0.02, 10]} />
        <meshStandardMaterial color="#7f1d1d" roughness={0.9} />
      </mesh>
      <mesh position={[-4, 2, 0]}>
        <boxGeometry args={[0.4, 4, 10]} />
        <meshStandardMaterial color="#991b1b" />
      </mesh>
      <mesh position={[4, 2, 0]}>
        <boxGeometry args={[0.4, 4, 10]} />
        <meshStandardMaterial color="#991b1b" />
      </mesh>
      <mesh position={[0, 2, -5]}>
        <boxGeometry args={[8, 4, 0.4]} />
        <meshStandardMaterial color="#991b1b" />
      </mesh>
      <mesh position={[0, 2, 5]}>
        <boxGeometry args={[8, 4, 0.4]} />
        <meshStandardMaterial color="#991b1b" />
      </mesh>
      <mesh position={[0, 4.2, 0]}>
        <boxGeometry args={[8.4, 0.4, 10.4]} />
        <meshStandardMaterial color="#7f1d1d" />
      </mesh>
      <mesh position={[0, 2, 4.5]}>
        <boxGeometry args={[1.5, 2.5, 0.2]} />
        <meshStandardMaterial color="#450a0a" />
      </mesh>
      <mesh position={[0, 3, 4.6]}>
        <boxGeometry args={[0.5, 0.5, 0.1]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#dc2626"
          emissiveIntensity={0.5}
        />
      </mesh>
      <mesh position={[0, 1.5, 4.5]}>
        <boxGeometry args={[0.15, 0.6, 0.05]} />
        <meshStandardMaterial color="#fbbf24" />
      </mesh>
      {[0, 1].map((i) => (
        <mesh key={i} position={[-2 + i * 4, 2.5, -4.7]}>
          <boxGeometry args={[1.5, 1.5, 0.1]} />
          <meshStandardMaterial
            color="#1e293b"
            emissive="#334155"
            emissiveIntensity={0.3}
            transparent
            opacity={0.6}
          />
        </mesh>
      ))}
    </group>
  );
}

function WarningLight({ position }: { position: [number, number, number] }) {
  const lightRef = useRef<THREE.Mesh>(null);
  const flashRef = useRef(0);

  useFrame((_, delta) => {
    flashRef.current += delta * 6;
    if (lightRef.current) {
      const material = lightRef.current.material as THREE.MeshStandardMaterial;
      material.emissiveIntensity = 0.5 + Math.abs(Math.sin(flashRef.current)) * 1.5;
    }
  });

  return (
    <group position={position}>
      <mesh ref={lightRef}>
        <cylinderGeometry args={[0.25, 0.25, 0.4, 16]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#dc2626"
          emissiveIntensity={1}
          transparent
          opacity={0.9}
        />
      </mesh>
      <pointLight color="#ef4444" intensity={1} distance={5} />
      <mesh position={[0, 0.3, 0]}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshStandardMaterial
          color="#fbbf24"
          emissive="#f59e0b"
          emissiveIntensity={2}
        />
      </mesh>
    </group>
  );
}

function BarrierFence({ position, length = 8 }: { position: [number, number, number]; length?: number }) {
  const posts = Math.floor(length / 1.5);
  
  return (
    <group position={position}>
      {[...Array(posts + 1)].map((_, i) => (
        <mesh key={i} position={[-length / 2 + i * (length / posts), 0.5, 0]}>
          <boxGeometry args={[0.15, 1, 0.15]} />
          <meshStandardMaterial color="#fbbf24" />
        </mesh>
      ))}
      {[0, 1, 2].map((layer) => (
        <mesh key={layer} position={[0, 0.3 + layer * 0.35, 0]}>
          <boxGeometry args={[length, 0.08, 0.08]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
      ))}
      {[...Array(Math.floor(length / 1))].map((_, i) => (
        <mesh key={`strip-${i}`} position={[-length / 2 + 0.5 + i, 0.65, 0]}>
          <boxGeometry args={[0.5, 0.08, 0.08]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      ))}
    </group>
  );
}

export default function IsolationArea() {
  return (
    <group position={[35, 0, -30]}>
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <boxGeometry args={[35, 0.02, 30]} />
        <meshStandardMaterial color="#450a0a" roughness={0.9} />
      </mesh>
      <IsolationRoom position={[-8, 0, -5]} />
      <IsolationRoom position={[8, 0, -5]} />
      <IsolationRoom position={[-8, 0, 10]} />
      <WarningLight position={[-8, 5, -5]} />
      <WarningLight position={[8, 5, -5]} />
      <WarningLight position={[-8, 5, 10]} />
      <WarningLight position={[0, 4.5, 0]} />
      <BarrierFence position={[0, 0, -14]} length={30} />
      <BarrierFence position={[-16.5, 0, 0]} length={28} />
      <BarrierFence position={[16.5, 0, 0]} length={28} />
      {[0, 1, 2].map((i) => (
        <BarrierFence key={`inner-${i}`} position={[-10 + i * 10, 0, 2]} length={6} />
      ))}
      <mesh position={[0, 0.03, -12]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[14, 16, 64]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#dc2626"
          emissiveIntensity={0.5}
          transparent
          opacity={0.5}
        />
      </mesh>
      <Html position={[0, 6, -13]} center distanceFactor={12}>
        <div className="bg-red-900/90 px-6 py-2 rounded-lg border-2 border-red-500 animate-pulse">
          <div className="text-red-300 text-lg font-bold">⚠ 隔离区</div>
          <div className="text-red-400 text-xs">Isolation Area</div>
        </div>
      </Html>
      {[-10, 0, 10].map((x, i) => (
        <Html key={`sign-${i}`} position={[x, 2, -13]} center distanceFactor={8}>
          <div className="bg-red-600 text-white px-2 py-1 rounded text-xs font-bold border border-red-400">
            限制进入
          </div>
        </Html>
      ))}
    </group>
  );
}
