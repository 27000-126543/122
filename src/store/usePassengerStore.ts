import { create } from 'zustand';
import type { CheckCounter, Passenger, DensityLevel } from '../types';
import { mockCheckCounters, mockPassengers } from '../utils/mockData';
import { useNotificationStore } from './useNotificationStore';
import { useLogStore } from './useLogStore';
import { useUserStore } from './useUserStore';

interface PassengerState {
  checkCounters: CheckCounter[];
  passengers: Passenger[];
  highRiskPassengers: Passenger[];
  densityLevel: DensityLevel;
  updateCounterQueue: (counterId: string, queueCount: number) => void;
  markHighRisk: (passengerId: string, reason: string) => void;
  updateDensityLevel: (level: DensityLevel) => void;
}

export const usePassengerStore = create<PassengerState>((set, get) => ({
  checkCounters: mockCheckCounters,
  passengers: mockPassengers,
  highRiskPassengers: mockPassengers.filter(p => p.isHighRisk),
  densityLevel: 'normal',

  updateCounterQueue: (counterId, queueCount) => {
    set({
      checkCounters: get().checkCounters.map(c =>
        c.id === counterId ? { ...c, queueCount } : c
      ),
    });

    const counter = get().checkCounters.find(c => c.id === counterId);
    const user = useUserStore.getState().currentUser;
    if (user && counter) {
      useLogStore.getState().addLog({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: '更新查验台排队',
        details: `${counter.name} 排队人数更新为 ${queueCount}`,
        ip: '192.168.1.100',
      });
    }
  },

  markHighRisk: (passengerId, reason) => {
    const updatedPassengers = get().passengers.map(p =>
      p.id === passengerId
        ? { ...p, isHighRisk: true, highRiskReason: reason, riskLevel: 'high' as const }
        : p
    );

    set({
      passengers: updatedPassengers,
      highRiskPassengers: updatedPassengers.filter(p => p.isHighRisk),
    });

    const passenger = get().passengers.find(p => p.id === passengerId);
    const user = useUserStore.getState().currentUser;
    if (user && passenger) {
      useLogStore.getState().addLog({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: '标记高风险旅客',
        details: `旅客 ${passenger.name} 被标记为高风险，原因：${reason}`,
        ip: '192.168.1.100',
      });
    }

    useNotificationStore.getState().pushToAll(
      '高风险旅客预警',
      `旅客 ${passenger?.name} 被标记为高风险，原因：${reason}`,
      'danger',
      ['commander', 'border', 'customs', 'quarantine']
    );
  },

  updateDensityLevel: (level) => {
    set({ densityLevel: level });
    
    const user = useUserStore.getState().currentUser;
    if (user) {
      useLogStore.getState().addLog({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: '更新密度等级',
        details: `人员密度等级更新为 ${level}`,
        ip: '192.168.1.100',
      });
    }

    if (level === 'warning') {
      useNotificationStore.getState().pushToAll(
        '人员密度预警',
        '当前人员密度达到预警级别，请增加查验通道',
        'warning',
        ['commander', 'border']
      );
    } else if (level === 'danger') {
      useNotificationStore.getState().pushToAll(
        '人员密度告警',
        '当前人员密度达到危险级别，请立即启动应急预案',
        'danger',
        ['commander', 'border', 'customs', 'quarantine']
      );
    }
  },
}));
