import { useMemo } from 'react';
import { Html } from '@react-three/drei';
import type { XrayMachine } from '../../types';

function CargoStorageArea({ position }: { position: [number, number, number] }) {
  const boxes = useMemo(() => {
    const result: { position: [number, number, number]; scale: [number, number, number]; color: string }[] = [];
    const colors = ['#8b5a2b', '#a0522d', '#cd853f', '#d2691e'];
    
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        for (let layer = 0; layer < 2 + Math.floor(Math.random() * 2); layer++) {
          result.push({
            position: [
              -6 + col * 3 + (Math.random() - 0.5) * 0.3,
              0.5 + layer * 1,
              -4 + row * 3 + (Math.random() - 0.5) * 0.3
            ],
            scale: [
              0.8 + Math.random() * 0.4,
              0.8 + Math.random() * 0.4,
              0.8 + Math.random() * 0.4
            ],
            color: colors[Math.floor(Math.random() * colors.length)]
          });
        }
      }
    }
    return result;
  }, []);

  return (
    <group position={position}>
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <boxGeometry args={[15, 0.02, 12]} />
        <meshStandardMaterial color="#78716c" roughness={0.9} />
      </mesh>
      {boxes.map((box, i) => (
        <mesh key={i} position={box.position} scale={box.scale} castShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={box.color} roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[-7.5, 1, 0]}>
        <boxGeometry args={[0.3, 2, 12]} />
        <meshStandardMaterial color="#44403c" />
      </mesh>
      <mesh position={[7.5, 1, 0]}>
        <boxGeometry args={[0.3, 2, 12]} />
        <meshStandardMaterial color="#44403c" />
      </mesh>
      <mesh position={[0, 1, -6]}>
        <boxGeometry args={[15, 2, 0.3]} />
        <meshStandardMaterial color="#44403c" />
      </mesh>
    </group>
  );
}

function XrayMachineModel({ position, machine }: { position: [number, number, number]; machine: XrayMachine }) {
  const isScanning = machine.status === 'scanning';
  const hasError = machine.status === 'error';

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
        <boxGeometry args={[2.8, 1, 5]} />
        <meshStandardMaterial
          color={isScanning ? '#0ea5e9' : hasError ? '#ef4444' : '#1f2937'}
          emissive={isScanning ? '#0284c7' : hasError ? '#dc2626' : '#000000'}
          emissiveIntensity={isScanning ? 0.6 : hasError ? 0.8 : 0}
          transparent
          opacity={0.7}
        />
      </mesh>
      {isScanning && (
        <mesh position={[0, 1.5, -2 + (machine.scanProgress / 100) * 4]}>
          <boxGeometry args={[2.5, 1.2, 0.1]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#06b6d4"
            emissiveIntensity={2}
            transparent
            opacity={0.8}
          />
        </mesh>
      )}
      <mesh position={[0, 0.81, 2.8]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.05, 16]} />
        <meshStandardMaterial
          color={machine.status === 'idle' ? '#22c55e' : isScanning ? '#eab308' : '#ef4444'}
          emissive={machine.status === 'idle' ? '#16a34a' : isScanning ? '#ca8a04' : '#dc2626'}
          emissiveIntensity={1}
        />
      </mesh>
      <mesh position={[-1.2, 2.5, 0]}>
        <boxGeometry args={[0.6, 0.4, 0.1]} />
        <meshStandardMaterial
          color={hasError ? '#7f1d1d' : '#1e3a8a'}
          emissive={hasError ? '#dc2626' : '#1e40af'}
          emissiveIntensity={0.5}
        />
      </mesh>
      <Html position={[0, 3.2, 0]} center distanceFactor={10}>
        <div className={`px-3 py-1 rounded text-xs font-bold ${
          machine.status === 'idle' ? 'bg-green-500' : 
          isScanning ? 'bg-yellow-500 text-black' : 'bg-red-500'
        } text-white`}>
          {machine.name}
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
    </group>
  );
}

function CargoGrid({ position }: { position: [number, number, number] }) {
  const gridCells = useMemo(() => {
    const cells: { position: [number, number, number]; index: number }[] = [];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 6; col++) {
        cells.push({
          position: [-10 + col * 4, 0.03, -4 + row * 3],
          index: row * 6 + col
        });
      }
    }
    return cells;
  }, []);

  return (
    <group position={position}>
      {gridCells.map((cell) => (
        <group key={cell.index} position={cell.position}>
          <mesh>
            <boxGeometry args={[3.5, 0.05, 2.5]} />
            <meshStandardMaterial
              color={cell.index % 2 === 0 ? '#374151' : '#4b5563'}
              metalness={0.2}
              roughness={0.8}
            />
          </mesh>
          <mesh position={[0, 0.06, 0]}>
            <boxGeometry args={[3.4, 0.01, 2.4]} />
            <meshStandardMaterial color="#fbbf24" emissive="#ca8a04" emissiveIntensity={0.2} />
          </mesh>
          <Html position={[0, 0.5, 0]} center distanceFactor={5}>
            <div className="text-yellow-400 text-xs font-mono font-bold">
              {String(cell.index + 1).padStart(2, '0')}
            </div>
          </Html>
        </group>
      ))}
    </group>
  );
}

export default function CargoArea() {
  const xrayMachines: XrayMachine[] = useMemo(() => [
    { id: 'x1', name: 'X光机 1号', status: 'scanning', currentCargo: null, scanProgress: 65 },
    { id: 'x2', name: 'X光机 2号', status: 'idle', currentCargo: null, scanProgress: 0 },
    { id: 'x3', name: 'X光机 3号', status: 'scanning', currentCargo: null, scanProgress: 30 },
    { id: 'x4', name: 'X光机 4号', status: 'error', currentCargo: null, scanProgress: 0 },
  ], []);

  return (
    <group position={[35, 0, 10]}>
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <boxGeometry args={[50, 0.02, 45]} />
        <meshStandardMaterial color="#44403c" roughness={0.9} />
      </mesh>
      <CargoStorageArea position={[-15, 0, -12]} />
      {xrayMachines.map((machine, i) => (
        <XrayMachineModel
          key={machine.id}
          position={[-8 + i * 8, 0, 5]}
          machine={machine}
        />
      ))}
      <CargoGrid position={[0, 0, -12]} />
      <mesh position={[0, 0.02, 8]}>
        <boxGeometry args={[40, 0.04, 0.2]} />
        <meshStandardMaterial color="#f97316" emissive="#ea580c" emissiveIntensity={0.3} />
      </mesh>
      <Html position={[0, 1, 8.5]} center distanceFactor={8}>
        <div className="text-orange-400 text-xs font-bold">检查通道</div>
      </Html>
      <Html position={[0, 7, -20]} center distanceFactor={15}>
        <div className="bg-slate-800/90 px-6 py-2 rounded-lg border border-slate-600">
          <div className="text-white text-lg font-bold">货物检查区</div>
          <div className="text-slate-400 text-xs">Cargo Inspection Area</div>
        </div>
      </Html>
    </group>
  );
}
