import { create } from 'zustand';
import dayjs from 'dayjs';

interface AppState {
  selectedStoreId: string;
  selectedDate: string;
  setSelectedStore: (storeId: string) => void;
  setSelectedDate: (date: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  selectedStoreId: 'store_001',
  selectedDate: dayjs().format('YYYY-MM-DD'),
  setSelectedStore: (storeId) => set({ selectedStoreId: storeId }),
  setSelectedDate: (date) => set({ selectedDate: date }),
}));
