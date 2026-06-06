import type { Vehicle, Passenger, Cargo, XrayMachine, UserRole, PathPoint } from '@/types';

export const createMockVehicle = (id: string, position: [number, number, number], type: Vehicle['type'] = 'car'): Vehicle => ({
  id,
  plateNumber: `京A${Math.floor(Math.random() * 90000 + 10000)}`,
  type,
  load: Math.floor(Math.random() * 5000),
  maxLoad: 10000,
  status: 'waiting',
  checkStatus: 'normal',
  position,
});

export const createMockPassenger = (id: string, position: [number, number, number], riskLevel: Passenger['riskLevel'] = 'low'): Passenger => ({
  id,
  name: `旅客${id}`,
  passportNumber: `P${Math.floor(Math.random() * 90000000 + 10000000)}`,
  riskLevel,
  status: 'waiting',
  position,
  checkCounterId: null,
  isHighRisk: riskLevel === 'high',
  highRiskReason: riskLevel === 'high' ? '体温异常' : undefined,
});

export const createMockCargo = (id: string, position: [number, number, number], scanResult: Cargo['scanResult'] = 'pending'): Cargo => ({
  id,
  trackingNumber: `CN${Math.floor(Math.random() * 9000000000 + 1000000000)}`,
  description: '货物描述',
  weight: Math.floor(Math.random() * 1000),
  scanResult,
  isRecheckRequired: scanResult === 'suspicious',
  assignedInspector: null,
  position,
});

export const createMockXrayMachine = (id: string, position: [number, number, number], status: XrayMachine['status'] = 'idle'): XrayMachine => ({
  id,
  name: `X光机${id}`,
  status,
  currentCargo: null,
  scanProgress: status === 'scanning' ? Math.floor(Math.random() * 100) : 0,
});

export const getPathArrowProps = (points: PathPoint[], colorType: 'risk' | 'evacuation' | 'riot' = 'evacuation', speed = 1) => {
  const segments: { start: [number, number, number]; end: [number, number, number]; colorType: 'risk' | 'evacuation' | 'riot'; speed: number }[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    segments.push({
      start: points[i],
      end: points[i + 1],
      colorType,
      speed,
    });
  }
  return segments;
};

export const roleNames: Record<UserRole, string> = {
  border: '边检员',
  customs: '关员',
  quarantine: '检疫员',
  commander: '总指挥',
};

export const roleColors: Record<UserRole, string> = {
  border: 'blue',
  customs: 'green',
  quarantine: 'orange',
  commander: 'red',
};
