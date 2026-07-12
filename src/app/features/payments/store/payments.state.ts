export interface AdminTransaction {
  id: string;
  bookingId: string;
  amountKobo: string;
  gateway: 'PAYSTACK' | 'FLUTTERWAVE';
  gatewayRef: string;
  status: 'PENDING' | 'SUCCESSFUL' | 'FAILED' | 'REFUNDED' | 'PARTIAL_REFUNDED';
  paidAt: string | null;
}

export interface PayoutQueueItem {
  bookingId: string;
  workerName: string;
  amountKobo: string;
  releaseAt: string;
  status: 'SCHEDULED' | 'FAILED' | 'RELEASED';
}

export interface GmvSummary {
  gmvKobo: string;
  commissionKobo: string;
}

export interface PaymentsState {
  transactions: AdminTransaction[];
  payouts: PayoutQueueItem[];
  gmvSummary: GmvSummary;
  status: 'idle' | 'loading' | 'success' | 'error';
  error: string | null;
}

export const initialPaymentsState: PaymentsState = {
  transactions: [],
  payouts: [],
  gmvSummary: { gmvKobo: '0', commissionKobo: '0' },
  status: 'idle',
  error: null,
};
