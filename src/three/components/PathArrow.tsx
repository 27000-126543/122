import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PathArrowProps {
  start: [number, number, number];
  end: [number, number, number];
  colorType?: 'risk' | 'evacuation' | 'riot';
  speed?: number;
  width?: number;
}

const flowVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const flowFragmentShader = `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uSpeed;
  varying vec2 vUv;
  
  void main() {
    float flow = fract(vUv.x * 8.0 - uTime * uSpeed);
    float arrow = step(0.3, flow) * (1.0 - step(0.7, flow));
    float glow = sin(flow * 3.14159) * 0.5 + 0.5;
    
    vec3 color = uColor * (arrow * 0.8 + glow * 0.3);
    float alpha = arrow * 0.9 + glow * 0.3;
    
    gl_FragColor = vec4(color, alpha);
  }
`;

function FlowPath({ 
  start, 
  end, 
  color, 
  speed = 1, 
  width = 0.4 
}: { 
  start: [number, number, number]; 
  end: [number, number, number]; 
  color: string; 
  speed?: number; 
  width?: number;
}) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const meshRef = useRef<THREE.Mesh>(null);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uColor: { value: new THREE.Color(color) },
    uSpeed: { value: speed }
  }), [color, speed]);

  const { geometry, rotation, position } = useMemo(() => {
    const dx = end[0] - start[0];
    const dz = end[2] - start[2];
    const length = Math.sqrt(dx * dx + dz * dz);
    const angle = Math.atan2(dx, dz);

    return {
      geometry: new THREE.PlaneGeometry(length, width, Math.max(1, Math.floor(length / 0.5)), 1),
      rotation: [-Math.PI / 2, 0, -angle] as [number, number, number],
      position: [
        (start[0] + end[0]) / 2,
        Math.max(start[1], end[1]) + 0.1,
        (start[2] + end[2]) / 2
      ] as [number, number, number]
    };
  }, [start, end]);

  useFrame((_, delta) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value += delta;
    }
  });

  return (
    <mesh ref={meshRef} position={position} rotation={rotation} geometry={geometry}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={flowVertexShader}
        fragmentShader={flowFragmentShader}
        uniforms={uniforms}
        transparent
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

function ArrowMarker({ 
  position, 
  rotation, 
  color 
}: { 
  position: [number, number, number]; 
  rotation: [number, number, number]; 
  color: string;
}) {
  const arrowRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef(0);

  useFrame((_, delta) => {
    pulseRef.current += delta * 2;
    if (arrowRef.current) {
      const scale = 1 + Math.sin(pulseRef.current) * 0.15;
      arrowRef.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <mesh ref={arrowRef} position={position} rotation={rotation}>
      <coneGeometry args={[0.3, 0.8, 4]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={1.5}
        transparent
        opacity={0.9}
      />
    </mesh>
  );
}

export default function PathArrow({ 
  start, 
  end, 
  colorType = 'evacuation', 
  speed = 1, 
  width = 0.4 
}: PathArrowProps) {
  const color = useMemo(() => {
    switch (colorType) {
      case 'risk': return '#ef4444';
      case 'evacuation': return '#22c55e';
      case 'riot': return '#3b82f6';
      default: return '#22c55e';
    }
  }, [colorType]);

  const arrowRotation = useMemo((): [number, number, number] => {
    const dx = end[0] - start[0];
    const dz = end[2] - start[2];
    const angle = Math.atan2(dx, dz);
    return [0, -angle, 0];
  }, [start, end]);

  const arrowPosition = useMemo((): [number, number, number] => {
    const t = 0.7;
    return [
      start[0] + (end[0] - start[0]) * t,
      Math.max(start[1], end[1]) + 0.6,
      start[2] + (end[2] - start[2]) * t
    ];
  }, [start, end]);

  const glowColor = useMemo(() => {
    const c = new THREE.Color(color);
    return new THREE.Color(c.r * 0.5, c.g * 0.5, c.b * 0.5);
  }, [color]);

  return (
    <group>
      <mesh position={[
        (start[0] + end[0]) / 2,
        Math.max(start[1], end[1]) + 0.05,
        (start[2] + end[2]) / 2
      ]}>
        <boxGeometry args={[
          Math.abs(end[0] - start[0]) + width,
          0.02,
          Math.abs(end[2] - start[2]) + width
        ]} />
        <meshStandardMaterial
          color={glowColor}
          emissive={color}
          emissiveIntensity={0.3}
          transparent
          opacity={0.5}
        />
      </mesh>
      <FlowPath 
        start={start} 
        end={end} 
        color={color} 
        speed={speed} 
        width={width} 
      />
      <ArrowMarker 
        position={arrowPosition} 
        rotation={arrowRotation} 
        color={color} 
      />
      {[start, end].map((pos, i) => (
        <group key={`point-${i}`} position={[pos[0], pos[1] + 0.2, pos[2]]}>
          <mesh>
            <sphereGeometry args={[0.25, 16, 16]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={1}
            />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.4, 16, 16]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={0.3}
              transparent
              opacity={0.3}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
