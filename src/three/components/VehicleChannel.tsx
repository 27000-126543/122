import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Float } from '@react-three/drei';
import * as THREE from 'three';
import type { ChannelStatus } from '../../types';

interface SingleChannelProps {
  position: [number, number, number];
  status: ChannelStatus;
  index: number;
  isBackup?: boolean;
}

function ChannelGuardrail({ position, isOpen }: { position: [number, number, number]; isOpen: boolean }) {
  const guardrailRef = useRef<THREE.Group>(null);
  const targetRotation = isOpen ? -Math.PI / 2 : 0;

  useFrame((_, delta) => {
    if (guardrailRef.current) {
      guardrailRef.current.rotation.x += (targetRotation - guardrailRef.current.rotation.x) * delta * 3;
    }
  });

  return (
    <group position={position}>
      <mesh position={[-2.5, 0.5, 0]} castShadow>
        <boxGeometry args={[0.2, 1, 0.2]} />
        <meshStandardMaterial color="#4a5568" metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh position={[2.5, 0.5, 0]} castShadow>
        <boxGeometry args={[0.2, 1, 0.2]} />
        <meshStandardMaterial color="#4a5568" metalness={0.5} roughness={0.3} />
      </mesh>
      <group ref={guardrailRef} position={[0, 1, 0]}>
        <mesh castShadow>
          <boxGeometry args={[5, 0.15, 0.15]} />
          <meshStandardMaterial color="#e53e3e" metalness={0.3} roughness={0.5} />
        </mesh>
        {[-1.5, 0, 1.5].map((x, i) => (
          <mesh key={i} position={[x, 0, 0]} castShadow>
            <boxGeometry args={[0.3, 0.15, 0.15]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function ChannelLight({ position, color }: { position: [number, number, number]; color: string }) {
  const lightRef = useRef<THREE.Mesh>(null);
  const flashRef = useRef(0);

  useFrame((_, delta) => {
    if (lightRef.current && color === '#ffd700') {
      flashRef.current += delta * 4;
      const material = lightRef.current.material as THREE.MeshStandardMaterial;
      material.emissiveIntensity = 0.5 + Math.sin(flashRef.current) * 0.5;
    }
  });

  return (
    <Float floatIntensity={0.2} rotationIntensity={0} speed={1}>
      <mesh ref={lightRef} position={position}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={color === '#ffd700' ? 0.8 : 1}
        />
      </mesh>
      <pointLight position={position} color={color} intensity={0.5} distance={3} />
    </Float>
  );
}

function SingleChannel({ position, status, index, isBackup = false }: SingleChannelProps) {
  const lightColor = useMemo(() => {
    switch (status) {
      case 'open': return '#22c55e';
      case 'closed': return '#ef4444';
      case 'opening': return '#ffd700';
      case 'backup': return '#3b82f6';
      default: return '#6b7280';
    }
  }, [status]);

  const isOpen = status === 'open' || status === 'opening';

  return (
    <group position={position}>
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[5, 0.1, 25]} />
        <meshStandardMaterial
          color={isBackup ? '#1e3a5f' : '#2d3748'}
          roughness={0.9}
          metalness={0.1}
        />
      </mesh>
      {[...Array(5)].map((_, i) => (
        <mesh key={i} position={[0, 0.06, -8 + i * 4]} rotation={[0, 0, 0]}>
          <boxGeometry args={[4, 0.02, 0.3]} />
          <meshStandardMaterial color="#fbbf24" />
        </mesh>
      ))}
      <mesh position={[0, 0.06, 10]}>
        <boxGeometry args={[0.15, 0.02, 3]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <ChannelGuardrail position={[0, 0, 11]} isOpen={isOpen} />
      <ChannelLight position={[0, 3.5, 11]} color={lightColor} />
      <Html position={[0, 4, 11]} center distanceFactor={10}>
        <div className={`
          px-3 py-1 rounded text-xs font-bold whitespace-nowrap
          ${status === 'open' ? 'bg-green-500 text-white' : ''}
          ${status === 'closed' ? 'bg-red-500 text-white' : ''}
          ${status === 'opening' ? 'bg-yellow-500 text-black' : ''}
          ${status === 'backup' ? 'bg-blue-500 text-white' : ''}
        `}>
          {isBackup ? '备用' : '主'}通道 {index + 1}
        </div>
      </Html>
    </group>
  );
}

export default function VehicleChannel() {
  const mainChannels = [...Array(6)].map((_, i) => i);
  const backupChannels = [...Array(2)].map((_, i) => i);

  return (
    <group position={[0, 0, -30]}>
      <mesh position={[0, -0.01, 0]} receiveShadow>
        <boxGeometry args={[60, 0.02, 35]} />
        <meshStandardMaterial color="#1f2937" roughness={0.9} />
      </mesh>
      {mainChannels.map((i) => (
        <SingleChannel
          key={`main-${i}`}
          position={[-22.5 + i * 7.5, 0, 0]}
          status={i < 4 ? 'open' : i === 4 ? 'opening' : 'closed'}
          index={i}
        />
      ))}
      {backupChannels.map((i) => (
        <SingleChannel
          key={`backup-${i}`}
          position={[25 + i * 7.5, 0, 0]}
          status="backup"
          index={i}
          isBackup
        />
      ))}
      <mesh position={[0, 2.5, -15]}>
        <boxGeometry args={[55, 0.3, 0.3]} />
        <meshStandardMaterial color="#374151" metalness={0.7} roughness={0.2} />
      </mesh>
      <Html position={[0, 5, -15]} center distanceFactor={15}>
        <div className="bg-slate-800/90 px-6 py-2 rounded-lg border border-slate-600">
          <div className="text-white text-lg font-bold">车辆检查通道</div>
          <div className="text-slate-400 text-xs">Vehicle Inspection Channel</div>
        </div>
      </Html>
    </group>
  );
}
