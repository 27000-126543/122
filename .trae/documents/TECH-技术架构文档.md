# 技术架构文档 - 3D智慧边境口岸可视化平台

## 1. 整体架构设计

```mermaid
graph TD
    A["用户端浏览器"] --> B["前端应用层 (React 18)"]
    B --> C["UI组件层 (Ant Design + TailwindCSS)"]
    B --> D["3D渲染层 (Three.js + R3F)"]
    B --> E["状态管理层 (Zustand)"]
    D --> F["场景管理"]
    D --> G["模型加载"]
    D --> H["动画控制"]
    D --> I["后期处理"]
    E --> J["权限模块"]
    E --> K["数据模块"]
    E --> L["通知模块"]
    B --> M["数据可视化层 (ECharts)"]
    B --> N["工具函数层 (xlsx + face-api.js)"]
    O["Mock数据层"] --> E
```

## 2. 技术选型说明

### 2.1 核心技术栈
- **前端框架**: React 18.2.0 + TypeScript 5.0
- **构建工具**: Vite 5.0
- **样式方案**: TailwindCSS 3.4 + CSS Modules
- **UI组件库**: Ant Design 5.12（定制化主题）
- **3D引擎**: Three.js 0.160 + @react-three/fiber 8.15 + @react-three/drei 9.92
- **后期处理**: @react-three/postprocessing 2.15
- **状态管理**: Zustand 4.4
- **数据可视化**: ECharts 5.4
- **Excel导出**: SheetJS (xlsx) 0.18.5
- **人脸识别**: face-api.js 0.22.2
- **动画库**: gsap 3.12
- **图标库**: @fortawesome/react-fontawesome 0.2.0

### 2.2 项目初始化
- 使用 `npm create vite@latest` 初始化React + TypeScript项目
- 不使用后端，所有数据通过Mock数据模拟
- 本地存储使用localStorage持久化用户登录状态和操作日志

## 3. 路由定义

| 路由路径 | 页面名称 | 权限要求 | 功能说明 |
|----------|----------|----------|----------|
| /login | 登录页面 | 公开 | 人脸识别登录、角色选择 |
| /dashboard | 主监控大屏 | 所有登录用户 | 3D全景展示、实时数据看板 |
| /vehicle | 车辆通道监控 | 边检/总指挥 | 车辆监管、通道管理 |
| /passenger | 旅客大厅监控 | 边检/总指挥 | 旅客流量、密度监控 |
| /cargo | 货物检查监控 | 海关/总指挥 | 货物扫描、异常处理 |
| /highrisk | 高风险追踪 | 所有登录用户 | 高风险旅客、三级审批 |
| /emergency | 应急指挥 | 总指挥 | 一键启动、应急调度 |
| /statistics | 数据统计 | 所有登录用户 | 流量预测、报表分析、Excel导出 |
| /admin | 权限管理 | 总指挥 | 用户管理、日志查询 |

## 4. 状态管理设计（Zustand Store）

### 4.1 核心Store定义

