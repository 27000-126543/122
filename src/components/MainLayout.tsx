import { useState, useMemo } from 'react';
import { Layout, Menu, Avatar, Dropdown, Badge, Button } from 'antd';
import {
  DashboardOutlined,
  CarOutlined,
  UserOutlined,
  InboxOutlined,
  AlertOutlined,
  WarningOutlined,
  BarChartOutlined,
  SettingOutlined,
  LogoutOutlined,
  BellOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useUserStore } from '@/store/useUserStore';
import { useNotificationStore } from '@/store/useNotificationStore';
import { roleNames } from '@/utils/threeHelpers';
import type { MenuProps } from 'antd';

const { Header, Sider, Content } = Layout;

interface MainLayoutProps {
  children: React.ReactNode;
}

const menuItems: MenuProps['items'] = [
  { key: '/dashboard', icon: <DashboardOutlined />, label: '监控大屏' },
  { key: '/vehicle', icon: <CarOutlined />, label: '车辆通道' },
  { key: '/passenger', icon: <UserOutlined />, label: '旅客大厅' },
  { key: '/cargo', icon: <InboxOutlined />, label: '货物检查' },
  { key: '/highrisk', icon: <AlertOutlined />, label: '高风险追踪' },
  { key: '/emergency', icon: <WarningOutlined />, label: '应急指挥' },
  { key: '/statistics', icon: <BarChartOutlined />, label: '数据统计' },
  { key: '/admin', icon: <SettingOutlined />, label: '权限管理' },
];

export default function MainLayout({ children }: MainLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, logout } = useUserStore();
  const { notifications, markAsRead } = useNotificationStore();
  const [collapsed, setCollapsed] = useState(false);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.isRead).length, [notifications]);

  const markAllRead = () => {
    notifications.forEach((n) => {
      if (!n.isRead) markAsRead(n.id);
    });
  };

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    navigate(key);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userMenu: MenuProps['items'] = [
    {
      key: 'profile',
      label: (
        <div className="flex flex-col">
          <span className="font-medium">{currentUser?.name}</span>
          <span className="text-xs text-gray-500">{roleNames[currentUser?.role || '']}</span>
        </div>
      ),
      disabled: true,
    },
    { type: 'divider' },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout,
    },
  ];

  const notificationMenu: MenuProps['items'] = [
    {
      key: 'title',
      label: (
        <div className="flex justify-between items-center">
          <span className="font-medium">通知消息</span>
          <Button type="link" size="small" onClick={markAllRead}>
            全部已读
          </Button>
        </div>
      ),
      disabled: true,
    },
    { type: 'divider' },
    ...notifications.slice(0, 5).map((n) => ({
      key: n.id,
      label: (
        <div className="py-1">
          <div className="font-medium text-sm">{n.title}</div>
          <div className="text-xs text-gray-500 truncate">{n.message}</div>
          <div className="text-xs text-gray-400 mt-1">
            {new Date(n.timestamp).toLocaleString()}
          </div>
        </div>
      ),
    })),
    { type: 'divider' },
    { key: 'viewAll', label: '查看全部', onClick: () => navigate('/notification') },
  ];

  return (
    <Layout className="h-screen bg-slate-900">
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        theme="dark"
        className="bg-slate-950 border-r border-slate-800"
      >
        <div className="h-16 flex items-center justify-center border-b border-slate-800">
          {collapsed ? (
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-lg flex items-center justify-center text-white font-bold">
              口
            </div>
          ) : (
            <div className="text-white font-bold text-lg">智慧边境口岸</div>
          )}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
          className="bg-slate-950 border-none"
        />
      </Sider>
      <Layout>
        <Header className="bg-slate-900 border-b border-slate-800 px-4 flex items-center justify-between h-16">
          <Button
            type="text"
            icon={collapsed ? <DashboardOutlined /> : <DashboardOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            className="text-white"
          />
          <div className="flex items-center gap-4">
            <Dropdown menu={{ items: notificationMenu }} placement="bottomRight">
              <Badge count={unreadCount} size="small">
                <Button type="text" icon={<BellOutlined />} className="text-white" />
              </Badge>
            </Dropdown>
            <Dropdown menu={{ items: userMenu }} placement="bottomRight">
              <div className="flex items-center gap-2 cursor-pointer hover:bg-slate-800 px-3 py-1.5 rounded-lg transition-colors">
                <Avatar src={currentUser?.avatar} size={32} />
                {!collapsed && (
                  <div className="text-white">
                    <div className="text-sm font-medium">{currentUser?.name}</div>
                    <div className="text-xs text-gray-400">{roleNames[currentUser?.role || '']}</div>
                  </div>
                )}
              </div>
            </Dropdown>
          </div>
        </Header>
        <Content className="overflow-auto bg-slate-900">{children}</Content>
      </Layout>
    </Layout>
  );
}
