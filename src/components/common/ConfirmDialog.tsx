import React from 'react';
import { Modal, Button } from 'antd';
import { AlertTriangle, CheckCircle, Info, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ConfirmDialogType = 'danger' | 'warning' | 'info' | 'success';

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  content: React.ReactNode;
  type?: ConfirmDialogType;
  okText?: string;
  cancelText?: string;
  onOk: () => void;
  onCancel: () => void;
  confirmLoading?: boolean;
  width?: number | string;
  className?: string;
}

const typeConfig: Record<ConfirmDialogType, { icon: React.ReactNode; iconBg: string; okBtnDanger: boolean; okBtnType: 'primary' | 'default' }> = {
  danger: {
    icon: <XCircle className="w-8 h-8 text-red-500" />,
    iconBg: 'bg-red-50',
    okBtnDanger: true,
    okBtnType: 'primary',
  },
  warning: {
    icon: <AlertTriangle className="w-8 h-8 text-yellow-500" />,
    iconBg: 'bg-yellow-50',
    okBtnDanger: false,
    okBtnType: 'primary',
  },
  info: {
    icon: <Info className="w-8 h-8 text-blue-500" />,
    iconBg: 'bg-blue-50',
    okBtnDanger: false,
    okBtnType: 'primary',
  },
  success: {
    icon: <CheckCircle className="w-8 h-8 text-green-500" />,
    iconBg: 'bg-green-50',
    okBtnDanger: false,
    okBtnType: 'primary',
  },
};

export default function ConfirmDialog({
  open,
  title,
  content,
  type = 'warning',
  okText = '确认',
  cancelText = '取消',
  onOk,
  onCancel,
  confirmLoading = false,
  width = 480,
  className,
}: ConfirmDialogProps) {
  const config = typeConfig[type];

  return (
    <Modal
      open={open}
      title={null}
      onCancel={onCancel}
      footer={null}
      width={width}
      destroyOnClose
      className={cn('rounded-xl overflow-hidden', className)}
      styles={{
        mask: { backdropFilter: 'blur(4px)' },
      }}
    >
      <div className="p-6">
        <div className="flex items-start gap-4">
          <div className={cn('p-3 rounded-full flex-shrink-0', config.iconBg)}>
            {config.icon}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">{title}</h3>
            <div className="text-gray-600 text-sm leading-relaxed">{content}</div>
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-100">
        <Button size="large" onClick={onCancel} disabled={confirmLoading}>
          {cancelText}
        </Button>
        <Button
          type={config.okBtnType}
          danger={config.okBtnDanger}
          size="large"
          onClick={onOk}
          loading={confirmLoading}
        >
          {okText}
        </Button>
      </div>
    </Modal>
  );
}
