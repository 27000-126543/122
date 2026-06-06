import { create } from 'zustand';
import * as XLSX from 'xlsx';
import type { OperationLog } from '../types';
import { mockOperationLogs } from '../utils/mockData';

interface LogState {
  operationLogs: OperationLog[];
  addLog: (log: Omit<OperationLog, 'id' | 'timestamp'>) => void;
  exportLogs: (format?: 'json' | 'excel') => void;
}

export const useLogStore = create<LogState>((set, get) => ({
  operationLogs: mockOperationLogs,

  addLog: (log) => {
    const newLog: OperationLog = {
      ...log,
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    set({ operationLogs: [newLog, ...get().operationLogs] });
  },

  exportLogs: (format = 'excel') => {
    const logs = get().operationLogs;
    if (format === 'json') {
      const dataStr = JSON.stringify(logs, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `operation-logs-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
    } else {
      const worksheet = XLSX.utils.json_to_sheet(logs);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, '操作日志');
      XLSX.writeFile(workbook, `operation-logs-${new Date().toISOString().split('T')[0]}.xlsx`);
    }
  },
}));
