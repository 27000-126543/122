import React, { useState, useEffect } from 'react';
import { Layout, Badge, Button, Avatar, Dropdown, Space, Tooltip } from 'antd';
import {
  Bell,
  LogOut,
  Clock,
  Shield,
  User,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Maximize2,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUserStore } from '@/store/useUserStore';
import { useNotificationStore } from '@/store/useNotificationStore';
import { useSceneStore } from '@/store/useSceneStore';
import NotificationCenter from '@/components/common/NotificationCenter';
import ConfirmDialog from '@/components/common/ConfirmDialog';

const { Header } = Layout;

export interface TopBarProps {
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  rightPanelOpen: boolean;
  onToggleRightPanel: () => void;
  className?: string;
}

export default function TopBar({
  sidebarCollapsed,
  onToggleSidebar,
  rightPanelOpen,
  onToggleRightPanel,
  className,
}: TopBarProps) {
  const { currentUser, logout } = useUserStore();
  const { notifications } = useNotificationStore();
  const { isEmergencyMode, setEmergencyMode } = useSceneStore();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const unreadCount = React.useMemo(() => {
    if (!currentUser) return 0;
    return notifications.filter(
      (n) => !n.isRead && n.targetRoles.includes(currentUser.role)
    ).length;
  }, [notifications, currentUser]);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      weekday: 'long',
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  };

  const handleLogout = () => {
    logout();
    setLogoutConfirmOpen(false);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const roleMap: Record<string, string> = {
    border: '边检人员',
    customs: '海关人员',
    quarantine: '检疫人员',
    commander: '总指挥',
  };

  const userMenuItems = [
    {
      key: 'profile',
      icon: <User className="w-4 h-4" />,
      label: '个人中心',
    },
    {
      key: 'role',
      icon: <Shield className="w-4 h-4" />,
      label: currentUser ? `角色：${roleMap[currentUser.role]}` : '',
      disabled: true,
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'logout',
      icon: <LogOut className="w-4 h-4 text-red-500" />,
      label: <span className="text-red-500">退出登录</span>,
      onClick: () => setLogoutConfirmOpen(true),
    },
  ];

  return (
    <Header
      className={cn(
        'h-16 px-4 flex items-center justify-between border-b border-gray-100 bg-white/80 backdrop-blur-md sticky top-0 z-40',
        isEmergencyMode && 'bg-red-50/80 border-red-200',
        className
      )}
      style={{ padding: 0 }}
    >
      <div className="flex items-center gap-4">
        <Button
          type="text"
          icon={sidebarCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          onClick={onToggleSidebar}
          className="hover:bg-gray-100"
        />

        {isEmergencyMode && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-red-500/10 border border-red-500/30 rounded-full">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            <span className="text-red-600 text-sm font-medium">应急模式已启动</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3 text-gray-600">
          <Clock className="w-4 h-4 text-blue-500" />
          <div className="flex flex-col items-end leading-tight">
            <span className="text-sm font-mono font-semibold text-gray-800">
              {formatTime(currentTime)}
            </span>
            <span className="text-xs text-gray-500">{formatDate(currentTime)}</span>
          </div>
        </div>

        <div className="h-8 w-px bg-gray-200" />

        <Space size={8}>
          <Tooltip title="全屏">
            <Button
              type="text"
              icon={<Maximize2 className="w-5 h-5" />}
              onClick={toggleFullscreen}
              className="hover:bg-gray-100"
            />
          </Tooltip>

          <Tooltip title="数据面板">
            <Button
              type="text"
              icon={rightPanelOpen ? <PanelRightClose className="w-5 h-5" /> : <PanelRightOpen className="w-5 h-5" />}
              onClick={onToggleRightPanel}
              className={cn('hover:bg-gray-100', rightPanelOpen && 'bg-blue-50 text-blue-500')}
            />
          </Tooltip>

          <Tooltip title="应急模式">
            <Button
              type="text"
              danger={isEmergencyMode}
              onClick={() => setEmergencyMode(!isEmergencyMode)}
              className={cn(
                'hover:bg-gray-100 transition-all',
                isEmergencyMode && 'bg-red-50 text-red-500 hover:bg-red-100'
              )}
            >
              <div className="flex items-center gap-2">
                <div className={cn('w-2 h-2 rounded-full', isEmergencyMode ? 'bg-red-500 animate-pulse' : 'bg-gray-300')} />
                <span className="text-sm">应急</span>
              </div>
            </Button>
          </Tooltip>

          <Tooltip title="通知中心">
            <Badge count={unreadCount} size="small" offset={[-2, 2]}>
              <Button
                type="text"
                icon={<Bell className="w-5 h-5" />}
                onClick={() => setNotificationOpen(true)}
                className="hover:bg-gray-100"
              />
            </Badge>
          </Tooltip>
        </Space>

        <div className="h-8 w-px bg-gray-200" />

        <Dropdown
          menu={{ items: userMenuItems }}
          placement="bottomRight"
          trigger={['click']}
        >
          <div className="flex items-center gap-3 cursor-pointer hover:bg-gray-100 px-3 py-1.5 rounded-lg transition-colors">
            <Avatar
              src={currentUser?.avatar}
              size={36}
              className="border-2 border-blue-500/30"
            >
              <User className="w-5 h-5" />
            </Avatar>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-medium text-gray-800">
                {currentUser?.name || '未登录'}
              </span>
              <span className="text-xs text-gray-500 flex items-center gap-1">
                {currentUser ? roleMap[currentUser.role] : '请登录'}
                <ChevronDown className="w-3 h-3" />
              </span>
            </div>
          </div>
        </Dropdown>
      </div>

      <NotificationCenter
        open={notificationOpen}
        onClose={() => setNotificationOpen(false)}
      />

      <ConfirmDialog
        open={logoutConfirmOpen}
        title="确认退出登录"
        content="您确定要退出登录吗？退出后将无法继续使用系统功能。"
        type="warning"
        okText="确认退出"
        cancelText="取消"
        onOk={handleLogout}
        onCancel={() => setLogoutConfirmOpen(false)}
      />
    </Header>
  );
}
