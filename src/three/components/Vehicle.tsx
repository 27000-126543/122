import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Float } from '@react-three/drei';
import * as THREE from 'three';
import type { Vehicle as VehicleType } from '../../types';

interface VehicleProps {
  vehicle: VehicleType;
  showPlate?: boolean;
}

function CarBody({ color, checkStatus }: { color: string; checkStatus: string }) {
  const bodyRef = useRef<THREE.Mesh>(null);
  const flashRef = useRef(0);

  useFrame((_, delta) => {
    if (checkStatus === 'abnormal' && bodyRef.current) {
      flashRef.current += delta * 8;
      const material = bodyRef.current.material as THREE.MeshStandardMaterial;
      material.emissiveIntensity = Math.abs(Math.sin(flashRef.current)) * 1.5;
    }
  });

  const emissiveColor = useMemo(() => {
    switch (checkStatus) {
      case 'normal': return '#16a34a';
      case 'suspicious': return '#ca8a04';
      case 'abnormal': return '#dc2626';
      default: return '#000000';
    }
  }, [checkStatus]);

  return (
    <group>
      <mesh ref={bodyRef} position={[0, 0.8, 0]} castShadow>
        <boxGeometry args={[1.8, 0.7, 4]} />
        <meshStandardMaterial
          color={color}
          metalness={0.6}
          roughness={0.3}
          emissive={emissiveColor}
          emissiveIntensity={checkStatus === 'normal' ? 0.2 : checkStatus === 'suspicious' ? 0.4 : 0}
        />
      </mesh>
      <mesh position={[0, 1.4, 0.3]} castShadow>
        <boxGeometry args={[1.6, 0.6, 2]} />
        <meshStandardMaterial
          color={color}
          metalness={0.6}
          roughness={0.3}
          emissive={emissiveColor}
          emissiveIntensity={0.1}
        />
      </mesh>
      {[-0.7, 0.7].map((x) => (
        <mesh key={`win-x-${x}`} position={[x, 1.4, 0.3]}>
          <boxGeometry args={[0.05, 0.5, 1.9]} />
          <meshStandardMaterial color="#1e293b" transparent opacity={0.7} />
        </mesh>
      ))}
      <mesh position={[0, 1.4, 1.25]}>
        <boxGeometry args={[1.5, 0.5, 0.05]} />
        <meshStandardMaterial color="#1e293b" transparent opacity={0.7} />
      </mesh>
      <mesh position={[0, 1.4, -0.65]}>
        <boxGeometry args={[1.5, 0.5, 0.05]} />
        <meshStandardMaterial color="#1e293b" transparent opacity={0.7} />
      </mesh>
    </group>
  );
}

function TruckBody({ color, checkStatus }: { color: string; checkStatus: string }) {
  const bodyRef = useRef<THREE.Mesh>(null);
  const flashRef = useRef(0);

  useFrame((_, delta) => {
    if (checkStatus === 'abnormal' && bodyRef.current) {
      flashRef.current += delta * 8;
      const material = bodyRef.current.material as THREE.MeshStandardMaterial;
      material.emissiveIntensity = Math.abs(Math.sin(flashRef.current)) * 1.5;
    }
  });

  const emissiveColor = useMemo(() => {
    switch (checkStatus) {
      case 'normal': return '#16a34a';
      case 'suspicious': return '#ca8a04';
      case 'abnormal': return '#dc2626';
      default: return '#000000';
    }
  }, [checkStatus]);

  return (
    <group>
      <mesh position={[0, 0.9, -1.5]} castShadow>
        <boxGeometry args={[2.2, 1, 2]} />
        <meshStandardMaterial
          color={color}
          metalness={0.5}
          roughness={0.4}
          emissive={emissiveColor}
          emissiveIntensity={checkStatus === 'abnormal' ? 0 : 0.2}
        />
      </mesh>
      <mesh position={[0, 1.7, -1.5]} castShadow>
        <boxGeometry args={[2, 0.7, 1.8]} />
        <meshStandardMaterial
          color={color}
          metalness={0.5}
          roughness={0.4}
          emissive={emissiveColor}
          emissiveIntensity={0.1}
        />
      </mesh>
      <mesh ref={bodyRef} position={[0, 1.5, 2]} castShadow>
        <boxGeometry args={[2.4, 2, 5]} />
        <meshStandardMaterial
          color="#fbbf24"
          metalness={0.3}
          roughness={0.7}
          emissive={emissiveColor}
          emissiveIntensity={checkStatus === 'abnormal' ? 0 : 0.15}
        />
      </mesh>
      {[-0.9, 0.9].map((x) => (
        <mesh key={`truck-win-${x}`} position={[x, 1.7, -1.5]}>
          <boxGeometry args={[0.05, 0.5, 1.5]} />
          <meshStandardMaterial color="#1e293b" transparent opacity={0.7} />
        </mesh>
      ))}
    </group>
  );
}

