import { create } from 'zustand';
import type { XrayMachine, Cargo, Inspector, PathPoint } from '../types';
import { mockXrayMachines, mockCargos, mockInspectors } from '../utils/mockData';
import { useNotificationStore } from './useNotificationStore';
import { useLogStore } from './useLogStore';
import { useUserStore } from './useUserStore';

interface CargoState {
  xrayMachines: XrayMachine[];
  cargos: Cargo[];
  inspectors: Inspector[];
  scanCargo: (cargoId: string, machineId: string) => void;
  assignRecheck: (cargoId: string, inspectorId: string) => void;
}

const calculateDistance = (p1: PathPoint, p2: PathPoint): number => {
  return Math.sqrt(
    Math.pow(p1[0] - p2[0], 2) +
    Math.pow(p1[1] - p2[1], 2) +
    Math.pow(p1[2] - p2[2], 2)
  );
};

export const useCargoStore = create<CargoState>((set, get) => ({
  xrayMachines: mockXrayMachines,
  cargos: mockCargos,
  inspectors: mockInspectors,

  scanCargo: (cargoId, machineId) => {
    const cargo = get().cargos.find(c => c.id === cargoId);
    if (!cargo) return;

    set({
      xrayMachines: get().xrayMachines.map(m =>
        m.id === machineId
          ? { ...m, status: 'scanning' as const, currentCargo: cargo, scanProgress: 0 }
          : m
      ),
    });

    const simulateScan = () => {
      const machine = get().xrayMachines.find(m => m.id === machineId);
      if (!machine) return;

      if (machine.scanProgress < 100) {
        set({
          xrayMachines: get().xrayMachines.map(m =>
            m.id === machineId
              ? { ...m, scanProgress: Math.min(m.scanProgress + 20, 100) }
              : m
          ),
        });
        setTimeout(simulateScan, 200);
      } else {
        const scanResults: ('normal' | 'suspicious' | 'abnormal')[] = ['normal', 'suspicious', 'abnormal'];
        const result = scanResults[Math.floor(Math.random() * scanResults.length)];

        set({
          cargos: get().cargos.map(c =>
            c.id === cargoId
              ? { ...c, scanResult: result, isRecheckRequired: result !== 'normal' }
              : c
          ),
          xrayMachines: get().xrayMachines.map(m =>
            m.id === machineId
              ? { ...m, status: 'idle' as const, currentCargo: null, scanProgress: 0 }
              : m
          ),
        });

        const user = useUserStore.getState().currentUser;
        if (user) {
          useLogStore.getState().addLog({
            userId: user.id,
            userName: user.name,
            userRole: user.role,
            action: '货物扫描',
            details: `货物 ${cargo.trackingNumber} 扫描结果：${result}`,
            ip: '192.168.1.100',
          });
        }

        if (result !== 'normal') {
          useNotificationStore.getState().pushToAll(
            '货物扫描异常',
            `货物 ${cargo.trackingNumber} 扫描结果为 ${result}，需要复检`,
            result === 'abnormal' ? 'danger' : 'warning',
            ['commander', 'customs']
          );

          const idleInspectors = get().inspectors.filter(i => i.status === 'idle');
          if (idleInspectors.length > 0) {
            const nearestInspector = idleInspectors.reduce((prev, curr) => {
              const prevDist = calculateDistance(prev.position, cargo.position);
              const currDist = calculateDistance(curr.position, cargo.position);
              return currDist < prevDist ? curr : prev;
            });
            get().assignRecheck(cargoId, nearestInspector.id);
          }
        }
      }
    };

    setTimeout(simulateScan, 200);
  },

  assignRecheck: (cargoId, inspectorId) => {
    const updatedCargos = get().cargos.map(c =>
      c.id === cargoId ? { ...c, assignedInspector: inspectorId } : c
    );

    const updatedInspectors = get().inspectors.map(i =>
      i.id === inspectorId
        ? { ...i, status: 'busy' as const, currentTask: cargoId }
        : i
    );

    set({
      cargos: updatedCargos,
      inspectors: updatedInspectors,
    });

    const cargo = get().cargos.find(c => c.id === cargoId);
    const inspector = get().inspectors.find(i => i.id === inspectorId);
    const user = useUserStore.getState().currentUser;

    if (user && cargo && inspector) {
      useLogStore.getState().addLog({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: '分配复检任务',
        details: `将货物 ${cargo.trackingNumber} 分配给 ${inspector.name} 进行复检`,
        ip: '192.168.1.100',
      });
    }

    useNotificationStore.getState().pushToAll(
      '复检任务分配',
      `查验员 ${inspector?.name} 已被分配处理货物 ${cargo?.trackingNumber} 的复检`,
      'info',
      ['commander', 'customs']
    );
  },
}));
