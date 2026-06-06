import type {
  User,
  UserRole,
  Vehicle,
  VehicleChannel,
  ChannelStatus,
  CheckCounter,
  Passenger,
  XrayMachine,
  Cargo,
  Inspector,
  DailyStatistics,
  FlowPrediction,
  EvacuationPath,
  RiotResponsePath,
  PathPoint,
  OperationLog,
  Notification,
  AbnormalEvent,
} from '../types';

const generateId = (): string => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

const randomInRange = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

const randomFloatInRange = (min: number, max: number): number => {
  return Math.random() * (max - min) + min;
};

const randomFromArray = <T>(arr: T[]): T => {
  return arr[Math.floor(Math.random() * arr.length)];
};

const chineseNames = [
  '张伟', '王芳', '李明', '赵丽', '刘强', '陈静', '杨洋', '黄丽',
  '周杰', '吴敏', '徐涛', '孙艳', '马超', '朱琳', '郭鹏', '何欣',
  '林峰', '罗婷', '梁军', '宋雪', '唐华', '韩梅', '冯刚', '董倩',
  '萧然', '程亮', '曹颖', '袁野', '邓辉', '许莉', '傅强', '沈芳',
  '曾磊', '彭娟', '吕刚', '苏婷', '蒋伟', '蔡琴', '贾明', '丁玲',
  '魏宁', '薛梅', '叶青', '阎鑫', '余波', '潘艳', '杜鹏', '戴丽',
];

const surnames = [
  'ZHANG', 'WANG', 'LI', 'ZHAO', 'LIU', 'CHEN', 'YANG', 'HUANG',
  'ZHOU', 'WU', 'XU', 'SUN', 'MA', 'ZHU', 'GUO', 'HE',
];

const cargoDescriptions = [
  '电子产品配件', '服装纺织品', '食品饮料', '机械设备', '化工原料',
  '家具家居', '玩具礼品', '办公用品', '汽车零部件', '医药保健品',
  '建材装饰', '五金工具', '箱包鞋类', '运动器材', '图书音像',
];

