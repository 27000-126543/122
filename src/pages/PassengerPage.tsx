import { useState, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Card, Table, Button, Tag, Statistic, Progress, Switch, message, Alert } from 'antd';
import { UserOutlined, WarningOutlined, TeamOutlined, StopOutlined } from '@ant-design/icons';
import MainLayout from '@/components/MainLayout';
import { PassengerHall, Passenger } from '@/three/components';
import { usePassengerStore } from '@/store/usePassengerStore';
import type { DensityLevel, Passenger as PassengerType } from '@/types';

const densityConfig: Record<DensityLevel, { color: string; bgColor: string; label: string; threshold: number }> = {
  normal: { color: '#22c55e', bgColor: 'bg-green-500/20', label: '正常', threshold: 50 },
  warning: { color: '#f59e0b', bgColor: 'bg-yellow-500/20', label: '警告', threshold: 80 },
  danger: { color: '#ef4444', bgColor: 'bg-red-500/20', label: '危险', threshold: 100 },
};

const riskLevelColors: Record<string, string> = {
  low: 'green',
  medium: 'orange',
  high: 'red',
};

export default function PassengerPage() {
  const { checkCounters, passengers, highRiskPassengers, densityLevel, updateDensityLevel, updateCounterQueue } = usePassengerStore();
  const [flowRestricted, setFlowRestricted] = useState(false);

  const totalQueue = checkCounters.reduce((sum, c) => sum + c.queueCount, 0);
  const totalPassengers = passengers.length;
  const currentDensity = Math.min(100, Math.round((totalPassengers / 100) * 100));

  const passengersWithPosition = useMemo((): PassengerType[] => {
    return passengers.slice(0, 15).map((passenger, index) => ({
      ...passenger,
      position: [-8 + (index % 5) * 4, 0, -8 + Math.floor(index / 5) * 5] as [number, number, number],
    }));
  }, [passengers]);

  const handleDensityChange = (level: DensityLevel) => {
    updateDensityLevel(level);
    message.info(`密度等级已更新为: ${densityConfig[level].label}`);
  };

  const handleFlowRestrict = (checked: boolean) => {
    setFlowRestricted(checked);
    if (checked) {
      message.warning('已启动限流控制');
    } else {
      message.success('已解除限流控制');
    }
  };

  const counterColumns = [
    {
      title: '检查台',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => <span className="text-white">{text}</span>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'open' ? 'green' : 'default'}>
          {status === 'open' ? '开放' : '关闭'}
        </Tag>
      ),
    },
    {
      title: '排队人数',
      dataIndex: 'queueCount',
      key: 'queueCount',
      render: (count: number) => (
        <span className={count > 5 ? 'text-red-400' : count > 3 ? 'text-yellow-400' : 'text-white'}>
          {count}
        </span>
      ),
    },
    {
      title: '平均等待时间',
      dataIndex: 'avgWaitTime',
      key: 'avgWaitTime',
      render: (time: number) => <span className="text-white">{time} 秒</span>,
    },
    {
      title: '操作员',
      dataIndex: 'operator',
      key: 'operator',
      render: (text: string) => <span className="text-gray-300">{text || '-'}</span>,
    },
  ];

  const highRiskColumns = [
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => <span className="text-red-400 font-medium">{text}</span>,
    },
    {
      title: '护照号',
      dataIndex: 'passportNumber',
      key: 'passportNumber',
      render: (text: string) => <span className="text-white font-mono">{text}</span>,
    },
    {
      title: '风险等级',
      dataIndex: 'riskLevel',
      key: 'riskLevel',
      render: (level: string) => <Tag color={riskLevelColors[level]}>高风险</Tag>,
    },
    {
      title: '原因',
      dataIndex: 'highRiskReason',
      key: 'highRiskReason',
      render: (text: string) => <span className="text-gray-300">{text}</span>,
    },
  ];

  return (
    <MainLayout>
      <div className="h-full flex p-4 gap-4">
        <Card className="w-1/2 bg-slate-800/50 border-slate-700 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-medium text-lg">3D 旅客大厅监控</h3>
            <div className="flex items-center gap-2">
              <span className="text-gray-400 text-sm">限流控制</span>
              <Switch checked={flowRestricted} onChange={handleFlowRestrict} />
            </div>
          </div>

          <div className="flex gap-4 mb-4">
            <Card className="flex-1 bg-slate-700/50 border-slate-600 p-3">
              <Statistic
                title={<span className="text-gray-400 text-xs">当前旅客</span>}
                value={totalPassengers}
                prefix={<TeamOutlined />}
                valueStyle={{ color: '#60a5fa', fontSize: '18px' }}
              />
            </Card>
            <Card className="flex-1 bg-slate-700/50 border-slate-600 p-3">
              <Statistic
                title={<span className="text-gray-400 text-xs">排队总数</span>}
                value={totalQueue}
                valueStyle={{ color: '#f59e0b', fontSize: '18px' }}
              />
            </Card>
            <Card className="flex-1 bg-slate-700/50 border-slate-600 p-3">
              <Statistic
                title={<span className="text-gray-400 text-xs">高风险</span>}
                value={highRiskPassengers.length}
                prefix={<WarningOutlined />}
                valueStyle={{ color: '#ef4444', fontSize: '18px' }}
              />
            </Card>
          </div>

          <div className={`p-4 rounded-lg ${densityConfig[densityLevel].bgColor} mb-4`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-white font-medium">人员密度预警</span>
              <Tag color={densityConfig[densityLevel].color === '#22c55e' ? 'green' : densityConfig[densityLevel].color === '#f59e0b' ? 'orange' : 'red'}>
                {densityConfig[densityLevel].label}
              </Tag>
            </div>
            <Progress
              percent={currentDensity}
              strokeColor={densityConfig[densityLevel].color}
              showInfo={false}
              className="mb-3"
            />
            <div className="flex gap-2">
              {(['normal', 'warning', 'danger'] as DensityLevel[]).map((level) => (
                <Button
                  key={level}
                  size="small"
                  type={densityLevel === level ? 'primary' : 'default'}
                  onClick={() => handleDensityChange(level)}
                  className={densityLevel === level ? '' : 'bg-slate-700 border-slate-600 text-white'}
                >
                  {densityConfig[level].label}
                </Button>
              ))}
            </div>
          </div>

          {densityLevel === 'danger' && (
            <Alert
              message="人员密度达到危险级别"
              description="请立即增开检查台或启动限流措施"
              type="error"
              showIcon
              className="mb-4"
            />
          )}

          <div className="flex-1 min-h-0">
            <Canvas camera={{ position: [0, 20, 25], fov: 50 }}>
              <color attach="background" args={['#0f172a']} />
              <ambientLight intensity={0.5} />
              <directionalLight position={[10, 20, 10]} intensity={1} />
              <PassengerHall />
              {passengersWithPosition.map((passenger) => (
                <Passenger key={passenger.id} passenger={passenger} />
              ))}
            </Canvas>
          </div>
        </Card>

        <div className="w-1/2 flex flex-col gap-4">
          <Card className="bg-slate-800/50 border-slate-700 flex-1 overflow-hidden flex flex-col">
            <h3 className="text-white font-medium text-lg mb-4">检查台状态</h3>
            <Table
              dataSource={checkCounters}
              columns={counterColumns}
              rowKey="id"
              size="small"
              pagination={false}
            />
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 flex-1 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-medium text-lg">高风险旅客</h3>
              <Button
                type="primary"
                danger
                size="small"
                icon={<StopOutlined />}
                onClick={() => message.warning('已通知相关部门处理')}
              >
                启动排查
              </Button>
            </div>
            <Table
              dataSource={highRiskPassengers}
              columns={highRiskColumns}
              rowKey="id"
              size="small"
              pagination={{ pageSize: 4 }}
            />
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}
