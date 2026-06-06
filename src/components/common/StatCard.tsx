import React from 'react';
import { Card } from 'antd';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

export type StatCardStatus = 'normal' | 'warning' | 'danger';

export interface StatCardProps {
  icon: React.ReactNode;
  title: string;
  value: number | string;
  changeRate?: number;
  status?: StatCardStatus;
  suffix?: string;
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

const statusConfig: Record<StatCardStatus, { borderColor: string; bgColor: string; iconColor: string }> = {
  normal: {
    borderColor: 'border-blue-500/30',
    bgColor: 'bg-blue-500/5',
    iconColor: 'text-blue-500',
  },
  warning: {
    borderColor: 'border-yellow-500/30',
    bgColor: 'bg-yellow-500/5',
    iconColor: 'text-yellow-500',
  },
  danger: {
    borderColor: 'border-red-500/30',
    bgColor: 'bg-red-500/5',
    iconColor: 'text-red-500',
  },
};

export default function StatCard({
  icon,
  title,
  value,
  changeRate,
  status = 'normal',
  suffix = '',
  onClick,
  className,
  style,
}: StatCardProps) {
  const config = statusConfig[status];

  const getChangeIcon = () => {
    if (changeRate === undefined) return null;
    if (changeRate > 0) return <TrendingUp className="w-4 h-4 text-green-500" />;
    if (changeRate < 0) return <TrendingDown className="w-4 h-4 text-red-500" />;
    return <Minus className="w-4 h-4 text-gray-500" />;
  };

  const getChangeColor = () => {
    if (changeRate === undefined) return 'text-gray-500';
    if (changeRate > 0) return 'text-green-500';
    if (changeRate < 0) return 'text-red-500';
    return 'text-gray-500';
  };

  return (
    <Card
      className={cn(
        'border-l-4 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer overflow-hidden',
        config.borderColor,
        config.bgColor,
        className
      )}
      styles={{ body: { padding: '16px 20px' } }}
      style={style}
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-gray-500 text-sm mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-800 mb-2 animate-fade-in">
            {value}
            {suffix && <span className="text-sm font-normal text-gray-500 ml-1">{suffix}</span>}
          </p>
          {changeRate !== undefined && (
            <div className="flex items-center gap-1 text-sm">
              {getChangeIcon()}
              <span className={cn(getChangeColor(), 'font-medium')}>
                {changeRate > 0 ? '+' : ''}{changeRate.toFixed(1)}%
              </span>
              <span className="text-gray-400 ml-1">较昨日</span>
            </div>
          )}
        </div>
        <div className={cn('p-3 rounded-xl bg-white shadow-sm', config.iconColor)}>
          {icon}
        </div>
      </div>
    </Card>
  );
}
