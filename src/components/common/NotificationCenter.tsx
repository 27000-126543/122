import React, { useState, useMemo } from 'react';
import { Drawer, Tabs, Empty, Tag, Badge, Button } from 'antd';
import { Bell, AlertTriangle, AlertCircle, Info, CheckCircle, CheckCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNotificationStore } from '@/store/useNotificationStore';
import { useUserStore } from '@/store/useUserStore';
import type { Notification } from '@/types';

export type NotificationFilterType = 'all' | 'warning' | 'danger' | 'info';

export interface NotificationCenterProps {
  open: boolean;
  onClose: () => void;
}

const typeConfig: Record<Notification['type'], { icon: React.ReactNode; color: string; label: string }> = {
  info: {
    icon: <Info className="w-4 h-4" />,
    color: 'text-blue-500 bg-blue-50',
    label: '信息',
  },
  warning: {
    icon: <AlertTriangle className="w-4 h-4" />,
    color: 'text-yellow-500 bg-yellow-50',
    label: '警告',
  },
  danger: {
    icon: <AlertCircle className="w-4 h-4" />,
    color: 'text-red-500 bg-red-50',
    label: '危险',
  },
  success: {
    icon: <CheckCircle className="w-4 h-4" />,
    color: 'text-green-500 bg-green-50',
    label: '成功',
  },
};

const formatTime = (timestamp: string): string => {
  const now = new Date();
  const time = new Date(timestamp);
  const diffMs = now.getTime() - time.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return '刚刚';
  if (diffMins < 60) return `${diffMins}分钟前`;
  if (diffHours < 24) return `${diffHours}小时前`;
  if (diffDays < 7) return `${diffDays}天前`;
  return time.toLocaleDateString('zh-CN');
};

export default function NotificationCenter({ open, onClose }: NotificationCenterProps) {
  const { notifications, markAsRead } = useNotificationStore();
  const { currentUser } = useUserStore();
  const [activeTab, setActiveTab] = useState<NotificationFilterType>('all');

  const filteredNotifications = useMemo(() => {
    let filtered = notifications;

    if (currentUser) {
      filtered = filtered.filter((n) => n.targetRoles.includes(currentUser.role));
    }

    if (activeTab !== 'all') {
      filtered = filtered.filter((n) => n.type === activeTab);
    }

    return filtered.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [notifications, activeTab, currentUser]);

  const unreadCount = useMemo(() => {
    return filteredNotifications.filter((n) => !n.isRead).length;
  }, [filteredNotifications]);

  const tabItems = [
    { key: 'all', label: '全部', count: filteredNotifications.length },
    { key: 'warning', label: '警告', count: filteredNotifications.filter((n) => n.type === 'warning').length },
    { key: 'danger', label: '危险', count: filteredNotifications.filter((n) => n.type === 'danger').length },
    { key: 'info', label: '信息', count: filteredNotifications.filter((n) => n.type === 'info' || n.type === 'success').length },
  ];

  const handleMarkAsRead = (id: string) => {
    markAsRead(id);
  };

  const handleMarkAllAsRead = () => {
    filteredNotifications.forEach((n) => {
      if (!n.isRead) markAsRead(n.id);
    });
  };

  const renderNotificationItem = (notification: Notification) => {
    const config = typeConfig[notification.type];

    return (
      <div
        key={notification.id}
        className={cn(
          'p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer',
          !notification.isRead && 'bg-blue-50/30'
        )}
        onClick={() => handleMarkAsRead(notification.id)}
      >
        <div className="flex items-start gap-3">
          <div className={cn('p-2 rounded-lg flex-shrink-0', config.color)}>
            {config.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Tag color={notification.type === 'danger' ? 'red' : notification.type === 'warning' ? 'gold' : 'blue'}>
                {config.label}
              </Tag>
              {!notification.isRead && (
                <Badge status="processing" dot />
              )}
            </div>
            <h4 className="font-medium text-gray-800 mb-1">{notification.title}</h4>
            <p className="text-sm text-gray-500 line-clamp-2 mb-2">{notification.message}</p>
            <span className="text-xs text-gray-400">{formatTime(notification.timestamp)}</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Drawer
      title={
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-blue-500" />
            <span className="font-semibold">通知中心</span>
            {unreadCount > 0 && (
              <Badge count={unreadCount} size="small" className="ml-2" />
            )}
          </div>
          {unreadCount > 0 && (
            <Button
              type="text"
              size="small"
              icon={<CheckCheck className="w-4 h-4" />}
              onClick={handleMarkAllAsRead}
            >
              全部已读
            </Button>
          )}
        </div>
      }
      placement="right"
      width={420}
      onClose={onClose}
      open={open}
      destroyOnClose
    >
      <Tabs
        activeKey={activeTab}
        onChange={(key) => setActiveTab(key as NotificationFilterType)}
        items={tabItems.map((item) => ({
          key: item.key,
          label: (
            <span className="px-1">
              {item.label}
              {item.count > 0 && (
                <span className="ml-1 text-xs text-gray-400">({item.count})</span>
              )}
            </span>
          ),
        }))}
      />

      <div className="mt-4 -mx-6">
        {filteredNotifications.length === 0 ? (
          <Empty description="暂无通知" className="py-12" />
        ) : (
          <div className="max-h-[calc(100vh-220px)] overflow-y-auto">
            {filteredNotifications.map(renderNotificationItem)}
          </div>
        )}
      </div>
    </Drawer>
  );
}
