import { useState, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Card, Table, Button, Tag, Modal, Input, Steps, Timeline, message } from 'antd';
import { AlertOutlined, CheckOutlined, CloseOutlined, HistoryOutlined } from '@ant-design/icons';
import MainLayout from '@/components/MainLayout';
import { IsolationArea, PathArrow, Passenger } from '@/three/components';
import { useApprovalStore } from '@/store/useApprovalStore';
import { useUserStore } from '@/store/useUserStore';
import { getPathArrowProps, createMockPassenger } from '@/utils/threeHelpers';
import type { ApprovalTask, ApprovalStatus, UserRole, PathPoint } from '@/types';

const { TextArea } = Input;
const { Step } = Steps;

const roleStepMap: Record<UserRole, number> = {
  border: 0,
  customs: 1,
  quarantine: 2,
  commander: 2,
};

const statusNames: Record<string, string> = {
  pending: '待审批',
  processing: '审批中',
  approved: '已通过',
  rejected: '已拒绝',
};

const riskPaths: PathPoint[][] = [
  [[-10, 0.1, 10], [-5, 0.1, 5], [0, 0.1, 0], [5, 0.1, -5], [10, 0.1, -10]],
  [[-8, 0.1, 8], [-3, 0.1, 3], [2, 0.1, -2], [7, 0.1, -7]],
];

const getStepStatus = (step: any, index: number, current: number) => {
  if (step.status === 'approved') return 'finish';
  if (step.status === 'rejected') return 'error';
  return index === current ? 'process' : 'wait';
};

