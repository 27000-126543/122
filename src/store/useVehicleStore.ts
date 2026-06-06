import { create } from 'zustand';
import type { VehicleChannel, Vehicle, ChannelStatus } from '../types';
import { mockVehicleChannels, mockVehicles } from '../utils/mockData';
import { useNotificationStore } from './useNotificationStore';
import { useLogStore } from './useLogStore';
import { useUserStore } from './useUserStore';

interface VehicleState {
  channels: VehicleChannel[];
  vehicles: Vehicle[];
  queueCount: number;
  addVehicle: (vehicle: Omit<Vehicle, 'id'>) => void;
  updateChannelStatus: (channelId: string, status: ChannelStatus) => void;
  openBackupChannel: () => void;
}

export const useVehicleStore = create<VehicleState>((set, get) => ({
  channels: mockVehicleChannels,
  vehicles: mockVehicles,
  queueCount: mockVehicleChannels.reduce((sum, c) => sum + c.queueCount, 0),

  addVehicle: (vehicle) => {
    const newVehicle: Vehicle = {
      ...vehicle,
      id: `vehicle-${Date.now()}`,
    };
    
    const openChannels = get().channels.filter(c => c.status === 'open');
    const targetChannel = openChannels.reduce((prev, curr) => 
      prev.queueCount <= curr.queueCount ? prev : curr
    );
    
    const updatedChannels = get().channels.map(c => 
      c.id === targetChannel.id 
        ? { ...c, queueCount: c.queueCount + 1 }
        : c
    );
    
    const newQueueCount = updatedChannels.reduce((sum, c) => sum + c.queueCount, 0);
    
    set({
      vehicles: [...get().vehicles, newVehicle],
      channels: updatedChannels,
      queueCount: newQueueCount,
    });
    
    const user = useUserStore.getState().currentUser;
    if (user) {
      useLogStore.getState().addLog({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: '添加车辆',
        details: `添加车辆 ${newVehicle.plateNumber} 到 ${targetChannel.name}`,
        ip: '192.168.1.100',
      });
    }
    
    if (targetChannel.queueCount + 1 > 10) {
      get().openBackupChannel();
    }
  },

  updateChannelStatus: (channelId, status) => {
    set({
      channels: get().channels.map(c =>
        c.id === channelId ? { ...c, status } : c
      ),
    });
    
    const channel = get().channels.find(c => c.id === channelId);
    const user = useUserStore.getState().currentUser;
    if (user && channel) {
      useLogStore.getState().addLog({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: '更新通道状态',
        details: `${channel.name} 状态更新为 ${status}`,
        ip: '192.168.1.100',
      });
    }
  },

  openBackupChannel: () => {
    const closedBackupChannels = get().channels.filter(
      c => c.type === 'backup' && c.status === 'closed'
    );
    
    if (closedBackupChannels.length > 0) {
      const channelToOpen = closedBackupChannels[0];
      get().updateChannelStatus(channelToOpen.id, 'opening');
      
      setTimeout(() => {
        get().updateChannelStatus(channelToOpen.id, 'open');
        useNotificationStore.getState().pushToAll(
          '备用通道已开启',
          `${channelToOpen.name} 已自动开启以缓解排队压力`,
          'warning',
          ['commander', 'border']
        );
      }, 1000);
    }
  },
}));
