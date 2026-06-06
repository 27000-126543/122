import React, { useState } from 'react';
import { Layout } from 'antd';
import { cn } from '@/lib/utils';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import RightPanel from './RightPanel';
import { useUserStore } from '@/store/useUserStore';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const { Content } = Layout;

export interface MainLayoutProps {
  children: React.ReactNode;
  className?: string;
}

export default function MainLayout({ children, className }: MainLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const { isLoggedIn, currentUser } = useUserStore();

  if (!isLoggedIn || !currentUser) {
    return <LoadingSpinner mode="fullscreen" text="正在登录..." />;
  }

  return (
    <Layout className={cn('h-screen overflow-hidden bg-gray-50', className)}>
      <Sidebar
        collapsed={sidebarCollapsed}
        onCollapse={setSidebarCollapsed}
      />
      <Layout className="flex flex-col overflow-hidden">
        <TopBar
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
          rightPanelOpen={rightPanelOpen}
          onToggleRightPanel={() => setRightPanelOpen(!rightPanelOpen)}
        />
        <Layout className="flex-1 overflow-hidden">
          <Content
            className={cn(
              'flex-1 overflow-auto transition-all duration-300',
              rightPanelOpen ? 'mr-80' : 'mr-12'
            )}
          >
            <div className="min-h-full p-4">
              {children}
            </div>
          </Content>
          <RightPanel
            open={rightPanelOpen}
            onToggle={() => setRightPanelOpen(!rightPanelOpen)}
          />
        </Layout>
      </Layout>
    </Layout>
  );
}
