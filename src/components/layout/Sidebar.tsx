import React, { useMemo } from 'react';
import { Layout, Menu, Tooltip } from 'antd';
import {
  Monitor,
  Car,
  Users,
  Package,
  AlertTriangle,
  Siren,
  BarChart3,
  Shield,
  LayoutDashboard,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUserStore } from '@/store/useUserStore';
import { useSceneStore } from '@/store/useSceneStore';
import type { UserRole, AreaType } from '@/types';

const { Sider } = Layout;

interface MenuItem {
  key: string;
  label: string;
  icon: React.ReactNode;
  area: AreaType;
  allowedRoles: UserRole[];
  tooltip?: string;
}

const menuItems: MenuItem[] = [
  {
    key: 'overview',
    label: '监控大屏',
    icon: <Monitor className="w-5 h-5" />,
    area: 'overview',
    allowedRoles: ['border', 'customs', 'quarantine', 'commander'],
  },
  {
    key: 'vehicle',
    label: '车辆通道',
    icon: <Car className="w-5 h-5" />,
    area: 'vehicle',
    allowedRoles: ['border', 'customs', 'commander'],
  },
  {
    key: 'passenger',
    label: '旅客大厅',
    icon: <Users className="w-5 h-5" />,
    area: 'passenger',
    allowedRoles: ['border', 'quarantine', 'commander'],
  },
  {
    key: 'cargo',
    label: '货物检查',
    icon: <Package className="w-5 h-5" />,
    area: 'cargo',
    allowedRoles: ['customs', 'commander'],
  },
  {
    key: 'isolation',
    label: '高风险追踪',
    icon: <AlertTriangle className="w-5 h-5" />,
    area: 'isolation',
    allowedRoles: ['border', 'customs', 'quarantine', 'commander'],
  },
  {
    key: 'emergency',
    label: '应急指挥',
    icon: <Siren className="w-5 h-5" />,
    area: 'control',
    allowedRoles: ['commander'],
    tooltip: '仅总指挥可见',
  },
  {
    key: 'statistics',
    label: '数据统计',
    icon: <BarChart3 className="w-5 h-5" />,
    area: 'overview',
    allowedRoles: ['border', 'customs', 'quarantine', 'commander'],
  },
  {
    key: 'permission',
    label: '权限管理',
    icon: <Shield className="w-5 h-5" />,
    area: 'overview',
    allowedRoles: ['commander'],
    tooltip: '仅总指挥可见',
  },
];

export interface SidebarProps {
  collapsed: boolean;
  onCollapse: (collapsed: boolean) => void;
  className?: string;
}

export default function Sidebar({ collapsed, onCollapse, className }: SidebarProps) {
  const { currentUser, hasPermission } = useUserStore();
  const { activeArea, switchArea } = useSceneStore();

  const filteredMenuItems = useMemo(() => {
    return menuItems.filter((item) => hasPermission(item.allowedRoles));
  }, [hasPermission]);

  const handleMenuClick = ({ key }: { key: string }) => {
    const item = menuItems.find((i) => i.key === key);
    if (item) {
      switchArea(item.area);
    }
  };

  const selectedKey = useMemo(() => {
    const activeItem = menuItems.find((item) => item.area === activeArea && hasPermission(item.allowedRoles));
    return activeItem ? [activeItem.key] : [filteredMenuItems[0]?.key || 'overview'];
  }, [activeArea, hasPermission, filteredMenuItems]);

  const renderMenuItem = (item: MenuItem) => {
    const menuItem = {
      key: item.key,
      icon: item.icon,
      label: item.tooltip && collapsed ? (
        <Tooltip title={item.tooltip} placement="right">
          <span>{item.label}</span>
        </Tooltip>
      ) : (
        item.label
      ),
    };

    return menuItem;
  };

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      onCollapse={onCollapse}
      width={240}
      collapsedWidth={72}
      className={cn(
        'border-r border-gray-100 bg-gradient-to-b from-gray-900 to-gray-800',
        className
      )}
      style={{ padding: 0 }}
    >
      <div className="flex flex-col h-full">
        <div className="h-16 flex items-center justify-center border-b border-gray-700/50">
          <div className="flex items-center gap-3 px-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/30">
              <LayoutDashboard className="w-6 h-6 text-white" />
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="text-white font-bold text-lg">智慧口岸</span>
                <span className="text-gray-400 text-xs">可视化管控平台</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 py-4 overflow-y-auto">
          {!collapsed && currentUser && (
            <div className="px-4 mb-4">
              <div className="p-3 rounded-xl bg-gray-700/30 border border-gray-600/30">
                <div className="flex items-center gap-3">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-10 h-10 rounded-full object-cover border-2 border-blue-500/50"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium truncate">{currentUser.name}</p>
                    <p className="text-gray-400 text-xs">
                      {currentUser.role === 'border' && '边检人员'}
                      {currentUser.role === 'customs' && '海关人员'}
                      {currentUser.role === 'quarantine' && '检疫人员'}
                      {currentUser.role === 'commander' && '总指挥'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <Menu
            mode="inline"
            selectedKeys={selectedKey}
            onClick={handleMenuClick}
            items={filteredMenuItems.map(renderMenuItem)}
            className="!bg-transparent !border-r-0 [&_.ant-menu-item]:mx-2 [&_.ant-menu-item]:rounded-lg [&_.ant-menu-item-selected]:!bg-gradient-to-r [&_.ant-menu-item-selected]:!from-blue-500/20 [&_.ant-menu-item-selected]:!to-blue-500/5 [&_.ant-menu-item-selected]:!text-blue-400 [&_.ant-menu-item:hover]:!bg-white/5"
            theme="dark"
          />
        </div>

        {!collapsed && (
          <div className="p-4 border-t border-gray-700/50">
            <div className="text-center">
              <p className="text-gray-500 text-xs">v1.0.0</p>
              <p className="text-gray-600 text-xs mt-1">智慧边境口岸</p>
            </div>
          </div>
        )}
      </div>
    </Sider>
  );
}
