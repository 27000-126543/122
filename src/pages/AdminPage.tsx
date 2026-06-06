import { useState, useMemo } from 'react';
import { Card, Table, Button, Tag, Modal, Input, Select, DatePicker, Form, Avatar, message, Switch, Space, Tabs } from 'antd';
import { SettingOutlined, UserAddOutlined, EditOutlined, DeleteOutlined, SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import MainLayout from '@/components/MainLayout';
import { useLogStore } from '@/store/useLogStore';
import { useUserStore } from '@/store/useUserStore';
import { presetUsers } from '@/utils/mockData';
import type { User, UserRole, OperationLog } from '@/types';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;
const { Option } = Select;
const { TabPane } = Tabs;

const ROLE_NAMES: Record<UserRole, string> = { border: '边检员', customs: '关员', quarantine: '检疫员', commander: '总指挥' };
const ROLE_COLORS: Record<UserRole, string> = { border: 'blue', customs: 'green', quarantine: 'orange', commander: 'red' };

const ALL_PERMISSIONS = [
  { key: 'dashboard', name: '查看监控大屏' },
  { key: 'vehicle', name: '车辆通道管理' },
  { key: 'passenger', name: '旅客大厅管理' },
  { key: 'cargo', name: '货物检查管理' },
  { key: 'highrisk', name: '高风险追踪' },
  { key: 'emergency', name: '应急指挥' },
  { key: 'statistics', name: '数据统计' },
  { key: 'admin', name: '系统管理' },
];

const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  border: ['dashboard', 'vehicle', 'passenger', 'highrisk'],
  customs: ['dashboard', 'vehicle', 'cargo', 'highrisk'],
  quarantine: ['dashboard', 'passenger', 'highrisk', 'emergency'],
  commander: ['dashboard', 'vehicle', 'passenger', 'cargo', 'highrisk', 'emergency', 'statistics', 'admin'],
};

const MODAL_FOOTER = (onCancel: () => void, onSave: () => void) => [
  <Button key="cancel" onClick={onCancel}>取消</Button>,
  <Button key="save" type="primary" onClick={onSave}>保存</Button>,
];

