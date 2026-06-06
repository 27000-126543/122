import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { Passenger as PassengerType, PathPoint } from '../../types';

interface PassengerProps {
  passenger: PassengerType;
  path?: PathPoint[];
  speed?: number;
}

function HighRiskMarker() {
  const markerRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef(0);

  useFrame((_, delta) => {
    pulseRef.current += delta * 4;
    if (markerRef.current) {
      markerRef.current.position.y = 2.2 + Math.sin(pulseRef.current) * 0.15;
      const material = markerRef.current.material as THREE.MeshStandardMaterial;
      material.emissiveIntensity = 0.8 + Math.sin(pulseRef.current * 2) * 0.4;
    }
  });

  return (
    <group>
      <mesh ref={markerRef} position={[0, 2.2, 0]}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#dc2626"
          emissiveIntensity={1}
        />
      </mesh>
      <mesh position={[0, 2.2, 0]}>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#dc2626"
          emissiveIntensity={0.3}
          transparent
          opacity={0.3}
        />
      </mesh>
      <Html position={[0, 2.6, 0]} center distanceFactor={6}>
        <div className="bg-red-600 text-white px-1.5 py-0.5 rounded text-xs font-bold animate-pulse">
          ! 高风险
        </div>
      </Html>
    </group>
  );
}

function PassengerModel({ riskLevel, status }: { riskLevel: string; status: string }) {
  const bodyColor = useMemo(() => {
    if (status === 'quarantine') return '#7c3aed';
    if (status === 'reject') return '#dc2626';
    if (status === 'pass') return '#16a34a';
    return '#f97316';
  }, [status]);

  return (
    <group>
      <mesh position={[0, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.25, 0.8, 8]} />
        <meshStandardMaterial color="#374151" />
      </mesh>
      <mesh position={[0, 1.1, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.22, 0.6, 8]} />
        <meshStandardMaterial color={bodyColor} />
      </mesh>
      <mesh position={[0, 1.65, 0]} castShadow>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial color="#fcd34d" />
      </mesh>
      <mesh position={[0, 1.85, 0]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color={riskLevel === 'high' ? '#7f1d1d' : '#1f2937'} />
      </mesh>
      {[-0.3, 0.3].map((x, i) => (
        <mesh key={`arm-${i}`} position={[x, 1.2, 0]} rotation={[0, 0, x > 0 ? 0.3 : -0.3]}>
          <cylinderGeometry args={[0.06, 0.06, 0.5, 8]} />
          <meshStandardMaterial color={bodyColor} />
        </mesh>
      ))}
      {[-0.12, 0.12].map((x, i) => (
        <mesh key={`leg-${i}`} position={[x, 0.1, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.6, 8]} />
          <meshStandardMaterial color="#1f2937" />
        </mesh>
      ))}
    </group>
  );
}

export default function Passenger({ passenger, path, speed = 2 }: PassengerProps) {
  const groupRef = useRef<THREE.Group>(null);
  const pathProgressRef = useRef(0);
  const currentPathIndexRef = useRef(0);

  const { isHighRisk, position, riskLevel, status, name } = passenger;

  useFrame((_, delta) => {
    if (!path || path.length < 2 || !groupRef.current) return;

    const currentIndex = currentPathIndexRef.current;
    const nextIndex = (currentIndex + 1) % path.length;
    const currentPoint = path[currentIndex];
    const nextPoint = path[nextIndex];

    const dx = nextPoint[0] - currentPoint[0];
    const dz = nextPoint[2] - currentPoint[2];
    const segmentLength = Math.sqrt(dx * dx + dz * dz);

    pathProgressRef.current += (delta * speed) / segmentLength;

    if (pathProgressRef.current >= 1) {
      pathProgressRef.current = 0;
      currentPathIndexRef.current = nextIndex;
    }

    const t = pathProgressRef.current;
    const x = currentPoint[0] + dx * t;
    const z = currentPoint[2] + dz * t;

    groupRef.current.position.x = x;
    groupRef.current.position.z = z;
    groupRef.current.position.y = currentPoint[1];

    const angle = Math.atan2(dx, dz);
    groupRef.current.rotation.y = angle;
  });

  const statusColor = useMemo(() => {
    if (status === 'pass') return 'bg-green-500';
    if (status === 'reject') return 'bg-red-500';
    if (status === 'checking') return 'bg-yellow-500';
    if (status === 'quarantine') return 'bg-purple-500';
    return 'bg-slate-500';
  }, [status]);

  const statusText = useMemo(() => {
    if (status === 'pass') return '通过';
    if (status === 'reject') return '拒绝';
    if (status === 'checking') return '检查中';
    if (status === 'quarantine') return '隔离';
    return '等待';
  }, [status]);

  return (
    <group ref={groupRef} position={position}>
      <PassengerModel riskLevel={riskLevel} status={status} />
      {isHighRisk && <HighRiskMarker />}
      <Html position={[0, 2.4, 0]} center distanceFactor={8}>
        <div className="flex flex-col items-center gap-0.5">
          <div className="bg-slate-800/90 px-2 py-0.5 rounded text-white text-xs font-medium">
            {name}
          </div>
          <div className={`${statusColor} px-2 py-0.5 rounded text-white text-xs font-bold`}>
            {statusText}
          </div>
        </div>
      </Html>
    </group>
  );
}
