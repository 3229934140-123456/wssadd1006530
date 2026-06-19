export interface StoreInfo {
  storeId: string;
  storeName: string;
}

export interface CategorySummary {
  name: string;
  receivable: number;
  received: number;
  owed: number;
  refund: number;
  prepaidConsumed: number;
  discrepancy: number;
}

export interface DailySummary {
  storeId: string;
  storeName: string;
  date: string;
  categories: CategorySummary[];
  totalReceivable: number;
  totalReceived: number;
  totalOwed: number;
  totalRefund: number;
  totalPrepaidConsumed: number;
  totalDiscrepancy: number;
  owedPatients: OwedPatient[];
}

export interface OwedPatient {
  patientName: string;
  treatmentItem: string;
  owedAmount: number;
}

export type AnomalyType = 'missing_cash' | 'insurance_mismatch' | 'discount_unexplained' | 'payment_gap';
export type AnomalyStatus = 'pending' | 'followed_up' | 'resolved';

export interface AnomalyRecord {
  id: string;
  patientName: string;
  treatmentOrder: string;
  treatmentItem: string;
  categoryName: string;
  paymentMethod: string;
  expectedAmount: number;
  actualAmount: number;
  discrepancy: number;
  anomalyType: AnomalyType;
  status: AnomalyStatus;
  description: string;
  messages: AnomalyMessage[];
}

export interface AnomalyMessage {
  id: string;
  content: string;
  sender: string;
  senderRole: 'manager' | 'front_desk';
  time: string;
}

export interface HandoverCheckItem {
  key: string;
  label: string;
  checked: boolean;
}

export interface HandoverRecord {
  id: string;
  storeId: string;
  storeName: string;
  date: string;
  checks: HandoverCheckItem[];
  remark: string;
  submittedAt: string;
  submittedBy: string;
}

export type ReviewVerdict = 'clear' | 'caution' | 'blocked';
export type ReviewStatus = 'pending' | 'approved' | 'rejected';
export type RejectReasonKey = 'owed_list' | 'anomaly_explain' | 'handover_remark' | 'cash_pos_voucher';

export interface RejectReasonItem {
  key: RejectReasonKey;
  label: string;
  checked: boolean;
}

export const REJECT_REASON_OPTIONS: RejectReasonItem[] = [
  { key: 'owed_list', label: '欠费名单未交接', checked: false },
  { key: 'anomaly_explain', label: '异常说明不充分', checked: false },
  { key: 'handover_remark', label: '交班备注缺失', checked: false },
  { key: 'cash_pos_voucher', label: '现金/POS凭证未提供', checked: false },
];

export interface ReviewRecord {
  id: string;
  storeId: string;
  storeName: string;
  date: string;
  status: ReviewStatus;
  verdict: ReviewVerdict;
  reviewer: string;
  reviewedAt: string;
  rejectReason: string;
  rejectReasons: RejectReasonItem[];
}

export interface StoreSummary {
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
}

export interface AnomalySummary {
  id: string;
  patientName: string;
  treatmentItem: string;
  anomalyType: AnomalyType;
  status: AnomalyStatus;
  discrepancy: number;
  latestMessage?: string;
  latestMessageTime?: string;
}

export interface HandoverSummary {
  checks: HandoverCheckItem[];
  remark: string;
  submittedBy: string;
  submittedAt: string;
  hasHandover: boolean;
}
