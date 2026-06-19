import type { AnomalyRecord } from '@/types/dental';

const makeKey = (storeId: string, date: string) => `${storeId}_${date}`;

const rawAnomalies: AnomalyRecord[] = [
  {
    id: 'anm_001', patientName: '张伟', treatmentOrder: 'TZ-20260620-001', treatmentItem: '隐适美正畸方案',
    categoryName: '正畸', paymentMethod: '微信+现金', expectedAmount: 24000, actualAmount: 23500, discrepancy: 500,
    anomalyType: 'payment_gap', status: 'pending',
    description: '微信到账23500元，处置单金额24000元，差额500元未收到现金部分',
    messages: [],
  },
  {
    id: 'anm_002', patientName: '王丽华', treatmentOrder: 'ZL-20260620-003', treatmentItem: '瑞士ITI种植体',
    categoryName: '种植', paymentMethod: '医保+自费', expectedAmount: 18000, actualAmount: 18000, discrepancy: 0,
    anomalyType: 'insurance_mismatch', status: 'followed_up',
    description: '医保刷卡金额与处置单记录不一致，医保扣款8200元，处置单记录8000元，差额200元需补录医保凭证',
    messages: [
      { id: 'msg_001', content: '请补上传医保刷卡凭证，核对200元差额', sender: '李院长', senderRole: 'manager', time: '2026-06-20 17:30' },
    ],
  },
  {
    id: 'anm_003', patientName: '陈建国', treatmentOrder: 'XF-20260620-007', treatmentItem: '全瓷冠修复',
    categoryName: '修复', paymentMethod: '银行卡', expectedAmount: 6500, actualAmount: 6500, discrepancy: 0,
    anomalyType: 'missing_cash', status: 'pending',
    description: '患者支付6500元，但POS机到账仅6300元，200元现金去向不明',
    messages: [],
  },
  {
    id: 'anm_004', patientName: '赵雪', treatmentOrder: 'ZJ-20260620-012', treatmentItem: '正畸保持器',
    categoryName: '正畸', paymentMethod: '信用卡分期', expectedAmount: 3500, actualAmount: 3000, discrepancy: 500,
    anomalyType: 'discount_unexplained', status: 'followed_up',
    description: '处置单金额3500元，实际收取3000元，500元减免未附医生说明',
    messages: [
      { id: 'msg_002', content: '请补充500元减免的医生说明', sender: '李院长', senderRole: 'manager', time: '2026-06-20 18:05' },
      { id: 'msg_003', content: '已联系刘医生，说明明天补签', sender: '前台小王', senderRole: 'front_desk', time: '2026-06-20 18:15' },
    ],
  },
  {
    id: 'anm_005', patientName: '刘晓梅', treatmentOrder: 'EY-20260620-015', treatmentItem: '儿童窝沟封闭',
    categoryName: '儿牙', paymentMethod: '现金', expectedAmount: 800, actualAmount: 800, discrepancy: 0,
    anomalyType: 'missing_cash', status: 'pending',
    description: '现金收取800元，但现金 drawer 金额对不上，请确认是否入账',
    messages: [],
  },
  {
    id: 'anm_006', patientName: '孙磊', treatmentOrder: 'XF-20260620-002', treatmentItem: '烤瓷桥修复',
    categoryName: '修复', paymentMethod: '微信', expectedAmount: 8500, actualAmount: 7700, discrepancy: 800,
    anomalyType: 'payment_gap', status: 'pending',
    description: '处置单金额8500元，微信到账7700元，差额800元未说明',
    messages: [],
  },
  {
    id: 'anm_007', patientName: '周静', treatmentOrder: 'XF-20260620-005', treatmentItem: '活动义齿',
    categoryName: '修复', paymentMethod: '支付宝', expectedAmount: 3200, actualAmount: 3200, discrepancy: 0,
    anomalyType: 'insurance_mismatch', status: 'pending',
    description: '患者声称已走医保，但处置单未标注医保金额，需核实',
    messages: [],
  },
  {
    id: 'anm_008', patientName: '吴刚', treatmentOrder: 'ZL-20260620-001', treatmentItem: '韩国奥齿泰种植体',
    categoryName: '种植', paymentMethod: '微信+现金', expectedAmount: 28000, actualAmount: 26000, discrepancy: 2000,
    anomalyType: 'payment_gap', status: 'pending',
    description: '微信到账26000元，处置单金额28000元，2000元现金部分未收到',
    messages: [],
  },
  {
    id: 'anm_009', patientName: '黄芳', treatmentOrder: 'ZL-20260620-004', treatmentItem: 'all-on-4种植方案',
    categoryName: '种植', paymentMethod: '银行卡分期', expectedAmount: 52000, actualAmount: 52000, discrepancy: 0,
    anomalyType: 'discount_unexplained', status: 'pending',
    description: '原价58000元，减免6000元，未附医生减免说明',
    messages: [],
  },
];

const anomalyKeyMap: Array<{ id: string; storeId: string; date: string }> = [
  { id: 'anm_001', storeId: 'store_001', date: '2026-06-20' },
  { id: 'anm_002', storeId: 'store_001', date: '2026-06-20' },
  { id: 'anm_003', storeId: 'store_001', date: '2026-06-20' },
  { id: 'anm_004', storeId: 'store_001', date: '2026-06-20' },
  { id: 'anm_005', storeId: 'store_001', date: '2026-06-20' },
  { id: 'anm_006', storeId: 'store_002', date: '2026-06-20' },
  { id: 'anm_007', storeId: 'store_002', date: '2026-06-20' },
  { id: 'anm_008', storeId: 'store_003', date: '2026-06-20' },
  { id: 'anm_009', storeId: 'store_003', date: '2026-06-20' },
];

export const initialAnomalies: Record<string, AnomalyRecord[]> = {};
anomalyKeyMap.forEach(({ id, storeId, date }) => {
  const key = makeKey(storeId, date);
  if (!initialAnomalies[key]) initialAnomalies[key] = [];
  const record = rawAnomalies.find((r) => r.id === id);
  if (record) initialAnomalies[key].push(record);
});

export const anomalyTypeLabels: Record<string, string> = {
  missing_cash: '现金去向不明',
  insurance_mismatch: '医保不匹配',
  discount_unexplained: '减免未说明',
  payment_gap: '支付缺口',
};

export const anomalyStatusLabels: Record<string, string> = {
  pending: '待处理',
  followed_up: '已跟进',
  resolved: '已解决',
};
