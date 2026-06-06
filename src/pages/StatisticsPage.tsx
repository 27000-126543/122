import { useMemo } from 'react';
import { Card, Row, Col, Statistic, Button, message } from 'antd';
import { CarOutlined, UserOutlined, InboxOutlined, WarningOutlined, ClockCircleOutlined, DownloadOutlined, BarChartOutlined } from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import MainLayout from '@/components/MainLayout';
import { useStatisticsStore } from '@/store/useStatisticsStore';
import { useVehicleStore } from '@/store/useVehicleStore';
import { usePassengerStore } from '@/store/usePassengerStore';
import { useCargoStore } from '@/store/useCargoStore';
import { exportAndDownloadDailyReport } from '@/utils/excelExport';
import { generateAbnormalEvents } from '@/utils/mockData';

const CHART_BASE_STYLE = { height: 300, theme: 'dark' as const };

const getTooltipStyle = () => ({
  trigger: 'axis' as const,
  backgroundColor: 'rgba(30, 41, 59, 0.9)',
  borderColor: '#475569',
  textStyle: { color: '#fff' },
});

const getAxisStyle = (color: string, name?: string) => ({
  type: 'value' as const,
  name,
  nameTextStyle: { color: '#94a3b8' },
  axisLine: { lineStyle: { color: '#475569' } },
  axisLabel: { color: '#94a3b8' },
  splitLine: { lineStyle: { color: '#334155' } },
});

const getAreaGradient = (c: string) => ({
  type: 'linear' as const,
  x: 0, y: 0, x2: 0, y2: 1,
  colorStops: [{ offset: 0, color: `rgba(${c}, 0.3)` }, { offset: 1, color: `rgba(${c}, 0)` }],
});

const STAT_CARDS_CONFIG = [
  { key: 'totalVehicles', title: '今日车辆', icon: <CarOutlined />, color: '#60a5fa' },
  { key: 'totalPassengers', title: '今日旅客', icon: <UserOutlined />, color: '#4ade80' },
  { key: 'totalCargos', title: '今日货物', icon: <InboxOutlined />, color: '#facc15' },
  { key: 'abnormalEvents', title: '异常事件', icon: <WarningOutlined />, color: '#f87171' },
  { key: 'avgVehicleCheckTime', title: '车辆平均检查时间', suffix: '分钟', icon: <ClockCircleOutlined />, color: '#a78bfa' },
  { key: 'avgPassengerCheckTime', title: '旅客平均检查时间', suffix: '分钟', icon: <ClockCircleOutlined />, color: '#f472b6' },
];

const TIME_STATS = [
  { key: 'avgVehicleCheckTime', label: '车辆检查', max: 15, color: 'from-blue-500 to-blue-400' },
  { key: 'avgPassengerCheckTime', label: '旅客检查', max: 10, color: 'from-green-500 to-green-400' },
  { key: 'avgCargoCheckTime', label: '货物检查', max: 20, color: 'from-yellow-500 to-yellow-400' },
];

