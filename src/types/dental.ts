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
}

export type AnomalyType = 'missing_cash' | 'insurance_mismatch' | 'discount_unexplained' | 'payment_gap';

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
  description: string;
  messages: AnomalyMessage[];
  resolved: boolean;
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
