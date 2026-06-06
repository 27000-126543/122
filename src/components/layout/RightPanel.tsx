import React, { useMemo } from 'react';
import { Button, Space, Tooltip, Divider } from 'antd';
import {
  Car,
  Users,
  Package,
  AlertTriangle,
  PlayCircle,
  StopCircle,
  FileSpreadsheet,
  RefreshCw,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import StatCard from '@/components/common/StatCard';
import { useVehicleStore } from '@/store/useVehicleStore';
import { usePassengerStore } from '@/store/usePassengerStore';
import { useCargoStore } from '@/store/useCargoStore';
import { useStatisticsStore } from '@/store/useStatisticsStore';
import { useEmergencyStore } from '@/store/useEmergencyStore';
import { useSceneStore } from '@/store/useSceneStore';
import { useUserStore } from '@/store/useUserStore';
import type { StatCardStatus } from '@/components/common/StatCard';

export interface RightPanelProps {
  open: boolean;
  onToggle: () => void;
  className?: string;
}

export default function RightPanel({ open, onToggle, className }: RightPanelProps) {
  const { vehicles, queueCount } = useVehicleStore();
  const { passengers, highRiskPassengers } = usePassengerStore();
  const { cargos } = useCargoStore();
  const { dailyData, exportDailyReport, calculatePrediction } = useStatisticsStore();
  const { isActive, startEmergency, endEmergency } = useEmergencyStore();
  const { isEmergencyMode } = useSceneStore();
  const { hasPermission } = useUserStore();

  const todayData = dailyData[dailyData.length - 1];
  const yesterdayData = dailyData[dailyData.length - 2];

  const calculateChangeRate = (today: number, yesterday: number | undefined): number => {
    if (!yesterday || yesterday === 0) return 0;
    return ((today - yesterday) / yesterday) * 100;
  };

  const getStatusByCount = (count: number, warning: number, danger: number): StatCardStatus => {
    if (count >= danger) return 'danger';
    if (count >= warning) return 'warning';
    return 'normal';
  };

  const stats = useMemo((): Array<{
    title: string;
    value: number;
    suffix: string;
    icon: React.ReactNode;
    changeRate: number;
    status: StatCardStatus;
  }> => [
    {
      title: '车辆总数',
      value: vehicles.length,
      suffix: '辆',
      icon: <Car className="w-6 h-6" />,
      changeRate: calculateChangeRate(todayData?.totalVehicles || 0, yesterdayData?.totalVehicles),
      status: getStatusByCount(queueCount, 10, 20),
    },
    {
      title: '旅客总数',
      value: passengers.length,
      suffix: '人',
      icon: <Users className="w-6 h-6" />,
      changeRate: calculateChangeRate(todayData?.totalPassengers || 0, yesterdayData?.totalPassengers),
      status: getStatusByCount(passengers.length, 30, 50),
    },
    {
      title: '货物总数',
      value: cargos.length,
      suffix: '件',
      icon: <Package className="w-6 h-6" />,
      changeRate: calculateChangeRate(todayData?.totalCargos || 0, yesterdayData?.totalCargos),
      status: 'normal' as StatCardStatus,
    },
    {
      title: '异常事件',
      value: highRiskPassengers.length,
      suffix: '件',
      icon: <AlertTriangle className="w-6 h-6" />,
      changeRate: calculateChangeRate(todayData?.abnormalEvents || 0, yesterdayData?.abnormalEvents),
      status: getStatusByCount(highRiskPassengers.length, 2, 5),
    },
  ], [vehicles, passengers, cargos, highRiskPassengers, queueCount, todayData, yesterdayData]);

  const quickActions = useMemo(() => [
    {
      key: 'emergency',
      label: isActive ? '结束应急' : '启动应急',
      icon: isActive ? <StopCircle className="w-4 h-4" /> : <PlayCircle className="w-4 h-4" />,
      danger: true,
      onClick: () => isActive ? endEmergency() : startEmergency('other'),
      show: hasPermission(['commander']),
      active: isEmergencyMode,
    },
    {
      key: 'export',
      label: '导出报表',
      icon: <FileSpreadsheet className="w-4 h-4" />,
      onClick: () => exportDailyReport(),
      show: hasPermission(['commander', 'border', 'customs', 'quarantine']),
    },
    {
      key: 'predict',
      label: '流量预测',
      icon: <RefreshCw className="w-4 h-4" />,
      onClick: () => calculatePrediction(),
      show: hasPermission(['commander', 'border', 'customs']),
    },
    {
      key: 'settings',
      label: '系统设置',
      icon: <Settings className="w-4 h-4" />,
      onClick: () => {},
      show: hasPermission(['commander']),
    },
  ], [isActive, isEmergencyMode, hasPermission, endEmergency, startEmergency, exportDailyReport, calculatePrediction]);

  const visibleActions = quickActions.filter((a) => a.show);

  if (!open) {
    return (
      <div
        className={cn(
          'fixed right-0 top-16 bottom-0 w-12 bg-white border-l border-gray-100 flex flex-col items-center py-4 z-30 transition-all duration-300',
          className
        )}
      >
        <Tooltip title="展开面板" placement="left">
          <Button
            type="text"
            icon={<ChevronLeft className="w-5 h-5" />}
            onClick={onToggle}
            className="mb-4"
          />
        </Tooltip>
        <div className="flex flex-col gap-3">
          {visibleActions.slice(0, 4).map((action) => (
            <Tooltip key={action.key} title={action.label} placement="left">
              <Button
                type={action.active ? 'primary' : 'text'}
                danger={action.danger && !action.active}
                icon={action.icon}
                onClick={action.onClick}
                className={cn(
                  'w-10 h-10 flex items-center justify-center',
                  action.active && action.danger && 'bg-red-500 hover:bg-red-600'
                )}
              />
            </Tooltip>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'fixed right-0 top-16 bottom-0 w-80 bg-white border-l border-gray-100 flex flex-col z-30 transition-all duration-300 shadow-xl',
        className
      )}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <h3 className="font-semibold text-gray-800">实时数据</h3>
        <Tooltip title="收起面板" placement="left">
          <Button
            type="text"
            icon={<ChevronRight className="w-5 h-5" />}
            onClick={onToggle}
          />
        </Tooltip>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-1 gap-3">
          {stats.map((stat, index) => (
            <StatCard
              key={stat.title}
              icon={stat.icon}
              title={stat.title}
              value={stat.value}
              suffix={stat.suffix}
              changeRate={stat.changeRate}
              status={stat.status}
              className={cn('animate-fade-in')}
              style={{ animationDelay: `${index * 100}ms` } as React.CSSProperties}
            />
          ))}
        </div>

        <Divider className="my-4" />

        <div>
          <h4 className="text-sm font-medium text-gray-600 mb-3">快捷操作</h4>
          <Space direction="vertical" className="w-full" size={8}>
            {visibleActions.map((action) => (
              <Button
                key={action.key}
                type={action.active ? 'primary' : 'default'}
                danger={action.danger && !action.active}
                icon={action.icon}
                onClick={action.onClick}
                className={cn(
                  'w-full justify-start h-10',
                  action.active && action.danger && 'bg-red-500 hover:bg-red-600 border-red-500'
                )}
              >
                <span className="ml-2">{action.label}</span>
              </Button>
            ))}
          </Space>
        </div>

        <Divider className="my-4" />

        <div>
          <h4 className="text-sm font-medium text-gray-600 mb-3">今日概览</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">平均车辆检查时间</span>
              <span className="font-medium text-gray-800">{todayData?.avgVehicleCheckTime || 0} 分钟</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">平均旅客检查时间</span>
              <span className="font-medium text-gray-800">{todayData?.avgPassengerCheckTime || 0} 分钟</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">平均货物检查时间</span>
              <span className="font-medium text-gray-800">{todayData?.avgCargoCheckTime || 0} 分钟</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">等待车辆</span>
              <span className="font-medium text-gray-800">{queueCount} 辆</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