export const presetUsers: User[] = [
  {
    id: 'user-001',
    name: '张建国',
    role: 'border',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face',
    faceData: 'face_data_border_001_' + Math.random().toString(36).substring(2, 10),
    lastLogin: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: 'user-002',
    name: '李海关',
    role: 'customs',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face',
    faceData: 'face_data_customs_002_' + Math.random().toString(36).substring(2, 10),
    lastLogin: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
  {
    id: 'user-003',
    name: '王检疫',
    role: 'quarantine',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&crop=face',
    faceData: 'face_data_quarantine_003_' + Math.random().toString(36).substring(2, 10),
    lastLogin: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
  },
  {
    id: 'user-004',
    name: '赵总指挥',
    role: 'commander',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=face',
    faceData: 'face_data_commander_004_' + Math.random().toString(36).substring(2, 10),
    lastLogin: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
  },
];

export const generateVehicleChannels = (): VehicleChannel[] => {
  const channels: VehicleChannel[] = [];
  
  for (let i = 1; i <= 6; i++) {
    channels.push({
      id: `channel-main-${i}`,
      name: `主通道${i}号`,
      type: 'main',
      status: i <= 4 ? 'open' : (i === 5 ? 'opening' : 'closed'),
      queueCount: randomInRange(0, 15),
      currentVehicle: null,
    });
  }
  
  for (let i = 1; i <= 2; i++) {
    channels.push({
      id: `channel-backup-${i}`,
      name: `备用通道${i}号`,
      type: 'backup',
      status: 'backup',
      queueCount: 0,
      currentVehicle: null,
    });
  }
  
  return channels;
};

export const initialVehicleChannels: VehicleChannel[] = generateVehicleChannels();

const provinces = ['京', '津', '沪', '渝', '冀', '豫', '云', '辽', '黑', '湘', '皖', '鲁', '新', '苏', '浙', '赣', '鄂', '桂', '甘', '晋', '蒙', '陕', '吉', '闽', '贵', '粤', '青', '藏', '川', '宁', '琼'];

const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

const generatePlateNumber = (): string => {
  const province = randomFromArray(provinces);
  const cityLetter = letters[Math.floor(Math.random() * letters.length)];
  let number = '';
  for (let i = 0; i < 5; i++) {
    number += Math.random() > 0.5 
      ? Math.floor(Math.random() * 10).toString()
      : letters[Math.floor(Math.random() * letters.length)];
  }
  return `${province}${cityLetter}${number}`;
};

const vehicleTypes: Array<'car' | 'truck' | 'bus'> = ['car', 'truck', 'bus'];

const vehicleLoads: Record<string, { min: number; max: number; maxLoad: number }> = {
  car: { min: 0.5, max: 2, maxLoad: 5 },
  truck: { min: 5, max: 30, maxLoad: 40 },
  bus: { min: 2, max: 8, maxLoad: 15 },
};

export const generateVehicle = (channelIndex?: number): Vehicle => {
  const type = randomFromArray(vehicleTypes);
  const loadConfig = vehicleLoads[type];
  const load = randomFloatInRange(loadConfig.min, loadConfig.max);
  const checkRoll = Math.random();
  const checkStatus = checkRoll > 0.9 ? 'abnormal' : (checkRoll > 0.75 ? 'suspicious' : 'normal');
  
  let position: [number, number, number];
  if (channelIndex !== undefined) {
    position = [-15 + channelIndex * 5, 0, randomFloatInRange(-20, -10)];
  } else {
    position = [randomFloatInRange(-20, 20), 0, randomFloatInRange(-20, -5)];
  }
  
  return {
    id: generateId(),
    plateNumber: generatePlateNumber(),
    type,
    load: Number(load.toFixed(2)),
    maxLoad: loadConfig.maxLoad,
    status: 'waiting',
    checkStatus,
    position,
  };
};

export const generateVehicles = (count: number): Vehicle[] => {
  return Array.from({ length: count }, () => generateVehicle());
};

export const checkCounters: CheckCounter[] = [
  { id: 'counter-01', name: '1号检查台', status: 'open', queueCount: 3, avgWaitTime: 45, operator: '边检员A' },
  { id: 'counter-02', name: '2号检查台', status: 'open', queueCount: 5, avgWaitTime: 68, operator: '边检员B' },
  { id: 'counter-03', name: '3号检查台', status: 'open', queueCount: 2, avgWaitTime: 32, operator: '边检员C' },
  { id: 'counter-04', name: '4号检查台', status: 'open', queueCount: 4, avgWaitTime: 55, operator: '边检员D' },
  { id: 'counter-05', name: '5号检查台', status: 'open', queueCount: 1, avgWaitTime: 20, operator: '边检员E' },
  { id: 'counter-06', name: '6号检查台', status: 'closed', queueCount: 0, avgWaitTime: 0, operator: '' },
  { id: 'counter-07', name: '7号检查台', status: 'open', queueCount: 6, avgWaitTime: 72, operator: '边检员F' },
  { id: 'counter-08', name: '8号检查台', status: 'closed', queueCount: 0, avgWaitTime: 0, operator: '' },
];

const generatePassportNumber = (): string => {
  const typeLetter = randomFromArray(['G', 'E', 'P', 'S', 'D']);
  let number = '';
  for (let i = 0; i < 8; i++) {
    number += Math.floor(Math.random() * 10).toString();
  }
  return `${typeLetter}${number}`;
};

const highRiskReasons = [
  '来自高风险国家/地区',
  '证件信息异常',
  '体温异常',
  '携带可疑物品',
  '大数据比对异常',
  '有不良入境记录',
];

export const generatePassenger = (counterIndex?: number): Passenger => {
  const riskRoll = Math.random();
  const riskLevel = riskRoll > 0.9 ? 'high' : (riskRoll > 0.7 ? 'medium' : 'low');
  const isHighRisk = riskLevel === 'high';
  const name = randomFromArray(chineseNames);
  
  let position: [number, number, number];
  if (counterIndex !== undefined) {
    const baseX = -12 + (counterIndex % 4) * 6;
    const baseZ = 5 + Math.floor(counterIndex / 4) * 8;
    position = [baseX + randomFloatInRange(-1, 1), 0, baseZ + randomFloatInRange(-2, 2)];
  } else {
    position = [randomFloatInRange(-15, 15), 0, randomFloatInRange(0, 15)];
  }
  
  const passenger: Passenger = {
    id: generateId(),
    name,
    passportNumber: generatePassportNumber(),
    riskLevel,
    status: 'waiting',
    position,
    checkCounterId: counterIndex !== undefined ? checkCounters[counterIndex]?.id || null : null,
    isHighRisk,
  };
  
  if (isHighRisk) {
    passenger.highRiskReason = randomFromArray(highRiskReasons);
  }
  
  return passenger;
};

export const generatePassengers = (count: number): Passenger[] => {
  return Array.from({ length: count }, (_, i) => generatePassenger(i % 6));
};

export const xrayMachines: XrayMachine[] = [
  { id: 'xray-01', name: 'X光机1号', status: 'scanning', currentCargo: null, scanProgress: 65 },
  { id: 'xray-02', name: 'X光机2号', status: 'idle', currentCargo: null, scanProgress: 0 },
  { id: 'xray-03', name: 'X光机3号', status: 'scanning', currentCargo: null, scanProgress: 30 },
  { id: 'xray-04', name: 'X光机4号', status: 'error', currentCargo: null, scanProgress: 0 },
];

const generateTrackingNumber = (): string => {
  const prefix = randomFromArray(['CN', 'HK', 'US', 'JP', 'DE', 'SG']);
  let number = '';
  for (let i = 0; i < 10; i++) {
    number += Math.floor(Math.random() * 10).toString();
  }
  return `${prefix}${number}`;
};

export const generateCargo = (machineIndex?: number): Cargo => {
  const scanRoll = Math.random();
  const scanResult = scanRoll > 0.9 ? 'abnormal' : (scanRoll > 0.75 ? 'suspicious' : (scanRoll > 0.5 ? 'normal' : 'pending'));
  const isRecheckRequired = scanResult === 'abnormal' || (scanResult === 'suspicious' && Math.random() > 0.5);
  
  let position: [number, number, number];
  if (machineIndex !== undefined) {
    position = [10 + machineIndex * 5, 0, randomFloatInRange(-5, 5)];
  } else {
    position = [randomFloatInRange(10, 25), 0, randomFloatInRange(-10, 10)];
  }
  
  return {
    id: generateId(),
    trackingNumber: generateTrackingNumber(),
    description: randomFromArray(cargoDescriptions),
    weight: Number(randomFloatInRange(1, 50).toFixed(2)),
    scanResult,
    isRecheckRequired,
    assignedInspector: isRecheckRequired ? randomFromArray(presetUsers.filter(u => u.role === 'customs').map(u => u.id)) : null,
    position,
  };
};

export const generateCargos = (count: number): Cargo[] => {
  return Array.from({ length: count }, (_, i) => generateCargo(i % 4));
};

export const inspectors: Inspector[] = [
  {
    id: 'inspector-001',
    name: '陈查验',
    role: 'customs',
    status: 'busy',
    currentTask: '货物复检任务#2024001',
    position: [15, 0, 5],
  },
  {
    id: 'inspector-002',
    name: '刘验放',
    role: 'customs',
    status: 'idle',
    currentTask: null,
    position: [18, 0, -3],
  },
  {
    id: 'inspector-003',
    name: '周检疫',
    role: 'quarantine',
    status: 'busy',
    currentTask: '旅客健康检查',
    position: [-5, 0, 12],
  },
  {
    id: 'inspector-004',
    name: '吴边检',
    role: 'border',
    status: 'busy',
    currentTask: '高风险旅客核查',
    position: [-8, 0, 8],
  },
  {
    id: 'inspector-005',
    name: '郑缉私',
    role: 'customs',
    status: 'idle',
    currentTask: null,
    position: [12, 0, 0],
  },
  {
    id: 'inspector-006',
    name: '孙巡检',
    role: 'quarantine',
    status: 'offline',
    currentTask: null,
    position: [0, 0, 0],
  },
];

export const generateFlowPrediction = (): FlowPrediction[] => {
  const predictions: FlowPrediction[] = [];
  const now = new Date();
  now.setMinutes(0, 0, 0);
  
  const baseFlow = [80, 60, 50, 45, 55, 85, 120, 150, 160, 140, 130, 125, 140, 155, 165, 150, 130, 110, 90, 80, 70, 65, 75, 95];
  
  for (let i = 0; i < 24; i++) {
    const hour = new Date(now.getTime() + i * 60 * 60 * 1000);
    const hourIndex = hour.getHours();
    const base = baseFlow[hourIndex];
    const variance = randomInRange(-15, 15);
    const predicted = Math.max(20, base + variance);
    const hasActual = i < 3;
    
    predictions.push({
      time: `${hourIndex.toString().padStart(2, '0')}:00`,
      predictedPassengers: predicted,
      actualPassengers: hasActual ? Math.floor(predicted * (0.9 + Math.random() * 0.2)) : undefined,
      suggestedWindows: predicted > 120 ? 6 : (predicted > 80 ? 4 : (predicted > 50 ? 3 : 2)),
    });
  }
  
  return predictions;
};

export const generateDailyStatistics = (days: number = 7): DailyStatistics[] => {
  const stats: DailyStatistics[] = [];
  const today = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    const dateStr = date.toISOString().split('T')[0];
    const dayOfWeek = date.getDay();
    const weekendMultiplier = dayOfWeek === 0 || dayOfWeek === 6 ? 1.3 : 1;
    
    const baseVehicles = Math.floor(randomInRange(300, 500) * weekendMultiplier);
    const basePassengers = Math.floor(randomInRange(1500, 2500) * weekendMultiplier);
    const baseCargos = Math.floor(randomInRange(800, 1500) * weekendMultiplier);
    
    stats.push({
      date: dateStr,
      totalVehicles: baseVehicles,
      totalPassengers: basePassengers,
      totalCargos: baseCargos,
      abnormalEvents: randomInRange(2, 15),
      avgVehicleCheckTime: Number(randomFloatInRange(3, 8).toFixed(1)),
      avgPassengerCheckTime: Number(randomFloatInRange(1, 4).toFixed(1)),
      avgCargoCheckTime: Number(randomFloatInRange(5, 12).toFixed(1)),
      channelData: [
        { name: '主通道1', count: Math.floor(baseVehicles * 0.2) },
        { name: '主通道2', count: Math.floor(baseVehicles * 0.18) },
        { name: '主通道3', count: Math.floor(baseVehicles * 0.17) },
        { name: '主通道4', count: Math.floor(baseVehicles * 0.15) },
        { name: '主通道5', count: Math.floor(baseVehicles * 0.12) },
        { name: '主通道6', count: Math.floor(baseVehicles * 0.1) },
        { name: '备用通道1', count: Math.floor(baseVehicles * 0.05) },
        { name: '备用通道2', count: Math.floor(baseVehicles * 0.03) },
      ],
    });
  }
  
  return stats;
};