function BusBody({ color, checkStatus }: { color: string; checkStatus: string }) {
  const bodyRef = useRef<THREE.Mesh>(null);
  const flashRef = useRef(0);

  useFrame((_, delta) => {
    if (checkStatus === 'abnormal' && bodyRef.current) {
      flashRef.current += delta * 8;
      const material = bodyRef.current.material as THREE.MeshStandardMaterial;
      material.emissiveIntensity = Math.abs(Math.sin(flashRef.current)) * 1.5;
    }
  });

  const emissiveColor = useMemo(() => {
    switch (checkStatus) {
      case 'normal': return '#16a34a';
      case 'suspicious': return '#ca8a04';
      case 'abnormal': return '#dc2626';
      default: return '#000000';
    }
  }, [checkStatus]);

  return (
    <group>
      <mesh ref={bodyRef} position={[0, 1.5, 0]} castShadow>
        <boxGeometry args={[2.2, 2, 7]} />
        <meshStandardMaterial
          color={color}
          metalness={0.4}
          roughness={0.5}
          emissive={emissiveColor}
          emissiveIntensity={checkStatus === 'abnormal' ? 0 : 0.2}
        />
      </mesh>
      {[-0.9, 0.9].map((x) => (
        <group key={`bus-side-${x}`}>
          {[0, 1, 2].map((i) => (
            <mesh key={`bus-win-${i}`} position={[x, 1.8, -2 + i * 1.8]}>
              <boxGeometry args={[0.05, 0.8, 1.4]} />
              <meshStandardMaterial color="#1e293b" transparent opacity={0.7} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 1.8, 3.2]}>
        <boxGeometry args={[2, 1, 0.05]} />
        <meshStandardMaterial color="#1e293b" transparent opacity={0.7} />
      </mesh>
      <mesh position={[0, 1.2, -3.3]}>
        <boxGeometry args={[1.8, 1.4, 0.05]} />
        <meshStandardMaterial color="#1e293b" transparent opacity={0.7} />
      </mesh>
    </group>
  );
}

function Wheels({ type }: { type: 'car' | 'truck' | 'bus' }) {
  const wheelPositions = useMemo(() => {
    if (type === 'car') {
      return [
        [-0.9, 0.35, 1.3], [0.9, 0.35, 1.3],
        [-0.9, 0.35, -1.3], [0.9, 0.35, -1.3]
      ];
    } else if (type === 'truck') {
      return [
        [-1, 0.45, 2.5], [1, 0.45, 2.5],
        [-1, 0.45, -2.5], [1, 0.45, -2.5]
      ];
    } else {
      return [
        [-1, 0.5, 2.5], [1, 0.5, 2.5],
        [-1, 0.5, -2.5], [1, 0.5, -2.5]
      ];
    }
  }, [type]);

  return (
    <>
      {wheelPositions.map((pos, i) => (
        <group key={i} position={pos as [number, number, number]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.35, 0.35, 0.25, 16]} />
            <meshStandardMaterial color="#1f2937" />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.26, 16]} />
            <meshStandardMaterial color="#9ca3af" metalness={0.8} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function Lights({ type, checkStatus }: { type: 'car' | 'truck' | 'bus'; checkStatus: string }) {
  const lightColor = useMemo(() => {
    if (checkStatus === 'abnormal') return '#ef4444';
    if (checkStatus === 'suspicious') return '#fbbf24';
    return '#fef3c7';
  }, [checkStatus]);

  const lightPositions = useMemo(() => {
    if (type === 'car') {
      return [[-0.6, 0.7, 2], [0.6, 0.7, 2]];
    } else if (type === 'truck') {
      return [[-0.8, 0.9, -2.4], [0.8, 0.9, -2.4]];
    } else {
      return [[-0.8, 1.2, -3.4], [0.8, 1.2, -3.4]];
    }
  }, [type]);

  return (
    <>
      {lightPositions.map((pos, i) => (
        <Float key={i} floatIntensity={0.1} rotationIntensity={0} speed={2}>
          <mesh position={pos as [number, number, number]}>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial
              color={lightColor}
              emissive={lightColor}
              emissiveIntensity={1.5}
            />
          </mesh>
          <pointLight position={pos as [number, number, number]} color={lightColor} intensity={0.5} distance={3} />
        </Float>
      ))}
    </>
  );
}

export default function Vehicle({ vehicle, showPlate = true }: VehicleProps) {
  const { type, checkStatus, plateNumber, position } = vehicle;

  const bodyColor = useMemo(() => {
    if (type === 'car') return '#2563eb';
    if (type === 'truck') return '#dc2626';
    return '#16a34a';
  }, [type]);

  return (
    <group position={position}>
      {type === 'car' && <CarBody color={bodyColor} checkStatus={checkStatus} />}
      {type === 'truck' && <TruckBody color={bodyColor} checkStatus={checkStatus} />}
      {type === 'bus' && <BusBody color={bodyColor} checkStatus={checkStatus} />}
      <Wheels type={type} />
      <Lights type={type} checkStatus={checkStatus} />
      {showPlate && (
        <Html position={[0, type === 'car' ? 2.5 : type === 'truck' ? 3.5 : 3.5, 0]} center distanceFactor={8}>
          <div className="bg-white px-2 py-1 rounded border-2 border-blue-600 shadow-lg">
            <div className="text-blue-800 text-xs font-bold tracking-wider">{plateNumber}</div>
          </div>
        </Html>
      )}
    </group>
  );
}
