import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Grid, Stars, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

interface PortSceneProps {
  children: React.ReactNode;
}

function SceneSetup() {
  const { scene } = useThree();
  
  useEffect(() => {
    scene.fog = new THREE.Fog('#0a1628', 40, 120);
    scene.background = new THREE.Color('#0a1628');
  }, [scene]);

  return null;
}

function AutoCruiseCamera() {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  const controlsRef = useRef<any>(null);
  const angle = useRef(0);

  useFrame((_, delta) => {
    angle.current += delta * 0.1;
    const radius = 60;
    const height = 25;
    
    if (cameraRef.current) {
      cameraRef.current.position.x = Math.sin(angle.current) * radius;
      cameraRef.current.position.z = Math.cos(angle.current) * radius;
      cameraRef.current.position.y = height + Math.sin(angle.current * 0.5) * 5;
      cameraRef.current.lookAt(0, 0, 0);
    }
  });

  return (
    <>
      <PerspectiveCamera ref={cameraRef} makeDefault position={[60, 25, 60]} fov={50} />
      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.05}
        minDistance={10}
        maxDistance={100}
        maxPolarAngle={Math.PI / 2.2}
      />
    </>
  );
}

function Lighting() {
  return (
    <>
      <ambientLight intensity={0.4} color="#ffffff" />
      <directionalLight
        position={[50, 50, 30]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-80}
        shadow-camera-right={80}
        shadow-camera-top={80}
        shadow-camera-bottom={-80}
      />
      <pointLight position={[0, 20, 0]} intensity={0.6} color="#ffd700" />
      <pointLight position={[-30, 15, -20]} intensity={0.4} color="#87ceeb" />
      <pointLight position={[30, 15, 20]} intensity={0.4} color="#87ceeb" />
    </>
  );
}

function Ground() {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#1a2332" roughness={0.8} metalness={0.1} />
      </mesh>
      <Grid
        args={[200, 200]}
        position={[0, 0.01, 0]}
        cellSize={5}
        cellThickness={0.5}
        cellColor="#2a3a4a"
        sectionSize={25}
        sectionThickness={1}
        sectionColor="#4a6a8a"
        fadeDistance={100}
        fadeStrength={1}
        followCamera={false}
      />
    </>
  );
}

export default function PortScene({ children }: PortSceneProps) {
  return (
    <Canvas
      shadows
      gl={{ antialias: true, alpha: false }}
      dpr={[1, 2]}
      style={{ background: 'linear-gradient(to bottom, #0a1628, #1a2a4a)' }}
    >
      <SceneSetup />
      <AutoCruiseCamera />
      <Lighting />
      <Ground />
      <Stars radius={150} depth={80} count={2000} factor={3} saturation={0} fade speed={0.5} />
      {children}
      <EffectComposer>
        <Bloom
          intensity={0.6}
          luminanceThreshold={0.8}
          luminanceSmoothing={0.9}
          mipmapBlur
        />
      </EffectComposer>
    </Canvas>
  );
}
