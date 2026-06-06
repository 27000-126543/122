import * as XLSX from 'xlsx';
import type { DailyStatistics, Vehicle, Passenger, AbnormalEvent } from '../types';

export interface ExportData {
  overview: DailyStatistics;
  vehicles: Vehicle[];
  passengers: Passenger[];
  abnormalEvents: AbnormalEvent[];
}

const overviewHeaders = [
  { key: 'label', title: '统计项', width: 20 },
  { key: 'value', title: '数值', width: 15 },
  { key: 'unit', title: '单位', width: 10 },
];

const vehicleHeaders = [
  { key: 'plateNumber', title: '车牌号', width: 15 },
  { key: 'type', title: '车辆类型', width: 10 },
  { key: 'load', title: '载重', width: 10 },
  { key: 'maxLoad', title: '最大载重', width: 12 },
  { key: 'status', title: '状态', width: 10 },
  { key: 'checkStatus', title: '检查状态', width: 12 },
];

const passengerHeaders = [
  { key: 'name', title: '姓名', width: 12 },
  { key: 'passportNumber', title: '护照号', width: 20 },
  { key: 'riskLevel', title: '风险等级', width: 10 },
  { key: 'status', title: '状态', width: 10 },
  { key: 'checkCounterId', title: '检查口', width: 10 },
  { key: 'isHighRisk', title: '高风险', width: 10 },
];

const abnormalEventHeaders = [
  { key: 'time', title: '发生时间', width: 20 },
  { key: 'type', title: '事件类型', width: 15 },
  { key: 'description', title: '事件描述', width: 30 },
  { key: 'level', title: '风险等级', width: 10 },
  { key: 'status', title: '处理状态', width: 10 },
  { key: 'handler', title: '处理人', width: 12 },
];

const statusMap: Record<string, string> = {
  waiting: '等待中',
  inspecting: '检查中',
  pass: '已通过',
  reject: '已拒绝',
  checking: '检查中',
  quarantine: '隔离中',
};

const typeMap: Record<string, string> = {
  car: '轿车',
  truck: '货车',
  bus: '客车',
  low: '低',
  medium: '中',
  high: '高',
  pending: '待处理',
  processing: '处理中',
  resolved: '已解决',
  normal: '正常',
  suspicious: '可疑',
  abnormal: '异常',
  open: '开放',
  closed: '关闭',
};

const getText = (value: unknown): string => {
  if (value === null || value === undefined) return '-';
  if (typeof value === 'boolean') return value ? '是' : '否';
  const strValue = String(value);
  return statusMap[strValue] || typeMap[strValue] || strValue;
};

const createWorksheet = (
  data: Record<string, unknown>[],
  headers: { key: string; title: string; width: number }[]
): XLSX.WorkSheet => {
  const rows = data.map((item) => {
    const row: Record<string, string> = {};
    headers.forEach((header) => {
      row[header.title] = getText(item[header.key]);
    });
    return row;
  });

  const ws = XLSX.utils.json_to_sheet(rows, { header: headers.map((h) => h.title) });

  ws['!cols'] = headers.map((h) => ({ wch: h.width }));

  const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
  for (let C = range.s.c; C <= range.e.c; ++C) {
    for (let R = range.s.r; R <= range.e.r; ++R) {
      const cell = ws[XLSX.utils.encode_cell({ r: R, c: C })];
      if (cell) {
        cell.s = {
          alignment: { horizontal: 'center', vertical: 'center' },
          font: { name: '微软雅黑', sz: 11 },
          border: {
            top: { style: 'thin' },
            bottom: { style: 'thin' },
            left: { style: 'thin' },
            right: { style: 'thin' },
          },
        };
        if (R === 0) {
          cell.s.fill = { fgColor: { rgb: 'FFE6F7FF' } };
          cell.s.font.bold = true;
        }
      }
    }
  }

  return ws;
};

const createOverviewData = (overview: DailyStatistics): Record<string, string>[] => {
  return [
    { label: '统计日期', value: overview.date, unit: '' },
    { label: '车辆总数', value: String(overview.totalVehicles), unit: '辆' },
    { label: '旅客总数', value: String(overview.totalPassengers), unit: '人' },
    { label: '货物总数', value: String(overview.totalCargos), unit: '件' },
    { label: '异常事件数', value: String(overview.abnormalEvents), unit: '起' },
    { label: '车辆平均检查时间', value: String(overview.avgVehicleCheckTime), unit: '分钟' },
    { label: '旅客平均检查时间', value: String(overview.avgPassengerCheckTime), unit: '分钟' },
    { label: '货物平均检查时间', value: String(overview.avgCargoCheckTime), unit: '分钟' },
    ...overview.channelData.map((ch) => ({
      label: `${ch.name}通行量`,
      value: String(ch.count),
      unit: '辆/人',
    })),
  ];
};

export const exportDailyReport = async (data: ExportData): Promise<Blob> => {
  const wb = XLSX.utils.book_new();

  const overviewData = createOverviewData(data.overview);
  const wsOverview = createWorksheet(overviewData, overviewHeaders);
  XLSX.utils.book_append_sheet(wb, wsOverview, '总体概览');

  const wsVehicles = createWorksheet(data.vehicles as unknown as Record<string, unknown>[], vehicleHeaders);
  XLSX.utils.book_append_sheet(wb, wsVehicles, '车辆数据');

  const wsPassengers = createWorksheet(data.passengers as unknown as Record<string, unknown>[], passengerHeaders);
  XLSX.utils.book_append_sheet(wb, wsPassengers, '旅客数据');

  const wsAbnormal = createWorksheet(data.abnormalEvents as unknown as Record<string, unknown>[], abnormalEventHeaders);
  XLSX.utils.book_append_sheet(wb, wsAbnormal, '异常事件');

  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  return new Blob([excelBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
};

export const downloadBlob = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportAndDownloadDailyReport = async (data: ExportData): Promise<void> => {
  const blob = await exportDailyReport(data);
  const today = new Date().toISOString().split('T')[0];
  downloadBlob(blob, `通关日报_${today}.xlsx`);
};
