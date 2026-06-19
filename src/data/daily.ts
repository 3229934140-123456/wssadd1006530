import type { StoreInfo, DailySummary } from '@/types/dental';

export const storeList: StoreInfo[] = [
  { storeId: 'store_001', storeName: '微笑口腔·朝阳店' },
  { storeId: 'store_002', storeName: '微笑口腔·海淀店' },
  { storeId: 'store_003', storeName: '微笑口腔·西城店' },
];

export const dailySummaryData: Record<string, DailySummary> = {
  'store_001': {
    storeId: 'store_001',
    storeName: '微笑口腔·朝阳店',
    date: '2026-06-20',
    categories: [
      { name: '种植', receivable: 45000, received: 42000, owed: 3000, refund: 0, prepaidConsumed: 8000, discrepancy: 0 },
      { name: '正畸', receivable: 28000, received: 23500, owed: 5000, refund: 0, prepaidConsumed: 3500, discrepancy: 500 },
      { name: '修复', receivable: 18000, received: 17500, owed: 0, refund: 500, prepaidConsumed: 2000, discrepancy: 0 },
      { name: '儿牙', receivable: 8500, received: 8200, owed: 300, refund: 0, prepaidConsumed: 1200, discrepancy: 0 },
      { name: '洁牙', receivable: 3600, received: 3200, owed: 400, refund: 0, prepaidConsumed: 600, discrepancy: 0 },
    ],
    totalReceivable: 103100,
    totalReceived: 94400,
    totalOwed: 8700,
    totalRefund: 500,
    totalPrepaidConsumed: 15300,
    totalDiscrepancy: 500,
  },
  'store_002': {
    storeId: 'store_002',
    storeName: '微笑口腔·海淀店',
    date: '2026-06-20',
    categories: [
      { name: '种植', receivable: 38000, received: 38000, owed: 0, refund: 0, prepaidConsumed: 6500, discrepancy: 0 },
      { name: '正畸', receivable: 22000, received: 20500, owed: 1500, refund: 0, prepaidConsumed: 2800, discrepancy: 0 },
      { name: '修复', receivable: 15000, received: 14200, owed: 800, refund: 0, prepaidConsumed: 1800, discrepancy: 800 },
      { name: '儿牙', receivable: 6200, received: 6200, owed: 0, refund: 0, prepaidConsumed: 900, discrepancy: 0 },
      { name: '洁牙', receivable: 2800, received: 2800, owed: 0, refund: 0, prepaidConsumed: 400, discrepancy: 0 },
    ],
    totalReceivable: 84000,
    totalReceived: 81700,
    totalOwed: 2300,
    totalRefund: 0,
    totalPrepaidConsumed: 12400,
    totalDiscrepancy: 800,
  },
  'store_003': {
    storeId: 'store_003',
    storeName: '微笑口腔·西城店',
    date: '2026-06-20',
    categories: [
      { name: '种植', receivable: 52000, received: 49000, owed: 3000, refund: 0, prepaidConsumed: 9000, discrepancy: 2000 },
      { name: '正畸', receivable: 30000, received: 30000, owed: 0, refund: 0, prepaidConsumed: 4200, discrepancy: 0 },
      { name: '修复', receivable: 20000, received: 19500, owed: 500, refund: 0, prepaidConsumed: 2500, discrepancy: 0 },
      { name: '儿牙', receivable: 9000, received: 8800, owed: 200, refund: 0, prepaidConsumed: 1500, discrepancy: 0 },
      { name: '洁牙', receivable: 4000, received: 3800, owed: 200, refund: 0, prepaidConsumed: 700, discrepancy: 0 },
    ],
    totalReceivable: 115000,
    totalReceived: 111100,
    totalOwed: 3900,
    totalRefund: 0,
    totalPrepaidConsumed: 17900,
    totalDiscrepancy: 2000,
  },
};