export const evacuationPaths: EvacuationPath[] = [
  {
    id: 'evac-path-001',
    name: '旅客大厅疏散路径A',
    color: '#34C759',
    points: [
      [0, 0, 10],
      [0, 0, 5],
      [-10, 0, 5],
      [-10, 0, -5],
      [-15, 0, -5],
      [-15, 0, -15],
    ],
    startPoint: [0, 0, 10],
    endPoint: [-15, 0, -15],
    safeZone: '西安全出口',
    capacity: 200,
  },
  {
    id: 'evac-path-002',
    name: '旅客大厅疏散路径B',
    color: '#34C759',
    points: [
      [0, 0, 10],
      [0, 0, 5],
      [10, 0, 5],
      [10, 0, -5],
      [15, 0, -5],
      [15, 0, -15],
    ],
    startPoint: [0, 0, 10],
    endPoint: [15, 0, -15],
    safeZone: '东安全出口',
    capacity: 200,
  },
  {
    id: 'evac-path-003',
    name: '货物区疏散路径',
    color: '#34C759',
    points: [
      [20, 0, 0],
      [15, 0, 0],
      [15, 0, -10],
      [20, 0, -15],
    ],
    startPoint: [20, 0, 0],
    endPoint: [20, 0, -15],
    safeZone: '南安全出口',
    capacity: 100,
  },
  {
    id: 'evac-path-004',
    name: '车辆通道疏散路径',
    color: '#34C759',
    points: [
      [0, 0, -15],
      [0, 0, -20],
      [-10, 0, -20],
      [-10, 0, -25],
    ],
    startPoint: [0, 0, -15],
    endPoint: [-10, 0, -25],
    safeZone: '北安全集结点',
    capacity: 150,
  },
];

