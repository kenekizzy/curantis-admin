// One payment gateway transaction (a booking's payment, or its refund history).
export interface AdminTransaction {
  id: string;
  bookingId: string;
  amountKobo: string;
  gateway: 'PAYSTACK' | 'FLUTTERWAVE';
  gatewayRef: string;
  status: 'PENDING' | 'SUCCESSFUL' | 'FAILED' | 'REFUNDED' | 'PARTIAL_REFUNDED';
  paidAt: string | null;
}

// One worker's pending/failed/completed escrow payout for a booking.
export interface PayoutQueueItem {
  bookingId: string;
  workerName: string;
  amountKobo: string;
  releaseAt: string;
  status: 'SCHEDULED' | 'FAILED' | 'RELEASED';
}

// Aggregate figures shown on the Transactions page — comes back on the same
// response as the transaction list (see ListTransactionsResponse), not a
// separate call, so the numbers and the list are always for the same fetch.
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
