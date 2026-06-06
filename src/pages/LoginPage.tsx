import { useState, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars, Float } from '@react-three/drei';
import * as THREE from 'three';
import { Button, Card, message, Radio } from 'antd';
import { UserOutlined, ScanOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '@/store/useUserStore';
import { detectAndMatch, startCamera, captureFrame } from '@/utils/faceDetection';
import { presetUsers } from '@/utils/mockData';
import type { UserRole } from '@/types';

const PARTICLE_COUNT = 2000;
const STATUS_CONFIG = {
  idle: { text: '准备就绪', color: 'text-gray-400' },
  scanning: { text: '人脸识别中...', color: 'text-yellow-400' },
  success: { text: '识别成功', color: 'text-green-400' },
  failed: { text: '识别失败', color: 'text-red-400' },
};
const ROLE_OPTIONS = [
  { value: 'border', label: '边检员' },
  { value: 'customs', label: '关员' },
  { value: 'quarantine', label: '检疫员' },
  { value: 'commander', label: '总指挥' },
];

function ParticleBackground() {
  const particlesRef = useRef<THREE.Points>(null);
  
  useFrame(({ clock }) => {
    if (!particlesRef.current) return;
    const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < positions.length; i += 3) {
      positions[i + 1] += 0.01;
      if (positions[i + 1] > 50) positions[i + 1] = -50;
    }
    particlesRef.current.geometry.attributes.position.needsUpdate = true;
    particlesRef.current.rotation.y = clock.getElapsedTime() * 0.05;
  });

  const positions = new Float32Array(PARTICLE_COUNT * 3);
  for (let i = 0; i < PARTICLE_COUNT * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 100;
    positions[i + 1] = (Math.random() - 0.5) * 100;
    positions[i + 2] = (Math.random() - 0.5) * 100;
  }

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={PARTICLE_COUNT} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.15} color="#00d4ff" transparent opacity={0.8} />
    </points>
  );
}

function Scene3D() {
  return (
    <Canvas camera={{ position: [0, 0, 30], fov: 75 }}>
      <color attach="background" args={['#0a0f1a']} />
      <ambientLight intensity={0.3} />
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      <ParticleBackground />
      <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
        <mesh position={[5, 3, -10]}>
          <icosahedronGeometry args={[2, 1]} />
          <meshStandardMaterial color="#00d4ff" wireframe transparent opacity={0.6} />
        </mesh>
      </Float>
      <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.8}>
        <mesh position={[-7, -2, -15]}>
          <octahedronGeometry args={[1.5, 0]} />
          <meshStandardMaterial color="#ff6b6b" wireframe transparent opacity={0.5} />
        </mesh>
      </Float>
    </Canvas>
  );
}