export default function StatisticsPage() {
  const { dailyData, flowPrediction, suggestedWindows, calculatePrediction } = useStatisticsStore();
  const { vehicles } = useVehicleStore();
  const { passengers } = usePassengerStore();
  const { cargos } = useCargoStore();

  const todayData = dailyData[dailyData.length - 1];
  const abnormalEvents = useMemo(() => generateAbnormalEvents(10), []);

  const handleExportReport = async () => {
    try {
      await exportAndDownloadDailyReport({ overview: todayData, vehicles, passengers, abnormalEvents });
      message.success('日报导出成功');
    } catch {
      message.error('导出失败，请重试');
    }
  };

  const predictionOption = useMemo(() => ({
    tooltip: getTooltipStyle(),
    legend: { data: ['实际流量', '预测流量'], textStyle: { color: '#94a3b8' }, top: 0 },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '15%', containLabel: true },
    xAxis: {
      type: 'category' as const,
      boundaryGap: false,
      data: flowPrediction.map((p) => p.time),
      axisLine: { lineStyle: { color: '#475569' } },
      axisLabel: { color: '#94a3b8' },
    },
    yAxis: getAxisStyle('人次'),
    series: [
      {
        name: '实际流量',
        type: 'line' as const,
        smooth: true,
        data: flowPrediction.map((p) => p.actualPassengers || null),
        itemStyle: { color: '#22c55e' },
        areaStyle: { color: getAreaGradient('34, 197, 94') },
      },
      {
        name: '预测流量',
        type: 'line' as const,
        smooth: true,
        lineStyle: { type: 'dashed' as const },
        data: flowPrediction.map((p) => p.predictedPassengers),
        itemStyle: { color: '#06b6d4' },
        areaStyle: { color: getAreaGradient('6, 182, 212') },
      },
    ],
  }), [flowPrediction]);

  const channelFlowOption = useMemo(() => ({
    tooltip: getTooltipStyle(),
    grid: { left: '3%', right: '4%', bottom: '3%', top: '10%', containLabel: true },
    xAxis: {
      type: 'category' as const,
      data: todayData?.channelData.map((c) => c.name) || [],
      axisLine: { lineStyle: { color: '#475569' } },
      axisLabel: { color: '#94a3b8', rotate: 30 },
    },
    yAxis: getAxisStyle('通行量'),
    series: [{
      type: 'bar' as const,
      data: todayData?.channelData.map((c) => c.count) || [],
      itemStyle: {
        color: getAreaGradient('96, 165, 250'),
        borderRadius: [4, 4, 0, 0],
      },
    }],
  }), [todayData]);

  const renderStatCard = (config: typeof STAT_CARDS_CONFIG[0]) => (
    <Col xs={12} sm={8} md={4} key={config.key}>
      <Card className="bg-slate-800/50 border-slate-700 h-full">
        <Statistic
          title={<span className="text-gray-400">{config.title}</span>}
          value={(todayData?.[config.key as keyof typeof todayData] as number) || 0}
          suffix={config.suffix}
          prefix={<span style={{ color: config.color }}>{config.icon}</span>}
          valueStyle={{ color: config.color }}
        />
      </Card>
    </Col>
  );

  const renderTimeStat = (stat: typeof TIME_STATS[0]) => {
    const value = (todayData?.[stat.key as keyof typeof todayData] as number) || 0;
    return (
      <div key={stat.key}>
        <div className="flex justify-between mb-2">
          <span className="text-gray-400">{stat.label}</span>
          <span className="text-white">{value} 分钟</span>
        </div>
        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
          <div className={`h-full bg-gradient-to-r ${stat.color} rounded-full transition-all`} style={{ width: `${Math.min(100, (value / stat.max) * 100)}%` }} />
        </div>
      </div>
    );
  };

  const renderChartCard = (title: string, option: object, extra?: React.ReactNode) => (
    <Card title={<span className="text-white">{title}</span>} extra={extra} className="bg-slate-800/50 border-slate-700">
      <ReactECharts option={option} {...CHART_BASE_STYLE} />
    </Card>
  );

  return (
    <MainLayout>
      <div className="h-full overflow-auto p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white text-2xl font-bold flex items-center gap-2"><BarChartOutlined />数据统计中心</h2>
          <Button type="primary" icon={<DownloadOutlined />} onClick={handleExportReport} className="bg-gradient-to-r from-cyan-500 to-blue-500 border-none">
            导出当日通关日报Excel
          </Button>
        </div>

        <Row gutter={[16, 16]} className="mb-4">{STAT_CARDS_CONFIG.map(renderStatCard)}</Row>

        <Row gutter={[16, 16]} className="mb-4">
          <Col xs={24} lg={16}>
            {renderChartCard('流量预测（未来2小时）', predictionOption, <Button size="small" onClick={calculatePrediction}>重新计算</Button>)}
          </Col>
          <Col xs={24} lg={8}>
            <Card title={<span className="text-white">智能窗口建议</span>} className="bg-slate-800/50 border-slate-700 h-full">
              <div className="h-full flex flex-col items-center justify-center">
                <div className="text-6xl font-bold text-cyan-400 mb-2">{suggestedWindows}</div>
                <div className="text-gray-400 mb-4">建议开放窗口数</div>
                <div className="text-sm text-gray-500 text-center px-4">根据当前流量预测，建议开放 {suggestedWindows} 个检查窗口以应对客流高峰</div>
              </div>
            </Card>
          </Col>
        </Row>

        <Row gutter={[16, 16]}>
          <Col xs={24} lg={14}>{renderChartCard('各通道流量统计', channelFlowOption)}</Col>
          <Col xs={24} lg={10}>
            <Card title={<span className="text-white">平均检查时间统计</span>} className="bg-slate-800/50 border-slate-700">
              <div className="space-y-6">{TIME_STATS.map(renderTimeStat)}</div>
            </Card>
          </Col>
        </Row>
      </div>
    </MainLayout>
  );
}
