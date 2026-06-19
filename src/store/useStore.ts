import { create } from 'zustand';
import Taro from '@tarojs/taro';
import dayjs from 'dayjs';
import type {
  AnomalyRecord, AnomalyStatus, HandoverRecord, HandoverCheckItem,
  ReviewRecord, ReviewStatus, ReviewVerdict, AnomalySummary, HandoverSummary, RejectReasonItem
} from '@/types/dental';
import { initialAnomalies } from '@/data/anomaly';
import { initialHandoverHistory } from '@/data/handover';
import { getDailySummary } from '@/data/daily';
import { storeList } from '@/data/daily';
import { anomalyTypeLabels, anomalyStatusLabels } from '@/data/anomaly';

const makeKey = (storeId: string, date: string) => `${storeId}_${date}`;

const STORAGE_KEY = 'dental_daily_store';

interface PersistedState {
  anomalies: Record<string, AnomalyRecord[]>;
  handoverRecords: Record<string, HandoverRecord[]>;
  reviewRecords: Record<string, ReviewRecord[]>;
}

const loadPersistedState = (): PersistedState | null => {
  try {
    const raw = Taro.getStorageSync(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_e) { /* ignore */ }
  return null;
};

const savePersistedState = (state: PersistedState) => {
  try {
    Taro.setStorageSync(STORAGE_KEY, JSON.stringify(state));
  } catch (_e) { /* ignore */ }
};

const persisted = loadPersistedState();

const computeVerdictFromData = (
  storeId: string,
  date: string,
  anomalies: Record<string, AnomalyRecord[]>,
  handoverRecords: Record<string, HandoverRecord[]>
): ReviewVerdict => {
  const summary = getDailySummary(storeId, date);
  if (!summary) return 'blocked';
  const key = makeKey(storeId, date);
  const storeAnomalies = anomalies[key] || [];
  const unresolved = storeAnomalies.filter((r) => r.status !== 'resolved').length;
  const storeHandovers = handoverRecords[storeId] || [];
  const handoverDone = storeHandovers.some((r) => r.date === date);
  if (!handoverDone) return 'blocked';
  if (summary.totalDiscrepancy > 0 || unresolved > 0) return 'caution';
  return 'clear';
};

interface AppState {
  selectedStoreId: string;
  selectedDate: string;
  anomalies: Record<string, AnomalyRecord[]>;
  handoverRecords: Record<string, HandoverRecord[]>;
  reviewRecords: Record<string, ReviewRecord[]>;

  setSelectedStore: (storeId: string) => void;
  setSelectedDate: (date: string) => void;

  getAnomalies: (storeId: string, date: string) => AnomalyRecord[];
  getAnomalySummaries: (storeId: string, date: string) => AnomalySummary[];
  getHandoverSummary: (storeId: string, date: string) => HandoverSummary;
  sendMessage: (storeId: string, date: string, anomalyId: string, content: string) => void;
  updateAnomalyStatus: (storeId: string, date: string, anomalyId: string, status: AnomalyStatus) => void;
  getUnresolvedCount: (storeId: string, date: string) => number;

  getHandoverRecords: (storeId: string) => HandoverRecord[];
  getHandoverForDate: (storeId: string, date: string) => HandoverRecord | undefined;
  submitHandover: (storeId: string, storeName: string, date: string, checks: HandoverCheckItem[], remark: string, submittedBy: string) => void;

  getReviewForStore: (storeId: string, date: string) => ReviewRecord | undefined;
  getReviewHistory: (storeId: string, date: string) => ReviewRecord[];
  getAllReviewHistory: () => ReviewRecord[];
  submitReview: (storeId: string, storeName: string, date: string, status: ReviewStatus, rejectReason?: string, rejectReasons?: RejectReasonItem[]) => void;
  getVerdict: (storeId: string, date: string) => ReviewVerdict;
  getStoreSummaryList: (date: string) => Array<{
    storeId: string;
    storeName: string;
    totalReceivable: number;
    totalReceived: number;
    totalDiscrepancy: number;
    totalOwed: number;
    unresolvedAnomalyCount: number;
    handoverDone: boolean;
    reviewStatus: ReviewStatus;
    verdict: ReviewVerdict;
  }>;

  _persist: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  selectedStoreId: 'store_001',
  selectedDate: dayjs().format('YYYY-MM-DD'),
  anomalies: persisted?.anomalies || initialAnomalies,
  handoverRecords: persisted?.handoverRecords || initialHandoverHistory,
  reviewRecords: persisted?.reviewRecords || {},

  setSelectedStore: (storeId) => set({ selectedStoreId: storeId }),
  setSelectedDate: (date) => set({ selectedDate: date }),

  getAnomalies: (storeId, date) => {
    const key = makeKey(storeId, date);
    return get().anomalies[key] || [];
  },

  getAnomalySummaries: (storeId, date) => {
    const records = get().getAnomalies(storeId, date);
    return records.map((r) => {
      const latestMsg = r.messages.length > 0 ? r.messages[r.messages.length - 1] : undefined;
      return {
        id: r.id,
        patientName: r.patientName,
        treatmentItem: r.treatmentItem,
        anomalyType: r.anomalyType,
        status: r.status,
        discrepancy: r.discrepancy,
        latestMessage: latestMsg?.content,
        latestMessageTime: latestMsg?.time,
      };
    });
  },

  getHandoverSummary: (storeId, date) => {
    const handover = get().getHandoverForDate(storeId, date);
    if (!handover) {
      return {
        checks: [],
        remark: '',
        submittedBy: '',
        submittedAt: '',
        hasHandover: false,
      };
    }
    return {
      checks: handover.checks,
      remark: handover.remark,
      submittedBy: handover.submittedBy,
      submittedAt: handover.submittedAt,
      hasHandover: true,
    };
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
    get()._persist();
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
    get()._persist();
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
      const existingIdx = storeRecords.findIndex((r) => r.date === date);
      if (existingIdx >= 0) {
        storeRecords[existingIdx] = newRecord;
      } else {
        storeRecords.unshift(newRecord);
      }
      return { handoverRecords: { ...state.handoverRecords, [storeId]: storeRecords } };
    });

    const reviewKey = makeKey(storeId, date);
    set((state) => {
      const existingHistory = state.reviewRecords[reviewKey];
      if (existingHistory && existingHistory.length > 0) {
        const last = existingHistory[existingHistory.length - 1];
        if (last.status === 'rejected') {
          const verdict = computeVerdictFromData(storeId, date, state.anomalies, state.handoverRecords);
          const pendingReview: ReviewRecord = {
            id: `rev_${Date.now()}`,
            storeId,
            storeName,
            date,
            status: 'pending',
            verdict,
            reviewer: '',
            reviewedAt: '',
            rejectReason: '',
            rejectReasons: [],
          };
          return { reviewRecords: { ...state.reviewRecords, [reviewKey]: [...existingHistory, pendingReview] } };
        }
        return state;
      }
      if (!existingHistory || existingHistory.length === 0) {
        const verdict = computeVerdictFromData(storeId, date, state.anomalies, state.handoverRecords);
        const newReview: ReviewRecord = {
          id: `rev_${Date.now()}`,
          storeId,
          storeName,
          date,
          status: 'pending',
          verdict,
          reviewer: '',
          reviewedAt: '',
          rejectReason: '',
          rejectReasons: [],
        };
        return { reviewRecords: { ...state.reviewRecords, [reviewKey]: [newReview] } };
      }
      return state;
    });

    get()._persist();
  },

  getReviewForStore: (storeId, date) => {
    const key = makeKey(storeId, date);
    const history = get().reviewRecords[key];
    if (!history || history.length === 0) return undefined;
    return history[history.length - 1];
  },

  getReviewHistory: (storeId, date) => {
    const key = makeKey(storeId, date);
    return [...(get().reviewRecords[key] || [])].reverse();
  },

  getAllReviewHistory: () => {
    const all: ReviewRecord[] = [];
    Object.values(get().reviewRecords).forEach((list) => {
      all.push(...list);
    });
    return all.sort((a, b) => (b.reviewedAt || '').localeCompare(a.reviewedAt || ''));
  },

  submitReview: (storeId, storeName, date, status, rejectReason = '', rejectReasons = []) => {
    const reviewKey = makeKey(storeId, date);
    const { anomalies, handoverRecords } = get();
    const verdict = computeVerdictFromData(storeId, date, anomalies, handoverRecords);
    const record: ReviewRecord = {
      id: `rev_${Date.now()}`,
      storeId,
      storeName,
      date,
      status,
      verdict,
      reviewer: '陈院长',
      reviewedAt: dayjs().format('YYYY-MM-DD HH:mm'),
      rejectReason: status === 'rejected' ? rejectReason : '',
      rejectReasons: status === 'rejected' ? rejectReasons : [],
    };
    set((state) => {
      const existing = state.reviewRecords[reviewKey] || [];
      return { reviewRecords: { ...state.reviewRecords, [reviewKey]: [...existing, record] } };
    });
    get()._persist();
  },

  getVerdict: (storeId, date) => {
    const { anomalies, handoverRecords } = get();
    return computeVerdictFromData(storeId, date, anomalies, handoverRecords);
  },

  getStoreSummaryList: (date) => {
    const { anomalies, handoverRecords, reviewRecords } = get();
    return storeList.map((store) => {
      const summary = getDailySummary(store.storeId, date);
      const key = makeKey(store.storeId, date);
      const storeAnomalies = anomalies[key] || [];
      const unresolvedCount = storeAnomalies.filter((r) => r.status !== 'resolved').length;
      const storeHandovers = handoverRecords[store.storeId] || [];
      const handoverDone = storeHandovers.some((r) => r.date === date);
      const reviewHistory = reviewRecords[key];
      const lastReview = reviewHistory && reviewHistory.length > 0 ? reviewHistory[reviewHistory.length - 1] : undefined;
      const verdict = computeVerdictFromData(store.storeId, date, anomalies, handoverRecords);
      return {
        storeId: store.storeId,
        storeName: store.storeName,
        totalReceivable: summary?.totalReceivable || 0,
        totalReceived: summary?.totalReceived || 0,
        totalDiscrepancy: summary?.totalDiscrepancy || 0,
        totalOwed: summary?.totalOwed || 0,
        unresolvedAnomalyCount: unresolvedCount,
        handoverDone,
        reviewStatus: lastReview?.status || 'pending',
        verdict,
      };
    });
  },

  _persist: () => {
    const state = get();
    savePersistedState({
      anomalies: state.anomalies,
      handoverRecords: state.handoverRecords,
      reviewRecords: state.reviewRecords,
    });
  },
}));