```typescript
// 用户状态 store
interface UserStore {
  currentUser: User | null;
  isLoggedIn: boolean;
  login: (faceData: FaceData) => Promise<boolean>;
  logout: () => void;
  hasPermission: (role: UserRole[]) => boolean;
}

// 3D场景状态 store
interface SceneStore {
  activeArea: AreaType;
  cameraPosition: [number, number, number];
  isEmergencyMode: boolean;
  setActiveArea: (area: AreaType) => void;
  setCameraPosition: (pos: [number, number, number]) => void;
  toggleEmergencyMode: () => void;
}

// 车辆数据 store
interface VehicleStore {
  channels: VehicleChannel[];
  vehicles: Vehicle[];
  queueCount: number;
  addVehicle: (vehicle: Vehicle) => void;
  updateChannelStatus: (id: string, status: ChannelStatus) => void;
  openBackupChannel: () => void;
}

// 旅客数据 store
interface PassengerStore {
  checkCounters: CheckCounter[];
  passengers: Passenger[];
  highRiskPassengers: Passenger[];
  densityLevel: DensityLevel;
  updateCounterQueue: (id: string, count: number) => void;
  markHighRisk: (passengerId: string) => void;
  updateDensityLevel: (level: DensityLevel) => void;
}

// 货物数据 store
interface CargoStore {
  xrayMachines: XrayMachine[];
  cargos: Cargo[];
  inspectors: Inspector[];
  scanCargo: (cargoId: string) => void;
  assignRecheck: (cargoId: string, inspectorId: string) => void;
}

// 审批流程 store
interface ApprovalStore {
  approvalTasks: ApprovalTask[];
  createApproval: (task: Omit<ApprovalTask, 'id' | 'status'>) => void;
  approveStep: (taskId: string, step: number, approver: string) => void;
}

// 应急调度 store
interface EmergencyStore {
  isActive: boolean;
  eventType: EmergencyType | null;
  evacuationPaths: PathPoint[][];
  responsePaths: PathPoint[][];
  startEmergency: (type: EmergencyType) => void;
  endEmergency: () => void;
}

// 通知系统 store
interface NotificationStore {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;
  markAsRead: (id: string) => void;
  pushToAll: (message: string) => void;
}

// 操作日志 store
interface LogStore {
  operationLogs: OperationLog[];
  addLog: (log: Omit<OperationLog, 'id' | 'timestamp'>) => void;
  exportLogs: (date: string) => Promise<Blob>;
}

// 统计数据 store
interface StatisticsStore {
  dailyData: DailyStatistics;
  flowPrediction: FlowPrediction[];
  suggestedWindows: number;
  calculatePrediction: () => void;
  exportDailyReport: () => Promise<Blob>;
}
```

## 5. 数据模型定义

### 5.1 核心数据类型

```typescript
type UserRole = 'border' | 'customs' | 'quarantine' | 'commander';
type AreaType = 'overview' | 'vehicle' | 'passenger' | 'cargo' | 'isolation' | 'control';
type ChannelStatus = 'open' | 'closed' | 'backup' | 'opening';
type DensityLevel = 'normal' | 'warning' | 'danger';
type EmergencyType = 'fire' | 'terrorist' | 'epidemic' | 'other';
type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'processing';

interface User {
  id: string;
  name: string;
  role: UserRole;
  avatar: string;
  faceData: string;
  lastLogin: string;
}

interface VehicleChannel {
  id: string;
  name: string;
  type: 'main' | 'backup';
  status: ChannelStatus;
  queueCount: number;
  currentVehicle: Vehicle | null;
}

interface Vehicle {
  id: string;
  plateNumber: string;
  type: 'car' | 'truck' | 'bus';
  load: number;
  maxLoad: number;
  status: 'waiting' | 'inspecting' | 'pass' | 'reject';
  checkStatus: 'normal' | 'suspicious' | 'abnormal';
  position: [number, number, number];
}

interface CheckCounter {
  id: string;
  name: string;
  status: 'open' | 'closed';
  queueCount: number;
  avgWaitTime: number;
  operator: string;
}

interface Passenger {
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

interface XrayMachine {
  id: string;
  name: string;
  status: 'idle' | 'scanning' | 'error';
  currentCargo: Cargo | null;
  scanProgress: number;
}

interface Cargo {
  id: string;
  trackingNumber: string;
  description: string;
  weight: number;
  scanResult: 'pending' | 'normal' | 'suspicious' | 'abnormal';
  isRecheckRequired: boolean;
  assignedInspector: string | null;
  position: [number, number, number];
}

interface Inspector {
  id: string;
  name: string;
  role: UserRole;
  status: 'idle' | 'busy' | 'offline';
  currentTask: string | null;
  position: [number, number, number];
}

interface ApprovalTask {
  id: string;
  passengerId: string;
  passengerName: string;
  reason: string;
  steps: ApprovalStep[];
  currentStep: number;
  status: ApprovalStatus;
  createdAt: string;
}

interface ApprovalStep {
  name: string; // 边检 / 海关 / 缉私
  approver: string | null;
  approvedAt: string | null;
  comment: string;
  status: ApprovalStatus;
}

interface Notification {
  id: string;
  type: 'info' | 'warning' | 'danger' | 'success';
  title: string;
  message: string;
  targetRoles: UserRole[];
  isRead: boolean;
  timestamp: string;
}

interface OperationLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  details: string;
  ip: string;
  timestamp: string;
}

interface DailyStatistics {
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

interface FlowPrediction {
  time: string;
  predictedPassengers: number;
  actualPassengers?: number;
  suggestedWindows: number;
}

type PathPoint = [number, number, number];
```

