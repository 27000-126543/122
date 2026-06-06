import { useState, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Card, Table, Button, Tag, Modal, Space, Statistic, Progress, message } from 'antd';
import { CarOutlined, PlusOutlined, EyeOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import MainLayout from '@/components/MainLayout';
import { VehicleChannel, Vehicle } from '@/three/components';
import { useVehicleStore } from '@/store/useVehicleStore';
import { useUserStore } from '@/store/useUserStore';
import type { Vehicle as VehicleType, ChannelStatus } from '@/types';

const vehicleTypeNames: Record<string, string> = {
  car: '轿车',
  truck: '货车',
  bus: '客车',
};

const statusColors: Record<string, string> = {
  open: 'green',
  closed: 'default',
  backup: 'blue',
  opening: 'orange',
};

const checkStatusColors: Record<string, string> = {
  normal: 'green',
  suspicious: 'orange',
  abnormal: 'red',
};

export default function VehiclePage() {
  const { channels, vehicles, openBackupChannel, updateChannelStatus } = useVehicleStore();
  const { currentUser } = useUserStore();
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleType | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);

  const vehiclesWithPosition = useMemo((): VehicleType[] => {
    return vehicles.slice(0, 6).map((vehicle, index) => ({
      ...vehicle,
      position: [-12 + index * 4, 0, -15 + index * 3] as [number, number, number],
    }));
  }, [vehicles]);

  const handleOpenChannel = (channelId: string) => {
    updateChannelStatus(channelId, 'opening');
    setTimeout(() => {
      updateChannelStatus(channelId, 'open');
      message.success('通道已开启');
    }, 1000);
  };

  const handleCloseChannel = (channelId: string) => {
    updateChannelStatus(channelId, 'closed');
    message.success('通道已关闭');
  };

  const handleViewDetail = (vehicle: VehicleType) => {
    setSelectedVehicle(vehicle);
    setDetailModalVisible(true);
  };

  const columns = [
    {
      title: '车牌号',
      dataIndex: 'plateNumber',
      key: 'plateNumber',
      render: (text: string) => <span className="text-white font-mono">{text}</span>,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => <Tag color="blue">{vehicleTypeNames[type]}</Tag>,
    },
    {
      title: '载重',
      key: 'load',
      render: (_: unknown, record: VehicleType) => (
        <div>
          <span className="text-white">{record.load} / {record.maxLoad} 吨</span>
          <Progress
            percent={Math.round((record.load / record.maxLoad) * 100)}
            size="small"
            showInfo={false}
            strokeColor={record.load > record.maxLoad * 0.9 ? '#ef4444' : '#22c55e'}
            className="mt-1"
          />
        </div>
      ),
    },
    {
      title: '检查状态',
      dataIndex: 'checkStatus',
      key: 'checkStatus',
      render: (status: string) => (
        <Tag color={checkStatusColors[status]}>
          {status === 'normal' ? '正常' : status === 'suspicious' ? '可疑' : '异常'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: VehicleType) => (
        <Button type="link" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
          详情
        </Button>
      ),
    },
  ];

  return (
    <MainLayout>
      <div className="h-full flex p-4 gap-4">
        <Card className="w-1/2 bg-slate-800/50 border-slate-700 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-medium text-lg">3D 车辆通道监控</h3>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={openBackupChannel}
              className="bg-cyan-500 border-cyan-500"
            >
              增开备用通道
            </Button>
          </div>
          <div className="flex-1 min-h-0">
            <Canvas camera={{ position: [-10, 15, 20], fov: 50 }}>
              <color attach="background" args={['#0f172a']} />
              <ambientLight intensity={0.5} />
              <directionalLight position={[10, 20, 10]} intensity={1} />
              <VehicleChannel />
              {vehiclesWithPosition.map((vehicle) => (
                <Vehicle key={vehicle.id} vehicle={vehicle} />
              ))}
            </Canvas>
          </div>
        </Card>

        <div className="w-1/2 flex flex-col gap-4">
          <Card className="bg-slate-800/50 border-slate-700">
            <h3 className="text-white font-medium text-lg mb-4">通道状态</h3>
            <div className="grid grid-cols-4 gap-3">
              {channels.map((channel) => (
                <div
                  key={channel.id}
                  className="p-3 rounded-lg bg-slate-700/50 border border-slate-600"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white text-sm font-medium">{channel.name}</span>
                    <Tag color={statusColors[channel.status]} className="m-0">
                      {channel.status === 'open' ? '开放' : channel.status === 'closed' ? '关闭' : channel.status === 'backup' ? '备用' : '开启中'}
                    </Tag>
                  </div>
                  <Statistic
                    title={<span className="text-gray-400 text-xs">排队车辆</span>}
                    value={channel.queueCount}
                    valueStyle={{ color: '#60a5fa', fontSize: '20px' }}
                    className="mb-2"
                  />
                  {channel.currentVehicle && (
                    <div className="text-xs text-gray-400">
                      当前: {channel.currentVehicle.plateNumber}
                    </div>
                  )}
                  <div className="flex gap-1 mt-2">
                    {channel.status === 'closed' && (
                      <Button
                        size="small"
                        icon={<CheckCircleOutlined />}
                        onClick={() => handleOpenChannel(channel.id)}
                        className="flex-1 text-xs"
                      >
                        开启
                      </Button>
                    )}
                    {channel.status === 'open' && (
                      <Button
                        size="small"
                        danger
                        icon={<CloseCircleOutlined />}
                        onClick={() => handleCloseChannel(channel.id)}
                        className="flex-1 text-xs"
                      >
                        关闭
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="flex-1 bg-slate-800/50 border-slate-700 overflow-hidden flex flex-col">
            <h3 className="text-white font-medium text-lg mb-4">车辆列表</h3>
            <Table
              dataSource={vehicles}
              columns={columns}
              rowKey="id"
              size="small"
              className="flex-1 overflow-auto"
              pagination={{ pageSize: 6 }}
            />
          </Card>
        </div>
      </div>

      <Modal
        title="车辆详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
        ]}
      >
        {selectedVehicle && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-gray-400 text-sm">车牌号</label>
                <p className="text-white font-mono text-lg">{selectedVehicle.plateNumber}</p>
              </div>
              <div>
                <label className="text-gray-400 text-sm">车辆类型</label>
                <p className="text-white">{vehicleTypeNames[selectedVehicle.type]}</p>
              </div>
              <div>
                <label className="text-gray-400 text-sm">当前载重</label>
                <p className="text-white">{selectedVehicle.load} 吨</p>
              </div>
              <div>
                <label className="text-gray-400 text-sm">最大载重</label>
                <p className="text-white">{selectedVehicle.maxLoad} 吨</p>
              </div>
              <div>
                <label className="text-gray-400 text-sm">检查状态</label>
                <p>
                  <Tag color={checkStatusColors[selectedVehicle.checkStatus]}>
                    {selectedVehicle.checkStatus === 'normal' ? '正常' : selectedVehicle.checkStatus === 'suspicious' ? '可疑' : '异常'}
                  </Tag>
                </p>
              </div>
              <div>
                <label className="text-gray-400 text-sm">当前状态</label>
                <p className="text-white">
                  {selectedVehicle.status === 'waiting' ? '等待中' : selectedVehicle.status === 'inspecting' ? '检查中' : selectedVehicle.status === 'pass' ? '已通过' : '已拒绝'}
                </p>
              </div>
            </div>
            <div>
              <label className="text-gray-400 text-sm">载重比例</label>
              <Progress
                percent={Math.round((selectedVehicle.load / selectedVehicle.maxLoad) * 100)}
                strokeColor={selectedVehicle.load > selectedVehicle.maxLoad * 0.9 ? '#ef4444' : '#22c55e'}
              />
            </div>
          </div>
        )}
      </Modal>
    </MainLayout>
  );
}
