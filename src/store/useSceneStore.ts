import { create } from 'zustand';
import type { AreaType, PathPoint } from '../types';
import { useLogStore } from './useLogStore';
import { useUserStore } from './useUserStore';

interface SceneState {
  activeArea: AreaType;
  cameraPosition: PathPoint;
  isEmergencyMode: boolean;
  switchArea: (area: AreaType) => void;
  setCameraPosition: (position: PathPoint) => void;
  setEmergencyMode: (active: boolean) => void;
}

export const useSceneStore = create<SceneState>((set, get) => ({
  activeArea: 'overview',
  cameraPosition: [0, 10, 20],
  isEmergencyMode: false,

  switchArea: (area) => {
    set({ activeArea: area });
    const user = useUserStore.getState().currentUser;
    if (user) {
      useLogStore.getState().addLog({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: '切换区域',
        details: `切换到 ${area} 区域视图`,
        ip: '192.168.1.100',
      });
    }
  },

  setCameraPosition: (position) => {
    set({ cameraPosition: position });
  },

  setEmergencyMode: (active) => {
    set({ isEmergencyMode: active });
    const user = useUserStore.getState().currentUser;
    if (user) {
      useLogStore.getState().addLog({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: '切换应急模式',
        details: active ? '启动应急模式' : '关闭应急模式',
        ip: '192.168.1.100',
      });
    }
  },
}));