export default function AdminPage() {
  const { operationLogs, exportLogs } = useLogStore();
  const { currentUser } = useUserStore();
  const [users, setUsers] = useState<User[]>(presetUsers);
  const [userModalVisible, setUserModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form] = Form.useForm();
  const [logFilters, setLogFilters] = useState({ userName: '', action: '', dateRange: null as [Dayjs, Dayjs] | null });

  const handleAddUser = () => {
    setEditingUser(null);
    form.resetFields();
    setUserModalVisible(true);
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    form.setFieldsValue({ name: user.name, role: user.role, avatar: user.avatar });
    setUserModalVisible(true);
  };

  const handleDeleteUser = (userId: string) => {
    Modal.confirm({
      title: '确认删除用户',
      content: '删除后无法恢复，是否继续？',
      okText: '确认删除',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: () => {
        setUsers(users.filter((u) => u.id !== userId));
        message.success('用户已删除');
      },
    });
  };

  const handleSaveUser = () => {
    form.validateFields().then((values) => {
      if (editingUser) {
        setUsers(users.map((u) => (u.id === editingUser.id ? { ...u, ...values } : u)));
        message.success('用户信息已更新');
      } else {
        const newUser: User = { ...values, id: `user-${Date.now()}`, faceData: `face_data_${Date.now()}`, lastLogin: new Date().toISOString() };
        setUsers([...users, newUser]);
        message.success('用户已添加');
      }
      setUserModalVisible(false);
    });
  };

  const filteredLogs = useMemo(() => operationLogs.filter((log) => {
    if (logFilters.userName && !log.userName.includes(logFilters.userName)) return false;
    if (logFilters.action && !log.action.includes(logFilters.action)) return false;
    if (logFilters.dateRange) {
      const logDate = dayjs(log.timestamp);
      if (logDate.isBefore(logFilters.dateRange[0]) || logDate.isAfter(logFilters.dateRange[1])) return false;
    }
    return true;
  }), [operationLogs, logFilters]);

  const userColumns = useMemo(() => [
    {
      title: '用户',
      key: 'user',
      render: (_: unknown, record: User) => (
        <div className="flex items-center gap-3">
          <Avatar src={record.avatar} size={32} />
          <div>
            <div className="text-white">{record.name}</div>
            <div className="text-gray-400 text-xs">ID: {record.id}</div>
          </div>
        </div>
      ),
    },
    { title: '角色', dataIndex: 'role', key: 'role', render: (r: UserRole) => <Tag color={ROLE_COLORS[r]}>{ROLE_NAMES[r]}</Tag> },
    { title: '最后登录', dataIndex: 'lastLogin', key: 'lastLogin', render: (t: string) => <span className="text-gray-400">{new Date(t).toLocaleString()}</span> },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: User) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEditUser(record)}>编辑</Button>
          <Button type="link" danger size="small" icon={<DeleteOutlined />} onClick={() => handleDeleteUser(record.id)}>删除</Button>
        </Space>
      ),
    },
  ], [users]);

  const logColumns = useMemo(() => [
    { title: '操作时间', dataIndex: 'timestamp', key: 'timestamp', render: (t: string) => <span className="text-gray-300">{new Date(t).toLocaleString()}</span> },
    {
      title: '操作用户',
      key: 'user',
      render: (_: unknown, r: OperationLog) => (
        <div>
          <span className="text-white">{r.userName}</span>
          <Tag color={ROLE_COLORS[r.userRole]} className="ml-2">{ROLE_NAMES[r.userRole]}</Tag>
        </div>
      ),
    },
    { title: '操作类型', dataIndex: 'action', key: 'action', render: (a: string) => <span className="text-cyan-400">{a}</span> },
    { title: '详情', dataIndex: 'details', key: 'details', render: (d: string) => <span className="text-gray-400">{d}</span> },
    { title: 'IP地址', dataIndex: 'ip', key: 'ip', render: (ip: string) => <span className="text-gray-500 font-mono">{ip}</span> },
  ], []);

  const renderRolePermissionCard = (role: UserRole) => (
    <Card key={role} className="bg-slate-700/50 border-slate-600">
      <Tag color={ROLE_COLORS[role]} className="mb-3">{ROLE_NAMES[role]}</Tag>
      <div className="space-y-2">
        {ALL_PERMISSIONS.map((perm) => (
          <div key={perm.key} className="flex items-center gap-2">
            <Switch checked={ROLE_PERMISSIONS[role].includes(perm.key)} disabled size="small" />
            <span className="text-gray-300 text-sm">{perm.name}</span>
          </div>
        ))}
      </div>
    </Card>
  );

  const renderFormItem = (name: string, label: string, placeholder: string, required = true, isSelect = false) => (
    <Form.Item name={name} label={label} rules={required ? [{ required: true, message: `请输入${label}` }] : []}>
      {isSelect ? (
        <Select placeholder={placeholder}>
          {(Object.keys(ROLE_NAMES) as UserRole[]).map((r) => (
            <Option key={r} value={r}>{ROLE_NAMES[r]}</Option>
          ))}
        </Select>
      ) : (
        <Input placeholder={placeholder} />
      )}
    </Form.Item>
  );

  const renderSearchInput = (key: 'userName' | 'action', placeholder: string) => (
    <Input
      placeholder={placeholder}
      prefix={<SearchOutlined />}
      value={logFilters[key]}
      onChange={(e) => setLogFilters({ ...logFilters, [key]: e.target.value })}
      className="w-48 bg-slate-700 border-slate-600 text-white"
    />
  );

  return (
    <MainLayout>
      <div className="h-full overflow-auto p-4">
        <h2 className="text-white text-2xl font-bold flex items-center gap-2 mb-4"><SettingOutlined />权限管理</h2>

        <Tabs defaultActiveKey="users" className="bg-slate-800/50 rounded-lg">
          <TabPane tab="用户管理" key="users">
            <Card className="bg-slate-800/50 border-slate-700">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-white font-medium">用户列表</h3>
                <Button type="primary" icon={<UserAddOutlined />} onClick={handleAddUser} className="bg-cyan-500 border-cyan-500">添加用户</Button>
              </div>
              <Table dataSource={users} columns={userColumns} rowKey="id" pagination={{ pageSize: 5 }} />
            </Card>

            <Card className="bg-slate-800/50 border-slate-700 mt-4">
              <h3 className="text-white font-medium mb-4">角色权限配置</h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {(Object.keys(ROLE_NAMES) as UserRole[]).map(renderRolePermissionCard)}
              </div>
            </Card>
          </TabPane>

          <TabPane tab="操作日志" key="logs">
            <Card className="bg-slate-800/50 border-slate-700">
              <div className="flex flex-wrap gap-4 mb-4">
                {renderSearchInput('userName', '搜索用户名')}
                {renderSearchInput('action', '搜索操作类型')}
                <RangePicker value={logFilters.dateRange} onChange={(d) => setLogFilters({ ...logFilters, dateRange: d as [Dayjs, Dayjs] | null })} className="bg-slate-700 border-slate-600" />
                <Button icon={<ReloadOutlined />} onClick={() => setLogFilters({ userName: '', action: '', dateRange: null })}>重置</Button>
                <Button type="primary" onClick={() => exportLogs()}>导出日志</Button>
              </div>
              <Table dataSource={filteredLogs} columns={logColumns} rowKey="id" pagination={{ pageSize: 8 }} />
            </Card>
          </TabPane>
        </Tabs>
      </div>

      <Modal title={editingUser ? '编辑用户' : '添加用户'} open={userModalVisible} onCancel={() => setUserModalVisible(false)} footer={MODAL_FOOTER(() => setUserModalVisible(false), handleSaveUser)}>
        <Form form={form} layout="vertical">
          {renderFormItem('name', '姓名', '请输入姓名')}
          {renderFormItem('role', '角色', '请选择角色', true, true)}
          {renderFormItem('avatar', '头像URL', '请输入头像URL', false)}
        </Form>
      </Modal>
    </MainLayout>
  );
}
