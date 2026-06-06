import { create } from 'zustand';
import * as XLSX from 'xlsx';
import type { DailyStatistics, FlowPrediction } from '../types';
import { mockDailyData, mockFlowPrediction } from '../utils/mockData';
import { useLogStore } from './useLogStore';
import { useUserStore } from './useUserStore';
import { useVehicleStore } from './useVehicleStore';
import { usePassengerStore } from './usePassengerStore';
import { useCargoStore } from './useCargoStore';

interface StatisticsState {
  dailyData: DailyStatistics[];
  flowPrediction: FlowPrediction[];
  suggestedWindows: number;
  calculatePrediction: () => void;
  exportDailyReport: (date?: string) => void;
}

export const useStatisticsStore = create<StatisticsState>((set, get) => ({
  dailyData: mockDailyData,
  flowPrediction: mockFlowPrediction,
  suggestedWindows: 5,

  calculatePrediction: () => {
    const { vehicles } = useVehicleStore.getState();
    const { passengers } = usePassengerStore.getState();
    const { cargos } = useCargoStore.getState();

    const totalPassengers = passengers.length;
    const basePrediction = Math.max(600, totalPassengers * 1.2);

    const updatedPrediction: FlowPrediction[] = [
      { time: '08:00', predictedPassengers: Math.round(basePrediction * 0.5), suggestedWindows: 3 },
      { time: '10:00', predictedPassengers: Math.round(basePrediction * 1.0), suggestedWindows: 6 },
      { time: '12:00', predictedPassengers: Math.round(basePrediction * 0.75), suggestedWindows: 4 },
      { time: '14:00', predictedPassengers: Math.round(basePrediction * 0.9), suggestedWindows: 5 },
      { time: '16:00', predictedPassengers: Math.round(basePrediction * 1.2), suggestedWindows: 7 },
      { time: '18:00', predictedPassengers: Math.round(basePrediction * 0.65), suggestedWindows: 4 },
    ];

    const maxSuggested = Math.max(...updatedPrediction.map(p => p.suggestedWindows));

    set({
      flowPrediction: updatedPrediction,
      suggestedWindows: maxSuggested,
    });

    const user = useUserStore.getState().currentUser;
    if (user) {
      useLogStore.getState().addLog({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: '计算流量预测',
        details: `重新计算流量预测，建议开放 ${maxSuggested} 个窗口`,
        ip: '192.168.1.100',
      });
    }
  },

  exportDailyReport: (date) => {
    const { vehicles } = useVehicleStore.getState();
    const { passengers, checkCounters } = usePassengerStore.getState();
    const { cargos, xrayMachines } = useCargoStore.getState();

    const reportDate = date || new Date().toISOString().split('T')[0];

    const reportData = {
      '日期': reportDate,
      '总车辆数': vehicles.length,
      '总旅客数': passengers.length,
      '总货物数': cargos.length,
      '开放通道数': checkCounters.filter(c => c.status === 'open').length,
      'X光机数量': xrayMachines.length,
      '高风险旅客数': passengers.filter(p => p.isHighRisk).length,
      '待复检货物数': cargos.filter(c => c.isRecheckRequired).length,
      '生成时间': new Date().toISOString(),
    };

    const worksheet = XLSX.utils.json_to_sheet([reportData]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, '日报表');

    const channelData = checkCounters.map(c => ({
      '通道名称': c.name,
      '状态': c.status,
      '排队人数': c.queueCount,
      '平均等待时间(分钟)': c.avgWaitTime,
      '操作员': c.operator,
    }));
    const channelSheet = XLSX.utils.json_to_sheet(channelData);
    XLSX.utils.book_append_sheet(workbook, channelSheet, '通道数据');

    const passengerData = passengers.map(p => ({
      '旅客姓名': p.name,
      '护照号': p.passportNumber,
      '风险等级': p.riskLevel,
      '状态': p.status,
      '是否高风险': p.isHighRisk ? '是' : '否',
      '高风险原因': p.highRiskReason || '',
    }));
    const passengerSheet = XLSX.utils.json_to_sheet(passengerData);
    XLSX.utils.book_append_sheet(workbook, passengerSheet, '旅客数据');

    XLSX.writeFile(workbook, `daily-report-${reportDate}.xlsx`);

    const user = useUserStore.getState().currentUser;
    if (user) {
      useLogStore.getState().addLog({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: '导出日报表',
        details: `导出 ${reportDate} 的日报表`,
        ip: '192.168.1.100',
      });
    }
  },
}));
