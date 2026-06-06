import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { Cargo } from '../../types';

interface CargoBoxProps {
  cargo: Cargo;
  stacked?: boolean;
  stackIndex?: number;
}

function BoxModel({ 
  scanResult, 
  size = [1, 1, 1] 
}: { 
  scanResult: string; 
  size?: [number, number, number];
}) {
  const boxRef = useRef<THREE.Mesh>(null);
  const flashRef = useRef(0);

  useFrame((_, delta) => {
    if (scanResult === 'abnormal' && boxRef.current) {
      flashRef.current += delta * 6;
      const material = boxRef.current.material as THREE.MeshStandardMaterial;
      material.emissiveIntensity = Math.abs(Math.sin(flashRef.current)) * 1.5;
    }
  });

  const boxColor = useMemo(() => {
    switch (scanResult) {
      case 'normal': return '#22c55e';
      case 'suspicious': return '#eab308';
      case 'abnormal': return '#ef4444';
      default: return '#92400e';
    }
  }, [scanResult]);

  const emissiveColor = useMemo(() => {
    switch (scanResult) {
      case 'normal': return '#16a34a';
      case 'suspicious': return '#ca8a04';
      case 'abnormal': return '#dc2626';
      default: return '#000000';
    }
  }, [scanResult]);

  return (
    <group>
      <mesh ref={boxRef} castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial
          color={boxColor}
          metalness={0.2}
          roughness={0.8}
          emissive={emissiveColor}
          emissiveIntensity={scanResult === 'abnormal' ? 0 : 0.3}
        />
      </mesh>
      {size.map((_, i) => (
        <group key={`edge-${i}`}>
          {[-1, 1].map((dir) => (
            <mesh
              key={`${i}-${dir}`}
              position={[
                i === 0 ? dir * size[0] / 2 : 0,
                i === 1 ? dir * size[1] / 2 : 0,
                i === 2 ? dir * size[2] / 2 : 0,
              ]}
            >
              <boxGeometry args={[
                i === 0 ? 0.05 : size[0] - 0.1,
                i === 1 ? 0.05 : size[1] - 0.1,
                i === 2 ? 0.05 : size[2] - 0.1,
              ]} />
              <meshStandardMaterial color="#78350f" />
            </mesh>
          ))}
        </group>
      ))}
      {[-0.3, 0.3].map((x, i) => (
        <mesh key={`strap-x-${i}`} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[size[2] + 0.05, 0.08, 0.08]} />
          <meshStandardMaterial color="#fbbf24" />
        </mesh>
      ))}
      <mesh position={[0, 0, -0.3]} rotation={[Math.PI / 2, 0, 0]}>
        <boxGeometry args={[size[0] + 0.05, 0.08, 0.08]} />
        <meshStandardMaterial color="#fbbf24" />
      </mesh>
    </group>
  );
}

export default function CargoBox({ cargo, stacked = false, stackIndex = 0 }: CargoBoxProps) {
  const { scanResult, position, trackingNumber, isRecheckRequired } = cargo;

  const baseY = stacked ? stackIndex * 1.1 + 0.5 : 0.5;
  const adjustedPosition: [number, number, number] = [position[0], baseY, position[2]];

  const size = useMemo((): [number, number, number] => {
    const baseSize = 1 + Math.random() * 0.3;
    return [baseSize, baseSize, baseSize];
  }, []);

  const statusText = useMemo(() => {
    switch (scanResult) {
      case 'normal': return '正常';
      case 'suspicious': return '可疑';
      case 'abnormal': return '异常';
      default: return '待检';
    }
  }, [scanResult]);

  const statusColor = useMemo(() => {
    switch (scanResult) {
      case 'normal': return 'bg-green-500';
      case 'suspicious': return 'bg-yellow-500 text-black';
      case 'abnormal': return 'bg-red-500 animate-pulse';
      default: return 'bg-slate-500';
    }
  }, [scanResult]);

  return (
    <group position={adjustedPosition}>
      <BoxModel scanResult={scanResult} size={size} />
      {isRecheckRequired && (
        <mesh position={[0, size[1] / 2 + 0.3, 0]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial
            color="#f97316"
            emissive="#ea580c"
            emissiveIntensity={1}
          />
        </mesh>
      )}
      <Html position={[0, size[1] / 2 + 0.8, 0]} center distanceFactor={6}>
        <div className="flex flex-col items-center gap-0.5">
          <div className="bg-slate-800/90 px-1.5 py-0.5 rounded text-white text-[10px] font-mono">
            {trackingNumber.slice(-8)}
          </div>
          <div className={`${statusColor} px-1.5 py-0.5 rounded text-white text-[10px] font-bold`}>
            {statusText}
          </div>
          {isRecheckRequired && (
            <div className="bg-orange-500 px-1.5 py-0.5 rounded text-white text-[10px] font-bold">
              复检
            </div>
          )}
        </div>
      </Html>
    </group>
  );
}