export const riotResponsePaths: RiotResponsePath[] = [
  {
    id: 'riot-path-001',
    name: '防暴队响应路径A',
    color: '#007AFF',
    points: [
      [-20, 0, -20],
      [-15, 0, -20],
      [-15, 0, -10],
      [-10, 0, -10],
      [-10, 0, 5],
      [0, 0, 5],
      [0, 0, 10],
    ],
    startPoint: [-20, 0, -20],
    endPoint: [0, 0, 10],
    teamSize: 8,
    estimatedTime: 180,
  },
  {
    id: 'riot-path-002',
    name: '防暴队响应路径B',
    color: '#007AFF',
    points: [
      [20, 0, -20],
      [15, 0, -20],
      [15, 0, -10],
      [10, 0, -10],
      [10, 0, 5],
      [0, 0, 5],
      [0, 0, 10],
    ],
    startPoint: [20, 0, -20],
    endPoint: [0, 0, 10],
    teamSize: 6,
    estimatedTime: 200,
  },
  {
    id: 'riot-path-003',
    name: '货物区应急响应',
    color: '#007AFF',
    points: [
      [-20, 0, -20],
      [-10, 0, -20],
      [0, 0, -20],
      [10, 0, -20],
      [15, 0, -10],
      [20, 0, 0],
    ],
    startPoint: [-20, 0, -20],
    endPoint: [20, 0, 0],
    teamSize: 5,
    estimatedTime: 240,
  },
];

