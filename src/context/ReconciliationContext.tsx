import React, { createContext, useContext, useState, useCallback } from 'react';
import { mockTasks } from '../mock/reconciliation';
import type { ReconciliationTask } from '../mock/reconciliation';
import type { ReconciliationStatus } from '../constants/reconciliation';

interface ReconciliationContextValue {
  tasks: ReconciliationTask[];
  setTasks: (tasks: ReconciliationTask[]) => void;
  updateTaskStatus: (taskId: string, status: ReconciliationStatus) => void;
  incrementDisputeCount: (taskId: string) => void;
  resetTask: (taskId: string) => void;
}

const ReconciliationContext = createContext<ReconciliationContextValue | null>(null);

export const ReconciliationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<ReconciliationTask[]>([]);

  const updateTaskStatus = useCallback((taskId: string, status: ReconciliationStatus) => {
    setTasks(prev =>
      prev.map(t =>
        t.id === taskId
          ? {
              ...t,
              status,
              paymentStatus: status === 'confirmed' ? 'processing' : t.paymentStatus,
              confirmedAt: status === 'confirmed' ? new Date().toISOString() : t.confirmedAt,
            }
          : t
      )
    );
  }, []);

  const incrementDisputeCount = useCallback((taskId: string) => {
    setTasks(prev =>
      prev.map(t =>
        t.id === taskId
          ? { ...t, disputedDiffCount: Math.min(t.disputedDiffCount + 1, t.diffCount) }
          : t
      )
    );
  }, []);

  const resetTask = useCallback((taskId: string) => {
    const original = mockTasks.find(t => t.id === taskId);
    if (!original) return;
    setTasks(prev => prev.map(t => (t.id === taskId ? { ...original } : t)));
  }, []);

  return (
    <ReconciliationContext.Provider value={{ tasks, setTasks, updateTaskStatus, incrementDisputeCount, resetTask }}>
      {children}
    </ReconciliationContext.Provider>
  );
};

export const useReconciliation = (): ReconciliationContextValue => {
  const ctx = useContext(ReconciliationContext);
  if (!ctx) throw new Error('useReconciliation must be used within ReconciliationProvider');
  return ctx;
};
