import type { StoreInfo, DailySummary } from '@/types/dental';

export const storeList: StoreInfo[] = [
  { storeId: 'store_001', storeName: '微笑口腔·朝阳店' },
  { storeId: 'store_002', storeName: '微笑口腔·海淀店' },
  { storeId: 'store_003', storeName: '微笑口腔·西城店' },
];

const makeKey = (storeId: string, date: string) => `${storeId}_${date}`;

const allDailyData: Array<Omit<DailySummary, 'date'> & { date: string }> = [
  {
    storeId: 'store_001', storeName: '微笑口腔·朝阳店', date: '2026-06-20',
    categories: [
      { name: '种植', receivable: 45000, received: 42000, owed: 3000, refund: 0, prepaidConsumed: 8000, discrepancy: 0 },
      { name: '正畸', receivable: 28000, received: 23500, owed: 5000, refund: 0, prepaidConsumed: 3500, discrepancy: 500 },
      { name: '修复', receivable: 18000, received: 17500, owed: 0, refund: 500, prepaidConsumed: 2000, discrepancy: 0 },
      { name: '儿牙', receivable: 8500, received: 8200, owed: 300, refund: 0, prepaidConsumed: 1200, discrepancy: 0 },
      { name: '洁牙', receivable: 3600, received: 3200, owed: 400, refund: 0, prepaidConsumed: 600, discrepancy: 0 },
    ],
    totalReceivable: 103100, totalReceived: 94400, totalOwed: 8700, totalRefund: 500, totalPrepaidConsumed: 15300, totalDiscrepancy: 500,
    owedPatients: [
      { patientName: '张伟', treatmentItem: '隐适美正畸方案', owedAmount: 5000 },
      { patientName: '赵雪', treatmentItem: '正畸保持器', owedAmount: 500 },
      { patientName: '刘晓梅', treatmentItem: '儿童窝沟封闭', owedAmount: 300 },
      { patientName: '周明', treatmentItem: '洁牙套餐', owedAmount: 400 },
      { patientName: '孙鹏', treatmentItem: '种植二期修复', owedAmount: 3000 },
    ],
  },
  {
    storeId: 'store_001', storeName: '微笑口腔·朝阳店', date: '2026-06-19',
    categories: [
      { name: '种植', receivable: 32000, received: 32000, owed: 0, refund: 0, prepaidConsumed: 6000, discrepancy: 0 },
      { name: '正畸', receivable: 18000, received: 18000, owed: 0, refund: 0, prepaidConsumed: 2800, discrepancy: 0 },
      { name: '修复', receivable: 12000, received: 11500, owed: 500, refund: 0, prepaidConsumed: 1500, discrepancy: 0 },
      { name: '儿牙', receivable: 5500, received: 5500, owed: 0, refund: 0, prepaidConsumed: 800, discrepancy: 0 },
      { name: '洁牙', receivable: 2800, received: 2800, owed: 0, refund: 0, prepaidConsumed: 400, discrepancy: 0 },
    ],
    totalReceivable: 70300, totalReceived: 69800, totalOwed: 500, totalRefund: 0, totalPrepaidConsumed: 11500, totalDiscrepancy: 0,
    owedPatients: [
      { patientName: '马超', treatmentItem: '全瓷冠修复', owedAmount: 500 },
    ],
  },
  {
    storeId: 'store_001', storeName: '微笑口腔·朝阳店', date: '2026-06-18',
    categories: [
      { name: '种植', receivable: 28000, received: 26000, owed: 2000, refund: 0, prepaidConsumed: 5000, discrepancy: 0 },
      { name: '正畸', receivable: 15000, received: 15000, owed: 0, refund: 0, prepaidConsumed: 2000, discrepancy: 0 },
      { name: '修复', receivable: 9000, received: 8500, owed: 500, refund: 0, prepaidConsumed: 1200, discrepancy: 0 },
      { name: '儿牙', receivable: 4000, received: 4000, owed: 0, refund: 0, prepaidConsumed: 600, discrepancy: 0 },
      { name: '洁牙', receivable: 2000, received: 2000, owed: 0, refund: 0, prepaidConsumed: 300, discrepancy: 0 },
    ],
    totalReceivable: 58000, totalReceived: 55500, totalOwed: 2500, totalRefund: 0, totalPrepaidConsumed: 9100, totalDiscrepancy: 0,
    owedPatients: [
      { patientName: '钱丽', treatmentItem: '种植一期手术', owedAmount: 2000 },
      { patientName: '郑华', treatmentItem: '嵌体修复', owedAmount: 500 },
    ],
  },
  {
    storeId: 'store_002', storeName: '微笑口腔·海淀店', date: '2026-06-20',
    categories: [
      { name: '种植', receivable: 38000, received: 38000, owed: 0, refund: 0, prepaidConsumed: 6500, discrepancy: 0 },
      { name: '正畸', receivable: 22000, received: 20500, owed: 1500, refund: 0, prepaidConsumed: 2800, discrepancy: 0 },
      { name: '修复', receivable: 15000, received: 14200, owed: 800, refund: 0, prepaidConsumed: 1800, discrepancy: 800 },
      { name: '儿牙', receivable: 6200, received: 6200, owed: 0, refund: 0, prepaidConsumed: 900, discrepancy: 0 },
      { name: '洁牙', receivable: 2800, received: 2800, owed: 0, refund: 0, prepaidConsumed: 400, discrepancy: 0 },
    ],
    totalReceivable: 84000, totalReceived: 81700, totalOwed: 2300, totalRefund: 0, totalPrepaidConsumed: 12400, totalDiscrepancy: 800,
    owedPatients: [
      { patientName: '孙磊', treatmentItem: '烤瓷桥修复', owedAmount: 800 },
      { patientName: '冯刚', treatmentItem: '正畸托槽', owedAmount: 1500 },
    ],
  },
  {
    storeId: 'store_002', storeName: '微笑口腔·海淀店', date: '2026-06-19',
    categories: [
      { name: '种植', receivable: 35000, received: 35000, owed: 0, refund: 0, prepaidConsumed: 5500, discrepancy: 0 },
      { name: '正畸', receivable: 20000, received: 20000, owed: 0, refund: 0, prepaidConsumed: 2500, discrepancy: 0 },
      { name: '修复', receivable: 11000, received: 11000, owed: 0, refund: 0, prepaidConsumed: 1400, discrepancy: 0 },
      { name: '儿牙', receivable: 5000, received: 5000, owed: 0, refund: 0, prepaidConsumed: 700, discrepancy: 0 },
      { name: '洁牙', receivable: 2400, received: 2400, owed: 0, refund: 0, prepaidConsumed: 350, discrepancy: 0 },
    ],
    totalReceivable: 73400, totalReceived: 73400, totalOwed: 0, totalRefund: 0, totalPrepaidConsumed: 10450, totalDiscrepancy: 0,
    owedPatients: [],
  },
  {
    storeId: 'store_003', storeName: '微笑口腔·西城店', date: '2026-06-20',
    categories: [
      { name: '种植', receivable: 52000, received: 49000, owed: 3000, refund: 0, prepaidConsumed: 9000, discrepancy: 2000 },
      { name: '正畸', receivable: 30000, received: 30000, owed: 0, refund: 0, prepaidConsumed: 4200, discrepancy: 0 },
      { name: '修复', receivable: 20000, received: 19500, owed: 500, refund: 0, prepaidConsumed: 2500, discrepancy: 0 },
      { name: '儿牙', receivable: 9000, received: 8800, owed: 200, refund: 0, prepaidConsumed: 1500, discrepancy: 0 },
      { name: '洁牙', receivable: 4000, received: 3800, owed: 200, refund: 0, prepaidConsumed: 700, discrepancy: 0 },
    ],
    totalReceivable: 115000, totalReceived: 111100, totalOwed: 3900, totalRefund: 0, totalPrepaidConsumed: 17900, totalDiscrepancy: 2000,
    owedPatients: [
      { patientName: '吴刚', treatmentItem: '韩国奥齿泰种植体', owedAmount: 3000 },
      { patientName: '何敏', treatmentItem: '全瓷冠修复', owedAmount: 500 },
      { patientName: '吕芳', treatmentItem: '儿童涂氟', owedAmount: 200 },
      { patientName: '范勇', treatmentItem: '洁牙+喷砂', owedAmount: 200 },
    ],
  },
  {
    storeId: 'store_003', storeName: '微笑口腔·西城店', date: '2026-06-19',
    categories: [
      { name: '种植', receivable: 46000, received: 46000, owed: 0, refund: 0, prepaidConsumed: 8000, discrepancy: 0 },
      { name: '正畸', receivable: 25000, received: 24500, owed: 500, refund: 0, prepaidConsumed: 3500, discrepancy: 0 },
      { name: '修复', receivable: 16000, received: 16000, owed: 0, refund: 0, prepaidConsumed: 2000, discrepancy: 0 },
      { name: '儿牙', receivable: 7500, received: 7500, owed: 0, refund: 0, prepaidConsumed: 1100, discrepancy: 0 },
      { name: '洁牙', receivable: 3200, received: 3200, owed: 0, refund: 0, prepaidConsumed: 500, discrepancy: 0 },
    ],
    totalReceivable: 97700, totalReceived: 97200, totalOwed: 500, totalRefund: 0, totalPrepaidConsumed: 15100, totalDiscrepancy: 0,
    owedPatients: [
      { patientName: '杨帆', treatmentItem: '正畸保持器', owedAmount: 500 },
    ],
  },
];

export const dailySummaryData: Record<string, DailySummary> = {};
allDailyData.forEach((item) => {
  const key = makeKey(item.storeId, item.date);
  dailySummaryData[key] = item as DailySummary;
});

export const getDailySummary = (storeId: string, date: string): DailySummary | null => {
  const key = makeKey(storeId, date);
  return dailySummaryData[key] || null;
};
