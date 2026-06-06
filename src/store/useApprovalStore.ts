import { create } from 'zustand';
import type { ApprovalTask, ApprovalStatus, UserRole } from '../types';
import { mockApprovalTasks } from '../utils/mockData';
import { useNotificationStore } from './useNotificationStore';
import { useLogStore } from './useLogStore';
import { useUserStore } from './useUserStore';

const roleStepMap: Record<UserRole, number> = {
  border: 0,
  customs: 1,
  quarantine: 2,
  commander: 2,
};

interface ApprovalState {
  approvalTasks: ApprovalTask[];
  createApproval: (task: Omit<ApprovalTask, 'id' | 'createdAt' | 'currentStep' | 'status'>) => void;
  approveStep: (taskId: string, status: Exclude<ApprovalStatus, 'pending'>, comment: string) => void;
}

export const useApprovalStore = create<ApprovalState>((set, get) => ({
  approvalTasks: mockApprovalTasks,

  createApproval: (task) => {
    const newTask: ApprovalTask = {
      ...task,
      id: `approval-${Date.now()}`,
      createdAt: new Date().toISOString(),
      currentStep: 0,
      status: 'pending',
      steps: task.steps.map(s => ({ ...s, status: 'pending' as ApprovalStatus })),
    };

    set({ approvalTasks: [newTask, ...get().approvalTasks] });

    const user = useUserStore.getState().currentUser;
    if (user) {
      useLogStore.getState().addLog({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: '创建审批任务',
        details: `为旅客 ${task.passengerName} 创建审批任务，原因：${task.reason}`,
        ip: '192.168.1.100',
      });
    }

    useNotificationStore.getState().pushToAll(
      '新审批任务',
      `旅客 ${task.passengerName} 的审批任务已创建，请相关人员处理`,
      'warning',
      ['commander', 'border', 'customs', 'quarantine']
    );
  },

  approveStep: (taskId, status, comment) => {
    const user = useUserStore.getState().currentUser;
    if (!user) return;

    const taskIndex = get().approvalTasks.findIndex(t => t.id === taskId);
    if (taskIndex === -1) return;

    const task = get().approvalTasks[taskIndex];
    const stepIndex = roleStepMap[user.role];

    if (stepIndex < task.currentStep || stepIndex >= task.steps.length) return;
    if (task.steps[stepIndex].status !== 'pending') return;

    const updatedSteps = [...task.steps];
    updatedSteps[stepIndex] = {
      ...updatedSteps[stepIndex],
      approver: user.name,
      approvedAt: new Date().toISOString(),
      comment,
      status,
    };

    let newCurrentStep = task.currentStep;
    let newStatus: ApprovalStatus = task.status;

    if (status === 'rejected') {
      newStatus = 'rejected';
    } else if (status === 'approved') {
      if (stepIndex === task.currentStep) {
        let nextStep = stepIndex + 1;
        while (nextStep < updatedSteps.length && updatedSteps[nextStep].status === 'approved') {
          nextStep++;
        }
        newCurrentStep = nextStep;
        if (nextStep >= updatedSteps.length) {
          newStatus = 'approved';
        }
      }
    }

    const updatedTasks = [...get().approvalTasks];
    updatedTasks[taskIndex] = {
      ...task,
      steps: updatedSteps,
      currentStep: newCurrentStep,
      status: newStatus,
    };

    set({ approvalTasks: updatedTasks });

    useLogStore.getState().addLog({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: '审批处理',
      details: `${status === 'approved' ? '批准' : '拒绝'} 旅客 ${task.passengerName} 的审批，步骤：${task.steps[stepIndex].name}，备注：${comment}`,
      ip: '192.168.1.100',
    });

    const statusText = status === 'approved' ? '已批准' : '已拒绝';
    useNotificationStore.getState().pushToAll(
      `审批${statusText}`,
      `旅客 ${task.passengerName} 的审批步骤 ${task.steps[stepIndex].name} ${statusText}`,
      status === 'approved' ? 'success' : 'danger',
      ['commander', 'border', 'customs', 'quarantine']
    );
  },
}));
