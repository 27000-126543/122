import { useState, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Grid, Stars, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { Card, Button, Space, Statistic, Tag, List } from 'antd';
import {
  CarOutlined,
  UserOutlined,
  InboxOutlined,
  WarningOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
import MainLayout from '@/components/MainLayout';
import { VehicleChannel, PassengerHall, CargoArea, IsolationArea, ControlCenter } from '@/three/components';
import { useSceneStore } from '@/store/useSceneStore';
import { useVehicleStore } from '@/store/useVehicleStore';
import { usePassengerStore } from '@/store/usePassengerStore';
import { useCargoStore } from '@/store/useCargoStore';
import { useStatisticsStore } from '@/store/useStatisticsStore';
import { useNotificationStore } from '@/store/useNotificationStore';
import type { AreaType } from '@/types';

const areaButtons: { key: AreaType; label: string; icon: React.ReactNode }[] = [
  { key: 'overview', label: '全景', icon: <EnvironmentOutlined /> },
  { key: 'vehicle', label: '车辆', icon: <CarOutlined /> },
  { key: 'passenger', label: '旅客', icon: <UserOutlined /> },
  { key: 'cargo', label: '货物', icon: <InboxOutlined /> },
  { key: 'isolation', label: '隔离区', icon: <WarningOutlined /> },
  { key: 'control', label: '监控中心', icon: <EnvironmentOutlined /> },
];

const statusColors: Record<string, string> = {
  open: 'green',
  closed: 'default',
  backup: 'blue',
  opening: 'orange',
};

function SceneSetup() {
  const { scene } = useThree();
  
  useEffect(() => {
    scene.fog = new THREE.Fog('#0a1628', 40, 120);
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

export default function DashboardPage() {
  const { activeArea, switchArea } = useSceneStore();
  const { vehicles, channels } = useVehicleStore();
  const { passengers, highRiskPassengers } = usePassengerStore();
  const { cargos } = useCargoStore();
  const { dailyData } = useStatisticsStore();
  const { notifications } = useNotificationStore();
  const [scrollingIndex, setScrollingIndex] = useState(0);

  const todayData = dailyData[dailyData.length - 1];
  const realtimeData = [
    { channel: '1号通道', flow: vehicles.length, waitTime: '3分钟' },
    { channel: '2号通道', flow: passengers.length, waitTime: '5分钟' },
    { channel: '3号通道', flow: cargos.length, waitTime: '2分钟' },
    { channel: '4号通道', flow: highRiskPassengers.length, waitTime: '8分钟' },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setScrollingIndex((prev) => (prev + 1) % realtimeData.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const renderScene = () => {
    switch (activeArea) {
      case 'vehicle':
        return <VehicleChannel />;
      case 'passenger':
        return <PassengerHall />;
      case 'cargo':
        return <CargoArea />;
      case 'isolation':
        return <IsolationArea />;
      case 'control':
        return <ControlCenter />;
      default:
        return (
          <>
            <VehicleChannel />
            <PassengerHall />
            <CargoArea />
            <IsolationArea />
            <ControlCenter />
          </>
        );
    }
  };

  return (
    <MainLayout>
      <div className="h-full flex flex-col p-4 gap-4">
        <div className="grid grid-cols-4 gap-4">
          <Card className="bg-slate-800/50 border-slate-700">
            <Statistic
              title={<span className="text-gray-400">今日车辆</span>}
              value={todayData?.totalVehicles || 0}
              prefix={<CarOutlined className="text-blue-400" />}
              valueStyle={{ color: '#60a5fa' }}
            />
          </Card>
          <Card className="bg-slate-800/50 border-slate-700">
            <Statistic
              title={<span className="text-gray-400">今日旅客</span>}
              value={todayData?.totalPassengers || 0}
              prefix={<UserOutlined className="text-green-400" />}
              valueStyle={{ color: '#4ade80' }}
            />
          </Card>
          <Card className="bg-slate-800/50 border-slate-700">
            <Statistic
              title={<span className="text-gray-400">今日货物</span>}
              value={todayData?.totalCargos || 0}
              prefix={<InboxOutlined className="text-yellow-400" />}
              valueStyle={{ color: '#facc15' }}
            />
          </Card>
          <Card className="bg-slate-800/50 border-slate-700">
            <Statistic
              title={<span className="text-gray-400">异常事件</span>}
              value={todayData?.abnormalEvents || 0}
              prefix={<WarningOutlined className="text-red-400" />}
              valueStyle={{ color: '#f87171' }}
            />
          </Card>
        </div>

        <div className="flex-1 flex gap-4 min-h-0">
          <Card className="w-64 bg-slate-800/50 border-slate-700 flex flex-col">
            <h4 className="text-white font-medium mb-3">实时通知</h4>
            <List
              dataSource={notifications.slice(0, 8)}
              renderItem={(item) => (
                <List.Item className="px-0 py-2 border-b border-slate-700">
                  <div className="w-full">
                    <div className="flex items-center justify-between">
                      <Tag color={item.type === 'danger' ? 'red' : item.type === 'warning' ? 'orange' : 'blue'}>
                        {item.title}
                      </Tag>
                      {!item.isRead && <div className="w-2 h-2 bg-red-500 rounded-full" />}
                    </div>
                    <p className="text-xs text-gray-400 mt-1 line-clamp-2">{item.message}</p>
                  </div>
                </List.Item>
              )}
              className="flex-1 overflow-auto"
            />
          </Card>

          <div className="flex-1 flex flex-col gap-4 min-w-0">
            <Card className="bg-slate-800/50 border-slate-700 flex-1 relative overflow-hidden">
              <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10">
                <Space>
                  {areaButtons.map((btn) => (
                    <Button
                      key={btn.key}
                      type={activeArea === btn.key ? 'primary' : 'default'}
                      icon={btn.icon}
                      onClick={() => switchArea(btn.key)}
                      className={activeArea === btn.key ? 'bg-cyan-500 border-cyan-500' : 'bg-slate-700 border-slate-600 text-white'}
                    >
                      {btn.label}
                    </Button>
                  ))}
                </Space>
              </div>
              <div className="absolute inset-0 pt-16">
                <Canvas
                  shadows
                  gl={{ antialias: true, alpha: false }}
                  dpr={[1, 2]}
                  style={{ background: 'linear-gradient(to bottom, #0a1628, #1a2a4a)' }}
                >
                  <SceneSetup />
                  <AutoCruiseCamera />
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
                  <Ground />
                  <Stars radius={150} depth={80} count={2000} factor={3} saturation={0} fade speed={0.5} />
                  {renderScene()}
                  <EffectComposer>
                    <Bloom
                      intensity={0.6}
                      luminanceThreshold={0.8}
                      luminanceSmoothing={0.9}
                      mipmapBlur
                    />
                  </EffectComposer>
                </Canvas>
              </div>
            </Card>

            <Card className="h-20 bg-slate-800/50 border-slate-700 overflow-hidden">
              <div className="h-full flex items-center">
                <div className="flex items-center gap-4 animate-marquee whitespace-nowrap">
                  {[...realtimeData, ...realtimeData].map((item, index) => (
                    <div key={index} className="flex items-center gap-6 px-6">
                      <span className="text-cyan-400 font-medium">{item.channel}</span>
                      <span className="text-white">流量: {item.flow}</span>
                      <span className="text-gray-400">等待: {item.waitTime}</span>
                      <div className="w-px h-8 bg-slate-600" />
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>

          <Card className="w-64 bg-slate-800/50 border-slate-700 flex flex-col">
            <h4 className="text-white font-medium mb-3">通道状态</h4>
            <div className="space-y-3">
              {channels.slice(0, 8).map((channel) => (
                <div key={channel.id} className="flex items-center justify-between p-2 rounded bg-slate-700/50">
                  <div>
                    <div className="text-white text-sm">{channel.name}</div>
                    <div className="text-xs text-gray-400">排队: {channel.queueCount}</div>
                  </div>
                  <Tag color={statusColors[channel.status]}>
                    {channel.status === 'open' ? '开放' : channel.status === 'closed' ? '关闭' : channel.status === 'backup' ? '备用' : '开启中'}
                  </Tag>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 20s linear infinite;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </MainLayout>
  );
}