export const generateEmergencyNotification = (type: 'fire' | 'terrorist' | 'epidemic' | 'other', location: string) => {
  const messages = {
    fire: `火灾警报：${location}发生火情，请立即启动应急预案`,
    terrorist: `反恐警报：${location}发现可疑人员，请防暴队立即响应`,
    epidemic: `疫情警报：${location}发现体温异常人员，请检疫部门处置`,
    other: `紧急通知：${location}发生异常事件，请相关人员注意`,
  };
  
  return {
    id: generateId(),
    type: 'danger' as const,
    title: type === 'fire' ? '火灾警报' : type === 'terrorist' ? '反恐警报' : type === 'epidemic' ? '疫情警报' : '紧急通知',
    message: messages[type],
    targetRoles: ['border', 'customs', 'quarantine', 'commander'] as UserRole[],
    isRead: false,
    timestamp: new Date().toISOString(),
  };
};

export const mockUser: User = presetUsers[3];

export const mockVehicles: Vehicle[] = generateVehicles(8);

export const mockVehicleChannels: VehicleChannel[] = initialVehicleChannels.map((channel, index) => ({
  ...channel,
  currentVehicle: index < 4 && channel.status === 'open' ? generateVehicle(index) : null,
}));

export const mockNotifications: Notification[] = [
  {
    id: 'notif-001',
    type: 'warning',
    title: '旅客流量预警',
    message: '旅客大厅预计1小时后将迎来流量高峰，建议增开检查台',
    targetRoles: ['commander', 'border'],
    isRead: false,
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
  },
  {
    id: 'notif-002',
    type: 'info',
    title: '备用通道已开启',
    message: '主通道排队车辆超过10辆，备用通道1号已自动开启',
    targetRoles: ['commander', 'border', 'customs'],
    isRead: true,
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
  },
  {
    id: 'notif-003',
    type: 'danger',
    title: '高风险旅客警报',
    message: '发现高风险旅客，已启动三级审批流程',
    targetRoles: ['commander', 'border', 'customs', 'quarantine'],
    isRead: false,
    timestamp: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
  },
  {
    id: 'notif-004',
    type: 'success',
    title: '货物查验完成',
    message: '今日第1000件货物查验完成，异常率2.3%',
    targetRoles: ['commander', 'customs'],
    isRead: true,
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: 'notif-005',
    type: 'warning',
    title: 'X光机4号故障',
    message: 'X光机4号出现异常，已自动切换至备用设备',
    targetRoles: ['commander', 'customs'],
    isRead: false,
    timestamp: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
  },
];

