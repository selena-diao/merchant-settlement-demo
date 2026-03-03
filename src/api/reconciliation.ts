import {
  mockTasks,
  mockDetailsTask002,
  mockDetailsTask004,
  createDefaultDetails,
} from '../mock/reconciliation';
import type { ReconciliationTask, ReconciliationDetail } from '../mock/reconciliation';
import type { ReconciliationStatus } from '../constants/reconciliation';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export type { ReconciliationTask, ReconciliationDetail };

export const getTaskList = async (): Promise<ReconciliationTask[]> => {
  await delay(600);
  return [...mockTasks].sort((a, b) =>
    new Date(b.periodStart).getTime() - new Date(a.periodStart).getTime()
  );
};

export const getTaskDetail = async (taskId: string): Promise<ReconciliationTask> => {
  await delay(400);
  const task = mockTasks.find(t => t.id === taskId);
  if (!task) throw new Error('账单不存在');
  return task;
};

export const getDetailList = async (taskId: string): Promise<ReconciliationDetail[]> => {
  await delay(500);
  if (taskId === 'task-002') return mockDetailsTask002;
  if (taskId === 'task-004') return mockDetailsTask004;
  const task = mockTasks.find(t => t.id === taskId);
  if (!task) return [];
  return createDefaultDetails(taskId, task.periodStart);
};

export const confirmTask = async (_taskId: string): Promise<{ success: boolean }> => {
  await delay(800);
  return { success: true };
};

export const submitDispute = async (
  _detailId: string,
  _reason: string
): Promise<{ success: boolean }> => {
  await delay(600);
  return { success: true };
};

export { type ReconciliationStatus };