type LoginStatus = keyof typeof STATUS_CONFIG;

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useUserStore();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [loginStatus, setLoginStatus] = useState<LoginStatus>('idle');
  const [selectedRole, setSelectedRole] = useState<UserRole>('commander');
  const [scanProgress, setScanProgress] = useState(0);
  const cameraStreamRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    const initCamera = async () => {
      try {
        const stream = await startCamera({ videoElement: videoRef.current || undefined, width: 320, height: 240 });
        cameraStreamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream.stream;
      } catch {
        message.warning('摄像头访问失败，将使用模拟模式');
      }
    };
    initCamera();
    return () => { cameraStreamRef.current?.stop(); };
  }, []);

  const handleFaceLogin = async () => {
    setLoginStatus('scanning');
    setScanProgress(0);
    const progressInterval = setInterval(() => setScanProgress((p) => Math.min(p + 10, 90)), 100);

    try {
      if (!videoRef.current) throw new Error('摄像头不可用');
      captureFrame(videoRef.current);
      const result = await detectAndMatch(videoRef.current, presetUsers);
      clearInterval(progressInterval);
      setScanProgress(100);

      if (result.isMatch && result.matchedUser) {
        setLoginStatus('success');
        message.success(`欢迎回来，${result.matchedUser.name}！`);
        setTimeout(() => { login(result.matchedUser!); navigate('/dashboard'); }, 1000);
      } else {
        setLoginStatus('failed');
        message.error('人脸识别失败，请重试');
        setTimeout(() => setLoginStatus('idle'), 2000);
      }
    } catch {
      clearInterval(progressInterval);
      setLoginStatus('failed');
      message.error('人脸识别失败，请使用角色模拟登录');
      setTimeout(() => setLoginStatus('idle'), 2000);
    }
  };

  const handleRoleLogin = () => {
    const user = presetUsers.find((u) => u.role === selectedRole);
    if (user) {
      setLoginStatus('success');
      message.success(`欢迎回来，${user.name}！`);
      setTimeout(() => { login(user); navigate('/dashboard'); }, 500);
    }
  };

  const renderScanFrame = () => (
    <div className="relative w-40 h-52">
      <div className="absolute inset-0 border-2 border-cyan-400 rounded-lg">
        <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-4 border-cyan-400 rounded-tl-lg" />
        <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-4 border-cyan-400 rounded-tr-lg" />
        <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-4 border-cyan-400 rounded-bl-lg" />
        <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-4 border-cyan-400 rounded-br-lg" />
      </div>
      {loginStatus === 'scanning' && (
        <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-70" style={{ top: `${scanProgress}%`, transition: 'top 0.1s' }} />
      )}
    </div>
  );

  const renderStatusOverlay = () => {
    if (loginStatus === 'success') return <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center"><div className="text-6xl">✓</div></div>;
    if (loginStatus === 'failed') return <div className="absolute inset-0 bg-red-500/20 flex items-center justify-center"><div className="text-6xl">✕</div></div>;
    if (loginStatus === 'scanning') return (
      <div className="absolute bottom-4 left-4 right-4">
        <div className="h-1 bg-slate-700 rounded-full overflow-hidden">
          <div className="h-full bg-cyan-400 transition-all duration-100" style={{ width: `${scanProgress}%` }} />
        </div>
      </div>
    );
    return null;
  };

  const statusInfo = STATUS_CONFIG[loginStatus];

  return (
    <div className="relative w-full h-screen overflow-hidden bg-slate-950">
      <div className="absolute inset-0"><Scene3D /></div>

      <div className="absolute inset-0 flex items-center justify-center z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl w-full px-8">
          <div className="flex flex-col justify-center">
            <h1 className="text-5xl font-bold text-white mb-4">智慧边境口岸</h1>
            <h2 className="text-2xl text-cyan-400 mb-6">可视化综合管理平台</h2>
            <p className="text-gray-400 text-lg leading-relaxed">
              基于3D可视化技术，实现车辆、旅客、货物的全方位智能监控与管理。
              集成人脸识别、智能预警、应急指挥等功能，全面提升口岸管理效率。
            </p>
          </div>

          <Card className="bg-slate-900/80 backdrop-blur-xl border-slate-700 rounded-2xl shadow-2xl">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-white mb-2">人脸识别登录</h3>
              <p className={`text-sm ${statusInfo.color}`}>{statusInfo.text}</p>
            </div>

            <div className="relative mb-6">
              <div className="relative w-full aspect-video bg-slate-800 rounded-xl overflow-hidden">
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                <div className="absolute inset-0 flex items-center justify-center">{renderScanFrame()}</div>
                {renderStatusOverlay()}
              </div>
            </div>

            <Button type="primary" size="large" block icon={<ScanOutlined />} onClick={handleFaceLogin} loading={loginStatus === 'scanning'} disabled={loginStatus !== 'idle'} className="h-12 text-lg bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600">
              人脸识别登录
            </Button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-700" /></div>
              <div className="relative flex justify-center"><span className="bg-slate-900 px-4 text-gray-500 text-sm">或选择角色模拟登录</span></div>
            </div>

            <div className="mb-4">
              <label className="block text-gray-400 text-sm mb-2">选择角色</label>
              <Radio.Group value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)} className="w-full">
                <div className="grid grid-cols-2 gap-2">
                  {ROLE_OPTIONS.map((opt) => (
                    <Radio.Button key={opt.value} value={opt.value} className="text-center py-2">{opt.label}</Radio.Button>
                  ))}
                </div>
              </Radio.Group>
            </div>

            <Button size="large" block icon={<UserOutlined />} onClick={handleRoleLogin} className="h-12 text-lg border-slate-600 text-white hover:border-cyan-400 hover:text-cyan-400">
              角色模拟登录
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
