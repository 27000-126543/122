export type UserRole = 'border' | 'customs' | 'quarantine' | 'commander';
export type AreaType = 'overview' | 'vehicle' | 'passenger' | 'cargo' | 'isolation' | 'control';
export type ChannelStatus = 'open' | 'closed' | 'backup' | 'opening';
export type DensityLevel = 'normal' | 'warning' | 'danger';
export type EmergencyType = 'fire' | 'terrorist' | 'epidemic' | 'other';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'processing';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  avatar: string;
  faceData: string;
  lastLogin: string;
}

export interface VehicleChannel {
  id: string;
  name: string;
  type: 'main' | 'backup';
  status: ChannelStatus;
  queueCount: number;
  currentVehicle: Vehicle | null;
}

export interface Vehicle {
  id: string;
  plateNumber: string;
  type: 'car' | 'truck' | 'bus';
  load: number;
  maxLoad: number;
  status: 'waiting' | 'inspecting' | 'pass' | 'reject';
  checkStatus: 'normal' | 'suspicious' | 'abnormal';
  position: [number, number, number];
}

export interface CheckCounter {
  id: string;
  name: string;
  status: 'open' | 'closed';
  queueCount: number;
  avgWaitTime: number;
  operator: string;
}

export interface Passenger {
  id: string;
  name: string;
  passportNumber: string;
  riskLevel: 'low' | 'medium' | 'high';
  status: 'waiting' | 'checking' | 'pass' | 'reject' | 'quarantine';
  position: [number, number, number];
  checkCounterId: string | null;
  isHighRisk: boolean;
  highRiskReason?: string;
}

export interface XrayMachine {
  id: string;
  name: string;
  status: 'idle' | 'scanning' | 'error';
  currentCargo: Cargo | null;
  scanProgress: number;
}

export interface Cargo {
  id: string;
  trackingNumber: string;
  description: string;
  weight: number;
  scanResult: 'pending' | 'normal' | 'suspicious' | 'abnormal';
  isRecheckRequired: boolean;
  assignedInspector: string | null;
  position: [number, number, number];
}

export interface Inspector {
  id: string;
  name: string;
  role: UserRole;
  status: 'idle' | 'busy' | 'offline';
  currentTask: string | null;
  position: [number, number, number];
}

export interface ApprovalTask {
  id: string;
  passengerId: string;
  passengerName: string;
  reason: string;
  steps: ApprovalStep[];
  currentStep: number;
  status: ApprovalStatus;
  createdAt: string;
}

export interface ApprovalStep {
  name: string;
  approver: string | null;
  approvedAt: string | null;
  comment: string;
  status: ApprovalStatus;
}

export interface Notification {
  id: string;
  type: 'info' | 'warning' | 'danger' | 'success';
  title: string;
  message: string;
  targetRoles: UserRole[];
  isRead: boolean;
  timestamp: string;
}

export interface OperationLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  details: string;
  ip: string;
  timestamp: string;
}

export interface DailyStatistics {
  date: string;
  totalVehicles: number;
  totalPassengers: number;
  totalCargos: number;
  abnormalEvents: number;
  avgVehicleCheckTime: number;
  avgPassengerCheckTime: number;
  avgCargoCheckTime: number;
  channelData: { name: string; count: number }[];
}

export interface FlowPrediction {
  time: string;
  predictedPassengers: number;
  actualPassengers?: number;
  suggestedWindows: number;
}

export type PathPoint = [number, number, number];

export interface EvacuationPath {
  id: string;
  name: string;
  color: string;
  points: PathPoint[];
  startPoint: PathPoint;
  endPoint: PathPoint;
  safeZone: string;
  capacity: number;
}

export interface RiotResponsePath {
  id: string;
  name: string;
  color: string;
  points: PathPoint[];
  startPoint: PathPoint;
  endPoint: PathPoint;
  teamSize: number;
  estimatedTime: number;
}

export interface AbnormalEvent {
  id: string;
  time: string;
  type: string;
  description: string;
  level: 'low' | 'medium' | 'high';
  status: 'pending' | 'processing' | 'resolved';
  handler: string;
}
