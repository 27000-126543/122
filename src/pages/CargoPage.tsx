import { Canvas } from '@react-three/fiber';
import { Card, Table, Button, Tag, Statistic, Progress, List, Avatar } from 'antd';
import { InboxOutlined, ScanOutlined, WarningOutlined, UserOutlined } from '@ant-design/icons';
import MainLayout from '@/components/MainLayout';
import { CargoArea, CargoBox, XrayScanner } from '@/three/components';
import { useCargoStore } from '@/store/useCargoStore';
import type { Cargo, Inspector, XrayMachine } from '@/types';

const scanResultColors: Record<string, string> = {
  pending: 'default',
  normal: 'green',
  suspicious: 'orange',
  abnormal: 'red',
};

const inspectorStatusColors: Record<string, string> = {
  idle: 'green',
  busy: 'orange',
  offline: 'default',
};

export default function CargoPage() {
  const { xrayMachines, cargos, inspectors, scanCargo, assignRecheck } = useCargoStore();

  const abnormalCargos = cargos.filter((c) => c.scanResult === 'abnormal' || c.isRecheckRequired);
  const totalCargos = cargos.length;
  const scannedCount = cargos.filter((c) => c.scanResult !== 'pending').length;

  const getXrayPosition = (index: number): [number, number, number] => [5 + index * 6, 0, 0];

  const getCargoWithPosition = (cargo: Cargo, index: number): Cargo => ({
    ...cargo,
    position: [-10 + (index % 4) * 4, 0.5, -5 + Math.floor(index / 4) * 4] as [number, number, number],
  });

  const xrayColumns = [
    {
      title: '机器名称',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => <span className="text-white">{text}</span>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'scanning' ? 'processing' : status === 'idle' ? 'green' : 'red'}>
          {status === 'scanning' ? '扫描中' : status === 'idle' ? '空闲' : '故障'}
        </Tag>
      ),
    },
    {
      title: '扫描进度',
      dataIndex: 'scanProgress',
      key: 'scanProgress',
      render: (progress: number, record: any) => (
        <Progress
          percent={progress}
          size="small"
          showInfo={false}
          strokeColor={record.status === 'error' ? '#ef4444' : '#06b6d4'}
        />
      ),
    },
    {
      title: '当前货物',
      dataIndex: 'currentCargo',
      key: 'currentCargo',
      render: (cargo: Cargo | null) => (
        <span className="text-gray-300">{cargo?.trackingNumber || '-'}</span>
      ),
    },
  ];

  const cargoColumns = [
    {
      title: '运单号',
      dataIndex: 'trackingNumber',
      key: 'trackingNumber',
      render: (text: string) => <span className="text-white font-mono">{text}</span>,
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      render: (text: string) => <span className="text-gray-300">{text}</span>,
    },
    {
      title: '重量',
      dataIndex: 'weight',
      key: 'weight',
      render: (weight: number) => <span className="text-white">{weight} kg</span>,
    },
    {
      title: '扫描结果',
      dataIndex: 'scanResult',
      key: 'scanResult',
      render: (result: string, record: Cargo) => (
        <div className="flex items-center gap-2">
          <Tag color={scanResultColors[result]}>
            {result === 'pending' ? '待扫描' : result === 'normal' ? '正常' : result === 'suspicious' ? '可疑' : '异常'}
          </Tag>
          {record.isRecheckRequired && <Tag color="red">需复检</Tag>}
        </div>
      ),
    },
    {
      title: '状态',
      dataIndex: 'isRecheckRequired',
      key: 'status',
      render: (required: boolean, record: Cargo) => (
        <span className={required ? 'text-red-400' : 'text-green-400'}>
          {required ? '待复检' : record.scanResult === 'normal' ? '已放行' : '处理中'}
        </span>
      ),
    },
  ];

  return (
    <MainLayout>
      <div className="h-full flex p-4 gap-4">
        <Card className="w-1/2 bg-slate-800/50 border-slate-700 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-medium text-lg">3D 货物检查区监控</h3>
            <div className="flex gap-2">
              <Statistic
                title={<span className="text-gray-400 text-xs">总货物</span>}
                value={totalCargos}
                valueStyle={{ color: '#60a5fa', fontSize: '16px' }}
              />
              <Statistic
                title={<span className="text-gray-400 text-xs">已扫描</span>}
                value={scannedCount}
                valueStyle={{ color: '#22c55e', fontSize: '16px' }}
              />
              <Statistic
                title={<span className="text-gray-400 text-xs">异常</span>}
                value={abnormalCargos.length}
                valueStyle={{ color: '#ef4444', fontSize: '16px' }}
              />
            </div>
          </div>

          <div className="mb-4">
            <h4 className="text-white text-sm mb-2">查验员状态</h4>
            <div className="grid grid-cols-3 gap-2">
              {inspectors.map((inspector) => (
                <div
                  key={inspector.id}
                  className="p-2 rounded bg-slate-700/50 border border-slate-600 flex items-center gap-2"
                >
                  <Avatar size={32} icon={<UserOutlined />} />
                  <div className="flex-1 min-w-0">
                    <div className="text-white text-sm truncate">{inspector.name}</div>
                    <Tag color={inspectorStatusColors[inspector.status]} className="m-0 text-xs">
                      {inspector.status === 'idle' ? '空闲' : inspector.status === 'busy' ? '忙碌' : '离线'}
                    </Tag>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex-1 min-h-0">
            <Canvas camera={{ position: [15, 20, 25], fov: 50 }}>
              <color attach="background" args={['#0f172a']} />
              <ambientLight intensity={0.5} />
              <directionalLight position={[10, 20, 10]} intensity={1} />
              <CargoArea />
              {xrayMachines.map((machine, index) => (
                <XrayScanner key={machine.id} machine={machine} position={getXrayPosition(index)} />
              ))}
              {cargos.slice(0, 8).map((cargo, index) => (
                <CargoBox key={cargo.id} cargo={getCargoWithPosition(cargo, index)} />
              ))}
            </Canvas>
          </div>
        </Card>

        <div className="w-1/2 flex flex-col gap-4">
          <Card className="bg-slate-800/50 border-slate-700">
            <h3 className="text-white font-medium text-lg mb-4">X光机状态</h3>
            <Table
              dataSource={xrayMachines}
              columns={xrayColumns}
              rowKey="id"
              size="small"
              pagination={false}
            />
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 flex-1 overflow-hidden flex flex-col">
            <h3 className="text-white font-medium text-lg mb-4">货物列表</h3>
            <Table
              dataSource={cargos}
              columns={cargoColumns}
              rowKey="id"
              size="small"
              pagination={{ pageSize: 5 }}
            />
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 border-red-500/50">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-red-400 font-medium flex items-center gap-2">
                <WarningOutlined className="animate-pulse" />
                异常货物
              </h3>
              <Tag color="red" className="animate-pulse">
                {abnormalCargos.length} 件待处理
              </Tag>
            </div>
            <List
              dataSource={abnormalCargos.slice(0, 3)}
              renderItem={(item) => (
                <List.Item className="px-0 py-2 border-b border-slate-700 last:border-0">
                  <div className="w-full flex items-center justify-between">
                    <div>
                      <span className="text-red-400 font-mono">{item.trackingNumber}</span>
                      <span className="text-gray-400 ml-2">{item.description}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Tag color="red" className="animate-pulse">
                        {item.scanResult === 'abnormal' ? '异常' : '待复检'}
                      </Tag>
                      <Button
                        size="small"
                        type="primary"
                        danger
                        onClick={() => {
                          const idleInspector = inspectors.find((i) => i.status === 'idle');
                          if (idleInspector) {
                            assignRecheck(item.id, idleInspector.id);
                          }
                        }}
                      >
                        分配复检
                      </Button>
                    </div>
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        .animate-pulse {
          animation: pulse 1.5s ease-in-out infinite;
        }
      `}</style>
    </MainLayout>
  );
}
