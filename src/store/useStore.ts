import { create } from 'zustand';
import dayjs from 'dayjs';
import type { AnomalyRecord, AnomalyStatus, HandoverRecord, HandoverCheckItem } from '@/types/dental';
import { initialAnomalies } from '@/data/anomaly';
import { initialHandoverHistory } from '@/data/handover';

const makeKey = (storeId: string, date: string) => `${storeId}_${date}`;

interface AppState {
  selectedStoreId: string;
  selectedDate: string;
  anomalies: Record<string, AnomalyRecord[]>;
  handoverRecords: Record<string, HandoverRecord[]>;

  setSelectedStore: (storeId: string) => void;
  setSelectedDate: (date: string) => void;

  getAnomalies: (storeId: string, date: string) => AnomalyRecord[];
  sendMessage: (storeId: string, date: string, anomalyId: string, content: string) => void;
  updateAnomalyStatus: (storeId: string, date: string, anomalyId: string, status: AnomalyStatus) => void;
  getUnresolvedCount: (storeId: string, date: string) => number;

  getHandoverRecords: (storeId: string) => HandoverRecord[];
  getHandoverForDate: (storeId: string, date: string) => HandoverRecord | undefined;
  submitHandover: (storeId: string, storeName: string, date: string, checks: HandoverCheckItem[], remark: string, submittedBy: string) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  selectedStoreId: 'store_001',
  selectedDate: dayjs().format('YYYY-MM-DD'),
  anomalies: initialAnomalies,
  handoverRecords: initialHandoverHistory,

  setSelectedStore: (storeId) => set({ selectedStoreId: storeId }),
  setSelectedDate: (date) => set({ selectedDate: date }),

  getAnomalies: (storeId, date) => {
    const key = makeKey(storeId, date);
    return get().anomalies[key] || [];
  },

  sendMessage: (storeId, date, anomalyId, content) => {
    const key = makeKey(storeId, date);
    set((state) => {
      const storeRecords = [...(state.anomalies[key] || [])];
      const idx = storeRecords.findIndex((r) => r.id === anomalyId);
      if (idx === -1) return state;
      const record = { ...storeRecords[idx] };
      record.messages = [
        ...record.messages,
        {
          id: `msg_${Date.now()}`,
          content,
          sender: '李院长',
          senderRole: 'manager' as const,
          time: dayjs().format('YYYY-MM-DD HH:mm'),
        },
      ];
      storeRecords[idx] = record;
      return { anomalies: { ...state.anomalies, [key]: storeRecords } };
    });
    console.info('[Store] Message sent:', { storeId, date, anomalyId });
  },

  updateAnomalyStatus: (storeId, date, anomalyId, status) => {
    const key = makeKey(storeId, date);
    set((state) => {
      const storeRecords = [...(state.anomalies[key] || [])];
      const idx = storeRecords.findIndex((r) => r.id === anomalyId);
      if (idx === -1) return state;
      const record = { ...storeRecords[idx], status };
      storeRecords[idx] = record;
      return { anomalies: { ...state.anomalies, [key]: storeRecords } };
    });
    console.info('[Store] Anomaly status updated:', { storeId, date, anomalyId, status });
  },

  getUnresolvedCount: (storeId, date) => {
    const key = makeKey(storeId, date);
    const records = get().anomalies[key] || [];
    return records.filter((r) => r.status !== 'resolved').length;
  },

  getHandoverRecords: (storeId) => {
    return get().handoverRecords[storeId] || [];
  },

  getHandoverForDate: (storeId, date) => {
    const records = get().handoverRecords[storeId] || [];
    return records.find((r) => r.date === date);
  },

  submitHandover: (storeId, storeName, date, checks, remark, submittedBy) => {
    const newRecord: HandoverRecord = {
      id: `ho_${Date.now()}`,
      storeId,
      storeName,
      date,
      checks,
      remark,
      submittedAt: dayjs().format('YYYY-MM-DD HH:mm'),
      submittedBy,
    };
    set((state) => {
      const storeRecords = [...(state.handoverRecords[storeId] || [])];
      storeRecords.unshift(newRecord);
      return { handoverRecords: { ...state.handoverRecords, [storeId]: storeRecords } };
    });
    console.info('[Store] Handover submitted:', { storeId, date });
  },
}));
