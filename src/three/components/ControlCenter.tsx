import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

function BigScreen({ position }: { position: [number, number, number] }) {
  const screenRef = useRef<THREE.Mesh>(null);
  const flickerRef = useRef(0);

  useFrame((_, delta) => {
    flickerRef.current += delta;
    if (screenRef.current && flickerRef.current > 0.1) {
      flickerRef.current = 0;
      const material = screenRef.current.material as THREE.MeshStandardMaterial;
      material.emissiveIntensity = 0.8 + Math.random() * 0.2;
    }
  });

  return (
    <group position={position}>
      <mesh position={[0, 0, -0.1]}>
        <boxGeometry args={[13, 7.5, 0.3]} />
        <meshStandardMaterial color="#1f2937" metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh ref={screenRef} position={[0, 0, 0.06]}>
        <boxGeometry args={[12, 6.5, 0.05]} />
        <meshStandardMaterial
          color="#0c4a6e"
          emissive="#0369a1"
          emissiveIntensity={0.9}
        />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[-4 + i * 4, 1.5, 0.1]}>
          <boxGeometry args={[3.5, 2, 0.02]} />
          <meshStandardMaterial
            color={i === 0 ? '#166534' : i === 1 ? '#713f12' : '#7f1d1d'}
            emissive={i === 0 ? '#22c55e' : i === 1 ? '#eab308' : '#ef4444'}
            emissiveIntensity={0.6}
          />
        </mesh>
      ))}
      <mesh position={[0, -1.5, 0.1]}>
        <boxGeometry args={[11, 1.5, 0.02]} />
        <meshStandardMaterial
          color="#1e3a8a"
          emissive="#3b82f6"
          emissiveIntensity={0.5}
        />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={`light-${i}`} position={[-5.5 + i * 2.75, 3.5, 0.2]}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#06b6d4"
            emissiveIntensity={1.5}
          />
        </mesh>
      ))}
    </group>
  );
}

function StaffMember({ position, isWorking }: { position: [number, number, number]; isWorking: boolean }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.85, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.3, 1, 8]} />
        <meshStandardMaterial color="#1e40af" />
      </mesh>
      <mesh position={[0, 1.6, 0]} castShadow>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshStandardMaterial color="#fcd34d" />
      </mesh>
      <mesh position={[0, 1.85, 0]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.3, 0.35, 0.4, 8]} />
        <meshStandardMaterial color="#374151" />
      </mesh>
      {isWorking && (
        <mesh position={[0, 2.2, 0]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial
            color="#22c55e"
            emissive="#16a34a"
            emissiveIntensity={1}
          />
        </mesh>
      )}
    </group>
  );
}

function ConsoleDesk({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[2.5, 1, 1]} />
        <meshStandardMaterial color="#374151" metalness={0.4} roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[2.7, 0.1, 1.2]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
      {[-0.8, 0, 0.8].map((x, i) => (
        <mesh key={i} position={[x, 1.6, 0.3]}>
          <boxGeometry args={[0.7, 0.5, 0.05]} />
          <meshStandardMaterial
            color="#0c4a6e"
            emissive="#0369a1"
            emissiveIntensity={0.5}
          />
        </mesh>
      ))}
      {[-0.8, 0, 0.8].map((x, i) => (
        <mesh key={`btn-${i}`} position={[x, 1.15, 0]}>
          <boxGeometry args={[0.4, 0.05, 0.3]} />
          <meshStandardMaterial color="#4b5563" />
        </mesh>
      ))}
    </group>
  );
}

export default function ControlCenter() {
  return (
    <group position={[0, 0, 35]}>
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <boxGeometry args={[45, 0.02, 30]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
      <mesh position={[0, 4, -14]}>
        <boxGeometry args={[40, 8, 0.6]} />
        <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.2} />
      </mesh>
      <BigScreen position={[0, 5, -13]} />
      {[0, 1, 2].map((i) => (
        <ConsoleDesk key={`desk-${i}`} position={[-10 + i * 10, 0, -5]} />
      ))}
      {[0, 1, 2].map((i) => (
        <StaffMember
          key={`staff-${i}`}
          position={[-10 + i * 10, 0, -3.5]}
          isWorking={true}
        />
      ))}
      <StaffMember position={[0, 0, 2]} isWorking={false} />
      <mesh position={[-21, 3, 0]}>
        <boxGeometry args={[0.5, 6, 30]} />
        <meshStandardMaterial color="#1e293b" metalness={0.3} roughness={0.7} />
      </mesh>
      <mesh position={[21, 3, 0]}>
        <boxGeometry args={[0.5, 6, 30]} />
        <meshStandardMaterial color="#1e293b" metalness={0.3} roughness={0.7} />
      </mesh>
      <mesh position={[0, 3, 14]}>
        <boxGeometry args={[45, 6, 0.5]} />
        <meshStandardMaterial color="#1e293b" metalness={0.3} roughness={0.7} />
      </mesh>
      <mesh position={[0, 6.25, 0]}>
        <boxGeometry args={[45, 0.5, 30]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.3} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={`pillar-${i}`} position={[-15 + i * 10, 3, 13]}>
          <cylinderGeometry args={[0.2, 0.25, 6, 8]} />
          <meshStandardMaterial color="#475569" metalness={0.6} />
        </mesh>
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={`ceiling-${i}`} position={[-18 + i * 7, 6, 0]}>
          <cylinderGeometry args={[0.4, 0.4, 0.1, 16]} />
          <meshStandardMaterial
            color="#fef3c7"
            emissive="#fbbf24"
            emissiveIntensity={0.8}
          />
        </mesh>
      ))}
      <Html position={[0, 8, -13]} center distanceFactor={15}>
        <div className="bg-slate-800/90 px-6 py-2 rounded-lg border border-blue-500">
          <div className="text-blue-300 text-lg font-bold">监控指挥中心</div>
          <div className="text-slate-400 text-xs">Command & Control Center</div>
        </div>
      </Html>
      {[0, 1].map((i) => (
        <Html key={`status-${i}`} position={[-15 + i * 30, 7, -13]} center distanceFactor={10}>
          <div className="bg-green-900/80 px-3 py-1 rounded border border-green-500">
            <div className="text-green-300 text-xs font-bold">● 系统正常</div>
          </div>
        </Html>
      ))}
    </group>
  );
}
