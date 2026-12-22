import { AdminTransaction, GmvSummary, PayoutQueueItem } from '../store/payments.state';

// Request/response DTOs for the Payments admin API surface (GET/PATCH/POST bodies).
// Domain shapes (AdminTransaction, PayoutQueueItem, GmvSummary) live in payments.state.ts
// and are reused here rather than redefined.

// GET /admin/payments — transaction list plus the GMV/commission summary for the period.
export interface ListTransactionsResponse {
  data: AdminTransaction[];
  summary: GmvSummary;
}

// GET /admin/payouts — the payout queue.
export interface ListPayoutsResponse {
  data: PayoutQueueItem[];
}

// PATCH /admin/payouts/:bookingId/hold body — reason is required for audit trail.
export interface HoldPayoutRequest {
  reason: string;
}

// POST /admin/payments/:id/refund body — amountKobo is already converted (see refund-form.component.ts).
export interface IssueRefundRequest {
  amountKobo: string;
  reason: string;
}
