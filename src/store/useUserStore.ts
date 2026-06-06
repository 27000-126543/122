import { create } from 'zustand';
import type { User, UserRole } from '../types';
import { mockUser } from '../utils/mockData';
import { useLogStore } from './useLogStore';

interface UserState {
  currentUser: User | null;
  isLoggedIn: boolean;
  login: (user: User) => void;
  logout: () => void;
  hasPermission: (requiredRoles: UserRole[]) => boolean;
}

export const useUserStore = create<UserState>((set, get) => ({
  currentUser: null,
  isLoggedIn: false,

  login: (user) => {
    set({ currentUser: user, isLoggedIn: true });
    useLogStore.getState().addLog({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: '用户登录',
      details: `用户 ${user.name} 成功登录系统`,
      ip: '192.168.1.100',
    });
  },

  logout: () => {
    const user = get().currentUser;
    if (user) {
      useLogStore.getState().addLog({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: '用户登出',
        details: `用户 ${user.name} 登出系统`,
        ip: '192.168.1.100',
      });
    }
    set({ currentUser: null, isLoggedIn: false });
  },

  hasPermission: (requiredRoles) => {
    const user = get().currentUser;
    if (!user) return false;
    return requiredRoles.includes(user.role);
  },
}));

if (import.meta.env.DEV) {
  useUserStore.getState().login(mockUser);
}