## 6. 目录结构

```
src/
├── assets/                 # 静态资源
│   ├── models/            # 3D模型文件 (glb/gltf)
│   ├── textures/          # 纹理贴图
│   ├── fonts/             # 字体文件
│   └── images/            # 图片资源
├── components/            # UI组件
│   ├── layout/            # 布局组件
│   ├── common/            # 通用组件
│   └── pages/             # 页面级组件
├── store/                 # Zustand状态管理
│   ├── useUserStore.ts
│   ├── useSceneStore.ts
│   ├── useVehicleStore.ts
│   ├── usePassengerStore.ts
│   ├── useCargoStore.ts
│   ├── useApprovalStore.ts
│   ├── useEmergencyStore.ts
│   ├── useNotificationStore.ts
│   ├── useLogStore.ts
│   └── useStatisticsStore.ts
├── three/                 # 3D场景相关
│   ├── components/        # 3D组件
│   │   ├── PortScene.tsx
│   │   ├── VehicleChannel.tsx
│   │   ├── PassengerHall.tsx
│   │   ├── CargoArea.tsx
│   │   ├── IsolationArea.tsx
│   │   ├── ControlCenter.tsx
│   │   ├── Vehicle.tsx
│   │   ├── Passenger.tsx
│   │   ├── CargoBox.tsx
│   │   ├── PathArrow.tsx
│   │   └── XrayScanner.tsx
│   ├── shaders/           # 自定义shader
│   │   ├── flowShader.ts
│   │   ├── glowShader.ts
│   │   └── scanShader.ts
│   ├── hooks/             # 3D相关hooks
│   │   ├── useAnimation.ts
│   │   ├── useModelLoader.ts
│   │   └── usePathAnimation.ts
│   └── utils/             # 3D工具函数
├── hooks/                 # 通用React hooks
├── utils/                 # 工具函数
│   ├── faceDetection.ts   # 人脸识别工具
│   ├── excelExport.ts     # Excel导出工具
│   ├── prediction.ts      # 流量预测算法
│   └── mockData.ts        # Mock数据生成
├── types/                 # TypeScript类型定义
│   └── index.ts
├── router/                # 路由配置
│   └── index.tsx
├── App.tsx
├── main.tsx
└── index.css
```

## 7. 关键技术实现方案

### 7.1 3D场景性能优化
1. **实例化渲染**: 使用 `InstancedMesh` 渲染大量重复物体（车辆、箱子、人员）
2. **LOD技术**: 对远处模型使用低多边形版本
3. **视锥体剔除**: Three.js内置，只渲染可见区域
4. **纹理压缩**: 使用 KTX2 格式纹理，减少内存占用
5. **帧率控制**: 非活动状态降低渲染帧率

### 7.2 路径动画实现
1. 使用 `CatmullRomCurve3` 创建平滑路径
2. 自定义 shader 实现流光效果
3. 使用 `gsap` 控制沿路径移动的物体
4. 箭头模型沿路径切线方向自动旋转

### 7.3 人脸识别登录
1. 使用 `face-api.js` 进行人脸检测和特征提取
2. 预存用户人脸特征数据进行比对
3. 摄像头使用 `getUserMedia` API
4. 比对成功后自动登录并记录日志

### 7.4 流量预测算法
1. 基于历史同期数据加权平均
2. 结合航班/船期到达时间数据
3. 使用简单移动平均法预测
4. 实时调整预测参数

### 7.5 Excel导出
1. 使用 `SheetJS (xlsx)` 库生成Excel
2. 支持多工作表：总体概览、车辆数据、旅客数据、异常事件
3. 自动设置单元格样式和列宽
4. 支持中文文件名

### 7.6 通知系统
1. 基于 Zustand 实现全局通知状态
2. Web Notification API 桌面推送
3. 按角色定向推送通知
4. 通知中心显示历史记录

## 8. 性能指标

| 指标 | 目标值 |
|------|--------|
| 首屏加载时间 | < 5s |
| 3D场景帧率 | >= 50fps |
| 数据更新延迟 | < 500ms |
| 页面切换时间 | < 300ms |
| 内存占用 | < 500MB |
| 打包体积 | < 3MB gzip |
