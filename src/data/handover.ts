import type { HandoverRecord } from '@/types/dental';

export const initialHandoverHistory: Record<string, HandoverRecord[]> = {
  'store_001': [
    {
      id: 'ho_001',
      storeId: 'store_001',
      storeName: '微笑口腔·朝阳店',
      date: '2026-06-19',
      checks: [
        { key: 'cash_in_bag', label: '现金已入袋', checked: true },
        { key: 'pos_photoed', label: 'POS小票已拍照', checked: true },
        { key: 'debt_handed', label: '欠费名单已交接', checked: true },
      ],
      remark: '今日无异常',
      submittedAt: '2026-06-19 18:30',
      submittedBy: '李院长',
    },
    {
      id: 'ho_002',
      storeId: 'store_001',
      storeName: '微笑口腔·朝阳店',
      date: '2026-06-18',
      checks: [
        { key: 'cash_in_bag', label: '现金已入袋', checked: true },
        { key: 'pos_photoed', label: 'POS小票已拍照', checked: true },
        { key: 'debt_handed', label: '欠费名单已交接', checked: false },
      ],
      remark: '欠费名单需明天补交，患者张伟承诺明日到店缴费',
      submittedAt: '2026-06-18 19:00',
      submittedBy: '李院长',
    },
  ],
  'store_002': [
    {
      id: 'ho_003',
      storeId: 'store_002',
      storeName: '微笑口腔·海淀店',
      date: '2026-06-19',
      checks: [
        { key: 'cash_in_bag', label: '现金已入袋', checked: true },
        { key: 'pos_photoed', label: 'POS小票已拍照', checked: true },
        { key: 'debt_handed', label: '欠费名单已交接', checked: true },
      ],
      remark: '',
      submittedAt: '2026-06-19 18:00',
      submittedBy: '王店长',
    },
  ],
  'store_003': [
    {
      id: 'ho_004',
      storeId: 'store_003',
      storeName: '微笑口腔·西城店',
      date: '2026-06-19',
      checks: [
        { key: 'cash_in_bag', label: '现金已入袋', checked: true },
        { key: 'pos_photoed', label: 'POS小票已拍照', checked: false },
        { key: 'debt_handed', label: '欠费名单已交接', checked: true },
      ],
      remark: 'POS机故障，小票明日补拍',
      submittedAt: '2026-06-19 18:45',
      submittedBy: '赵店长',
    },
  ],
};