export default function HighRiskPage() {
  const { approvalTasks, approveStep } = useApprovalStore();
  const { currentUser } = useUserStore();
  const [selectedTask, setSelectedTask] = useState<ApprovalTask | null>(null);
  const [comment, setComment] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);

  const pendingTasks = approvalTasks.filter((t) => t.status === 'pending' || t.status === 'processing');
  const completedTasks = approvalTasks.filter((t) => t.status === 'approved' || t.status === 'rejected');
  const approvedCount = approvalTasks.filter((t) => t.status === 'approved').length;
  const rejectedCount = approvalTasks.filter((t) => t.status === 'rejected').length;

  const canApprove = (task: ApprovalTask): boolean => {
    if (!currentUser) return false;
    const stepIndex = roleStepMap[currentUser.role];
    return stepIndex >= task.currentStep && stepIndex < task.steps.length && task.steps[stepIndex].status === 'pending';
  };

  const handleApprove = (task: ApprovalTask, status: Exclude<ApprovalStatus, 'pending'>) => {
    setSelectedTask(task);
    setComment('');
    setModalVisible(true);
  };

  const confirmApproval = (status: Exclude<ApprovalStatus, 'pending'>) => {
    if (selectedTask) {
      approveStep(selectedTask.id, status, comment || (status === 'approved' ? '同意' : '拒绝'));
      setModalVisible(false);
      message.success(`审批${status === 'approved' ? '通过' : '拒绝'}成功`);
    }
  };

  const columns = useMemo(() => [
    {
      title: '旅客姓名',
      dataIndex: 'passengerName',
      key: 'passengerName',
      render: (text: string) => <span className="text-red-400 font-medium">{text}</span>,
    },
    {
      title: '原因',
      dataIndex: 'reason',
      key: 'reason',
      render: (text: string) => <span className="text-gray-300 text-sm">{text}</span>,
    },
    {
      title: '当前步骤',
      key: 'currentStep',
      render: (_: unknown, record: ApprovalTask) => (
        <span className="text-cyan-400">
          {record.currentStep < record.steps.length ? record.steps[record.currentStep].name : '已完成'}
        </span>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'approved' ? 'green' : status === 'rejected' ? 'red' : status === 'processing' ? 'processing' : 'default'}>
          {statusNames[status]}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: ApprovalTask) => (
        <div className="flex gap-1">
          {canApprove(record) ? (
            <>
              <Button type="primary" size="small" icon={<CheckOutlined />} onClick={() => handleApprove(record, 'approved')} className="bg-green-500 border-green-500">通过</Button>
              <Button danger size="small" icon={<CloseOutlined />} onClick={() => handleApprove(record, 'rejected')}>拒绝</Button>
            </>
          ) : (
            <span className="text-gray-500 text-sm">无权限</span>
          )}
        </div>
      ),
    },
  ], []);

  return (
    <MainLayout>
      <div className="h-full flex p-4 gap-4">
        <Card className="w-1/2 bg-slate-800/50 border-slate-700 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-red-400 font-medium text-lg flex items-center gap-2">
              <AlertOutlined /> 3D 高风险追踪
            </h3>
            <Tag color="red" className="animate-pulse">{pendingTasks.length} 个待审批</Tag>
          </div>
          <div className="flex gap-4 mb-4">
            <Card className="flex-1 bg-slate-700/50 border-slate-600 p-3">
              <div className="text-gray-400 text-xs mb-1">待审批</div>
              <div className="text-yellow-400 text-2xl font-bold">{pendingTasks.length}</div>
            </Card>
            <Card className="flex-1 bg-slate-700/50 border-slate-600 p-3">
              <div className="text-gray-400 text-xs mb-1">已通过</div>
              <div className="text-green-400 text-2xl font-bold">{approvedCount}</div>
            </Card>
            <Card className="flex-1 bg-slate-700/50 border-slate-600 p-3">
              <div className="text-gray-400 text-xs mb-1">已拒绝</div>
              <div className="text-red-400 text-2xl font-bold">{rejectedCount}</div>
            </Card>
          </div>
          <div className="flex-1 min-h-0">
            <Canvas camera={{ position: [0, 20, 25], fov: 50 }}>
              <color attach="background" args={['#0f172a']} />
              <ambientLight intensity={0.5} />
              <directionalLight position={[10, 20, 10]} intensity={1} />
              <IsolationArea />
              {riskPaths.flatMap((path, pathIndex) =>
                getPathArrowProps(path, 'risk', 0.5).map((props, i) => (
                  <PathArrow key={`risk-${pathIndex}-${i}`} {...props} />
                ))
              )}
              {pendingTasks.slice(0, 5).map((task, i) => (
                <Passenger key={task.id} passenger={createMockPassenger(task.id, [-8 + i * 4, 0, -5 + i * 2] as [number, number, number], 'high')} />
              ))}
            </Canvas>
          </div>
        </Card>

        <div className="w-1/2 flex flex-col gap-4">
          <Card className="bg-slate-800/50 border-slate-700 flex-1 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-medium text-lg">审批任务</h3>
              <Button icon={<HistoryOutlined />} onClick={() => setHistoryVisible(true)} className="bg-slate-700 border-slate-600 text-white">审批历史</Button>
            </div>
            <Table dataSource={approvalTasks} columns={columns} rowKey="id" size="small" pagination={{ pageSize: 5 }} />
          </Card>
          {selectedTask && (
            <Card className="bg-slate-800/50 border-slate-700">
              <h4 className="text-white font-medium mb-3">审批进度</h4>
              <Steps current={selectedTask.currentStep} direction="vertical" size="small">
                {selectedTask.steps.map((step, index) => (
                  <Step
                    key={index}
                    title={step.name}
                    description={
                      <div className="text-xs">
                        {step.approver && <div>审批人: {step.approver}</div>}
                        {step.approvedAt && <div>时间: {new Date(step.approvedAt).toLocaleString()}</div>}
                        {step.comment && <div>备注: {step.comment}</div>}
                      </div>
                    }
                    status={getStepStatus(step, index, selectedTask.currentStep)}
                  />
                ))}
              </Steps>
            </Card>
          )}
        </div>
      </div>

      <Modal
        title="审批意见"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setModalVisible(false)}>取消</Button>,
          <Button key="reject" danger onClick={() => confirmApproval('rejected')}>拒绝</Button>,
          <Button key="approve" type="primary" className="bg-green-500 border-green-500" onClick={() => confirmApproval('approved')}>通过</Button>,
        ]}
      >
        <div className="mb-4">
          <div className="text-gray-400 text-sm mb-1">旅客</div>
          <div className="text-white font-medium">{selectedTask?.passengerName}</div>
        </div>
        <div className="mb-4">
          <div className="text-gray-400 text-sm mb-1">原因</div>
          <div className="text-gray-300">{selectedTask?.reason}</div>
        </div>
        <div>
          <div className="text-gray-400 text-sm mb-1">审批备注</div>
          <TextArea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="请输入审批意见..." rows={4} />
        </div>
      </Modal>

      <Modal
        title="审批历史记录"
        open={historyVisible}
        onCancel={() => setHistoryVisible(false)}
        footer={[<Button key="close" onClick={() => setHistoryVisible(false)}>关闭</Button>]}
        width={600}
      >
        <Timeline
          items={completedTasks.slice().reverse().map((task) => ({
            color: task.status === 'approved' ? 'green' : 'red',
            children: (
              <div>
                <div className="font-medium text-white">{task.passengerName} - {statusNames[task.status]}</div>
                <div className="text-gray-400 text-sm">{task.reason}</div>
                <div className="text-gray-500 text-xs mt-1">{new Date(task.createdAt).toLocaleString()}</div>
              </div>
            ),
          }))}
        />
      </Modal>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        .animate-pulse {
          animation: pulse 1.5s ease-in-out infinite;
        }
      `}</style>
    </MainLayout>
  );
}
