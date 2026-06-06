import { create } from 'zustand';
import type { Notification, UserRole } from '../types';
import { mockNotifications } from '../utils/mockData';

interface NotificationState {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) => void;
  markAsRead: (notificationId: string) => void;
  pushToAll: (title: string, message: string, type: Notification['type'], targetRoles?: UserRole[]) => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: mockNotifications,

  addNotification: (notification) => {
    const newNotification: Notification = {
      ...notification,
      id: `notification-${Date.now()}`,
      timestamp: new Date().toISOString(),
      isRead: false,
    };
    set({ notifications: [newNotification, ...get().notifications] });
  },

  markAsRead: (notificationId) => {
    set({
      notifications: get().notifications.map((n) =>
        n.id === notificationId ? { ...n, isRead: true } : n
      ),
    });
  },

  pushToAll: (title, message, type, targetRoles) => {
    const roles = targetRoles || ['commander', 'border', 'customs', 'quarantine'];
    get().addNotification({
      type,
      title,
      message,
      targetRoles: roles,
    });
  },
}));