export const mockOperationLogs: OperationLog[] = [
  {
    id: 'log-001',
    userId: 'user-004',
    userName: '赵总指挥',
    userRole: 'commander',
    action: '系统登录',
    details: '用户成功登录系统',
    ip: '192.168.1.100',
    timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
  },
  {
    id: 'log-002',
    userId: 'user-001',
    userName: '张建国',
    userRole: 'border',
    action: '旅客查验',
    details: '旅客李小明查验通过，护照号E12345678',
    ip: '192.168.1.101',
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
  {
    id: 'log-003',
    userId: 'user-002',
    userName: '李海关',
    userRole: 'customs',
    action: '货物查验',
    details: '货物CN1234567890扫描结果正常，予以放行',
    ip: '192.168.1.102',
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: 'log-004',
    userId: 'user-003',
    userName: '王检疫',
    userRole: 'quarantine',
    action: '健康检查',
    details: '旅客王芳体温检测正常，36.5℃',
    ip: '192.168.1.103',
    timestamp: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
  },
  {
    id: 'log-005',
    userId: 'user-004',
    userName: '赵总指挥',
    userRole: 'commander',
    action: '通道状态变更',
    details: '备用通道1号状态变更为open',
    ip: '192.168.1.100',
    timestamp: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
  },
  {
    id: 'log-006',
    userId: 'user-001',
    userName: '张建国',
    userRole: 'border',
    action: '高风险标记',
    details: '旅客张伟标记为高风险，原因：大数据比对异常',
    ip: '192.168.1.101',
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
  },
  {
    id: 'log-007',
    userId: 'user-002',
    userName: '李海关',
    userRole: 'customs',
    action: '复检任务分配',
    details: '货物HK9876543210分配给查验员陈查验进行复检',
    ip: '192.168.1.102',
    timestamp: new Date(Date.now() - 1000 * 60 * 3).toISOString(),
  },
  {
    id: 'log-008',
    userId: 'user-004',
    userName: '赵总指挥',
    userRole: 'commander',
    action: '系统登出',
    details: '用户安全登出系统',
    ip: '192.168.1.100',
    timestamp: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
  },
];

export const generateAbnormalEvent = (): AbnormalEvent => {
  const types = ['车辆异常', '旅客异常', '货物异常', '设备故障', '系统警报'];
  const descriptions = [
    '车辆载重超出限值5%',
    '旅客证件信息比对不一致',
    'X光扫描发现可疑物品',
    '通道闸机通信中断',
    '温度传感器读数异常',
    '车牌识别失败3次',
    '货物申报信息与实际不符',
    '旅客体温超过37.3℃',
  ];
  const levels: Array<'low' | 'medium' | 'high'> = ['low', 'medium', 'high'];
  const statuses: Array<'pending' | 'processing' | 'resolved'> = ['pending', 'processing', 'resolved'];
  const handlers = presetUsers.map(u => u.name);
  
  return {
    id: generateId(),
    time: new Date(Date.now() - randomInRange(0, 1000 * 60 * 60 * 24)).toISOString(),
    type: randomFromArray(types),
    description: randomFromArray(descriptions),
    level: randomFromArray(levels),
    status: randomFromArray(statuses),
    handler: randomFromArray(handlers),
  };
};

export const generateAbnormalEvents = (count: number): AbnormalEvent[] => {
  return Array.from({ length: count }, () => generateAbnormalEvent());
};

export const mockXrayMachines = xrayMachines;
export const mockInspectors = inspectors;
export const mockCheckCounters = checkCounters;

export const mockCargos: Cargo[] = generateCargos(12);

export const mockPassengers: Passenger[] = generatePassengers(20);

export const mockApprovalTasks: import('../types').ApprovalTask[] = [
  {
    id: 'approval-001',
    passengerId: 'pass-high-001',
    passengerName: '张伟',
    reason: '大数据比对异常，发现相似通缉人员特征',
    steps: [
      { name: '边检审核', approver: null, approvedAt: null, comment: '', status: 'pending' },
      { name: '海关审核', approver: null, approvedAt: null, comment: '', status: 'pending' },
      { name: '总指挥审批', approver: null, approvedAt: null, comment: '', status: 'pending' },
    ],
    currentStep: 0,
    status: 'pending',
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: 'approval-002',
    passengerId: 'pass-high-002',
    passengerName: '李娜',
    reason: '来自高风险国家，且体温检测异常（37.8℃）',
    steps: [
      { name: '边检审核', approver: '张建国', approvedAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(), comment: '证件核对无误，建议送隔离区', status: 'approved' },
      { name: '海关审核', approver: null, approvedAt: null, comment: '', status: 'pending' },
      { name: '总指挥审批', approver: null, approvedAt: null, comment: '', status: 'pending' },
    ],
    currentStep: 1,
    status: 'processing',
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
  {
    id: 'approval-003',
    passengerId: 'pass-high-003',
    passengerName: '王强',
    reason: '行李X光扫描发现可疑物品，疑似管制刀具',
    steps: [
      { name: '边检审核', approver: '张建国', approvedAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(), comment: '身份核实无误', status: 'approved' },
      { name: '海关审核', approver: '李海关', approvedAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(), comment: '开箱检查确认是工艺品刀具，予以放行', status: 'approved' },
      { name: '总指挥审批', approver: '赵总指挥', approvedAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(), comment: '同意放行，做好登记', status: 'approved' },
    ],
    currentStep: 3,
    status: 'approved',
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
  },
  {
    id: 'approval-004',
    passengerId: 'pass-high-004',
    passengerName: '陈明',
    reason: '护照有效期不足30天，且有逾期逗留记录',
    steps: [
      { name: '边检审核', approver: '张建国', approvedAt: new Date(Date.now() - 1000 * 60 * 50).toISOString(), comment: '情况属实，建议拒绝入境', status: 'approved' },
      { name: '海关审核', approver: '李海关', approvedAt: new Date(Date.now() - 1000 * 60 * 40).toISOString(), comment: '无违禁物品，同意边检意见', status: 'rejected' },
      { name: '总指挥审批', approver: null, approvedAt: null, comment: '', status: 'pending' },
    ],
    currentStep: 2,
    status: 'rejected',
    createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
];

export const mockDailyData: DailyStatistics[] = generateDailyStatistics(7);
export const mockFlowPrediction: FlowPrediction[] = generateFlowPrediction();
export const mockEvacuationPaths: PathPoint[][] = evacuationPaths.map(path => path.points);
export const mockResponsePaths: PathPoint[][] = riotResponsePaths.map(path => path.points);
