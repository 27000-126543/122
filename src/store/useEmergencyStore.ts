import { create } from 'zustand';
import type { EmergencyType, PathPoint } from '../types';
import { mockEvacuationPaths, mockResponsePaths } from '../utils/mockData';
import { useNotificationStore } from './useNotificationStore';
import { useLogStore } from './useLogStore';
import { useUserStore } from './useUserStore';
import { useSceneStore } from './useSceneStore';

interface EmergencyState {
  isActive: boolean;
  eventType: EmergencyType | null;
  evacuationPaths: PathPoint[][];
  responsePaths: PathPoint[][];
  startEmergency: (type: EmergencyType) => void;
  endEmergency: () => void;
}

export const useEmergencyStore = create<EmergencyState>((set, get) => ({
  isActive: false,
  eventType: null,
  evacuationPaths: mockEvacuationPaths,
  responsePaths: mockResponsePaths,

  startEmergency: (type) => {
    set({
      isActive: true,
      eventType: type,
    });

    useSceneStore.getState().setEmergencyMode(true);

    const user = useUserStore.getState().currentUser;
    if (user) {
      useLogStore.getState().addLog({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: '启动应急预案',
        details: `启动 ${type} 应急预案`,
        ip: '192.168.1.100',
      });
    }

    const eventTypeNames: Record<EmergencyType, string> = {
      fire: '火灾',
      terrorist: '恐怖袭击',
      epidemic: '疫情',
      other: '其他',
    };

    useNotificationStore.getState().pushToAll(
      '紧急警报',
      `${eventTypeNames[type]}警报！请所有人员立即按照应急预案疏散和响应！`,
      'danger',
      ['commander', 'border', 'customs', 'quarantine']
    );
  },

  endEmergency: () => {
    const eventType = get().eventType;
    set({
      isActive: false,
      eventType: null,
    });

    useSceneStore.getState().setEmergencyMode(false);

    const user = useUserStore.getState().currentUser;
    if (user && eventType) {
      useLogStore.getState().addLog({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: '结束应急预案',
        details: `结束 ${eventType} 应急预案`,
        ip: '192.168.1.100',
      });
    }

    useNotificationStore.getState().pushToAll(
      '警报解除',
      '紧急状态已解除，请恢复正常工作秩序',
      'success',
      ['commander', 'border', 'customs', 'quarantine']
    );
  },
}));
