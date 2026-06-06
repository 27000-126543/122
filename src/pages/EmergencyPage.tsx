import { useState, useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Grid, Stars, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { Card, Button, Radio, Modal, Input, message, Progress, Statistic, Steps, Tag } from 'antd';
import { WarningOutlined, FireOutlined, ThunderboltOutlined, BugOutlined, ExclamationCircleOutlined, SendOutlined } from '@ant-design/icons';
import MainLayout from '@/components/MainLayout';
import { PathArrow } from '@/three/components';
import { useEmergencyStore } from '@/store/useEmergencyStore';
import { useNotificationStore } from '@/store/useNotificationStore';
import { getPathArrowProps } from '@/utils/threeHelpers';
import type { EmergencyType } from '@/types';

const { TextArea } = Input;
const { Step } = Steps;

const EMERGENCY_TYPES: { key: EmergencyType; label: string; icon: React.ReactNode; color: string }[] = [
  { key: 'fire', label: '火灾', icon: <FireOutlined />, color: '#ef4444' },
  { key: 'terrorist', label: '恐怖袭击', icon: <ThunderboltOutlined />, color: '#f59e0b' },
  { key: 'epidemic', label: '疫情', icon: <BugOutlined />, color: '#22c55e' },
  { key: 'other', label: '其他', icon: <ExclamationCircleOutlined />, color: '#8b5cf6' },
];

const RESPONSE_STEPS = [
  { title: '警报发布', description: '全员紧急通知' },
  { title: '人员疏散', description: '引导至安全区域' },
  { title: '应急响应', description: '专业队伍处置' },
  { title: '现场管控', description: '封锁事发现场' },
  { title: '善后处理', description: '调查与恢复' },
];

const MODAL_FOOTER = (onCancel: () => void, onConfirm: () => void, confirmText: string, danger = false) => [
  <Button key="cancel" onClick={onCancel}>取消</Button>,
  <Button key="confirm" type="primary" danger={danger} onClick={onConfirm}>{confirmText}</Button>,
];

function SceneSetup() {
  const { scene } = useThree();
  
  useEffect(() => {
    scene.fog = new THREE.Fog('#0a1628', 40, 120);
  }, [scene]);

  return null;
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

export default function EmergencyPage() {
  const { isActive, eventType, evacuationPaths, responsePaths, startEmergency, endEmergency } = useEmergencyStore();
  const { pushToAll } = useNotificationStore();
  const [selectedType, setSelectedType] = useState<EmergencyType>('fire');
  const [location, setLocation] = useState('');
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [notifyVisible, setNotifyVisible] = useState(false);
  const [notifyMessage, setNotifyMessage] = useState('');
  const [responseProgress, setResponseProgress] = useState(0);

  const currentEmergency = useMemo(() => EMERGENCY_TYPES.find((e) => e.key === eventType), [eventType]);
  const currentStep = Math.min(Math.floor(responseProgress / 20), 4);

  const handleStartEmergency = () => {
    if (!location.trim()) {
      message.warning('请输入事发地点');
      return;
    }
    setConfirmVisible(true);
  };

  const confirmStartEmergency = () => {
    startEmergency(selectedType);
    setConfirmVisible(false);
    message.success('应急预案已启动！');
    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      setResponseProgress(progress);
      if (progress >= 100) clearInterval(interval);
    }, 500);
  };

  const handleEndEmergency = () => {
    Modal.confirm({
      title: '确认结束应急响应',
      content: '是否确认结束当前应急响应？',
      okText: '确认结束',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: () => {
        endEmergency();
        setResponseProgress(0);
        message.success('应急响应已结束');
      },
    });
  };

  const handleSendNotification = () => {
    if (!notifyMessage.trim()) {
      message.warning('请输入通知内容');
      return;
    }
    pushToAll('紧急通知', notifyMessage, 'danger', ['commander', 'border', 'customs', 'quarantine']);
    setNotifyVisible(false);
    setNotifyMessage('');
    message.success('通知已发送');
  };

  const paths = useMemo(() => {
    if (!isActive) return null;
    return (
      <>
        {evacuationPaths.flatMap((path, pathIndex) =>
          getPathArrowProps(path, 'evacuation', 0.8).map((props, i) => (
            <PathArrow key={`evac-${pathIndex}-${i}`} {...props} />
          ))
        )}
        {responsePaths.flatMap((path, pathIndex) =>
          getPathArrowProps(path, 'riot', 0.6).map((props, i) => (
            <PathArrow key={`resp-${pathIndex}-${i}`} {...props} />
          ))
        )}
      </>
    );
  }, [isActive, evacuationPaths, responsePaths]);

  const renderStep = (step: typeof RESPONSE_STEPS[0], i: number) => (
    <Step key={i} title={<span className="text-white">{step.title}</span>} description={<span className="text-gray-400 text-xs">{step.description}</span>} />
  );

  const renderStatCard = (title: string, value: number, color: string) => (
    <Card className="bg-slate-700/50 border-slate-600 p-3">
      <Statistic title={<span className="text-gray-400 text-xs">{title}</span>} value={value} valueStyle={{ color, fontSize: '18px' }} />
    </Card>
  );

  const alertBgStyle = currentEmergency ? { backgroundColor: `${currentEmergency.color}20`, border: `1px solid ${currentEmergency.color}` } : {};

  return (
    <MainLayout>
      <div className="h-full flex flex-col p-4 gap-4">
        {isActive && currentEmergency && (
          <div className="p-4 rounded-lg flex items-center justify-between opacity-80" style={alertBgStyle}>
            <div className="flex items-center gap-3">
              <div className="text-3xl" style={{ color: currentEmergency.color }}>{currentEmergency.icon}</div>
              <div>
                <h3 className="text-white font-bold text-xl">{currentEmergency.label}应急响应进行中</h3>
                <p className="text-gray-300">事发地点: {location}</p>
              </div>
            </div>
            <Button danger size="large" onClick={handleEndEmergency}>结束应急响应</Button>
          </div>
        )}

        <div className="flex-1 flex gap-4 min-h-0">
          <Card className="w-1/3 bg-slate-800/50 border-slate-700 flex flex-col">
            {!isActive ? (
              <>
                <h3 className="text-white font-medium text-lg mb-4">启动应急响应</h3>
                <div className="mb-4">
                  <label className="text-gray-400 text-sm mb-2 block">事件类型</label>
                  <Radio.Group value={selectedType} onChange={(e) => setSelectedType(e.target.value)} className="w-full">
                    <div className="grid grid-cols-2 gap-2">
                      {EMERGENCY_TYPES.map((type) => (
                        <Radio.Button key={type.key} value={type.key} className="text-center py-3">
                          <div className="flex flex-col items-center gap-1">
                            <span style={{ color: type.color }}>{type.icon}</span>
                            <span>{type.label}</span>
                          </div>
                        </Radio.Button>
                      ))}
                    </div>
                  </Radio.Group>
                </div>
                <div className="mb-4">
                  <label className="text-gray-400 text-sm mb-2 block">事发地点</label>
                  <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="请输入事发地点" className="bg-slate-700 border-slate-600 text-white" />
                </div>
                <Button type="primary" danger size="large" block icon={<WarningOutlined />} onClick={handleStartEmergency} className="h-16 text-xl bg-red-600 hover:bg-red-700 border-red-600">
                  一键启动应急响应
                </Button>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white font-medium text-lg">应急处置进度</h3>
                  <Button icon={<SendOutlined />} onClick={() => setNotifyVisible(true)} className="bg-slate-700 border-slate-600 text-white">全员通知</Button>
                </div>
                <div className="mb-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-400 text-sm">总体进度</span>
                    <span className="text-white">{responseProgress}%</span>
                  </div>
                  <Progress percent={responseProgress} strokeColor={currentEmergency?.color} showInfo={false} />
                </div>
                <Steps current={currentStep} direction="vertical" size="small" className="mb-4">
                  {RESPONSE_STEPS.map(renderStep)}
                </Steps>
                <div className="grid grid-cols-2 gap-3">
                  {renderStatCard('疏散路径', evacuationPaths.length, '#22c55e')}
                  {renderStatCard('响应队伍', responsePaths.length, '#3b82f6')}
                </div>
                <div className="mt-4 p-3 rounded-lg bg-slate-700/50">
                  <h4 className="text-white text-sm mb-2">图例说明</h4>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-green-500" /><span className="text-gray-400 text-xs">疏散路径</span></div>
                    <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-500" /><span className="text-gray-400 text-xs">防暴响应</span></div>
                  </div>
                </div>
              </>
            )}
          </Card>

          <Card className="flex-1 bg-slate-800/50 border-slate-700 overflow-hidden">
            <h3 className="text-white font-medium text-lg mb-4">3D 应急场景</h3>
            <div className="h-[calc(100%-40px)]">
              <Canvas
                shadows
                gl={{ antialias: true, alpha: false }}
                dpr={[1, 2]}
                style={{ background: 'linear-gradient(to bottom, #0a1628, #1a2a4a)' }}
              >
                <SceneSetup />
                <PerspectiveCamera makeDefault position={[0, 30, 40]} fov={50} />
                <OrbitControls
                  enableDamping
                  dampingFactor={0.05}
                  minDistance={10}
                  maxDistance={100}
                  maxPolarAngle={Math.PI / 2.2}
                />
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
                <Ground />
                <Stars radius={150} depth={80} count={2000} factor={3} saturation={0} fade speed={0.5} />
                {paths}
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
        </div>
      </div>

      <Modal title="确认启动应急响应" open={confirmVisible} onCancel={() => setConfirmVisible(false)} footer={MODAL_FOOTER(() => setConfirmVisible(false), confirmStartEmergency, '确认启动', true)}>
        <div className="space-y-3">
          <p><span className="text-gray-400">事件类型:</span> <Tag color="red">{EMERGENCY_TYPES.find((e) => e.key === selectedType)?.label}</Tag></p>
          <p><span className="text-gray-400">事发地点:</span> <span className="text-white">{location}</span></p>
          <p className="text-red-400 text-sm">警告：启动应急响应将通知所有相关人员，并触发应急预案！</p>
        </div>
      </Modal>

      <Modal title="发送全员通知" open={notifyVisible} onCancel={() => setNotifyVisible(false)} footer={MODAL_FOOTER(() => setNotifyVisible(false), handleSendNotification, '发送通知', true)}>
        <TextArea value={notifyMessage} onChange={(e) => setNotifyMessage(e.target.value)} placeholder="请输入通知内容..." rows={4} />
      </Modal>
    </MainLayout>
  );
}
