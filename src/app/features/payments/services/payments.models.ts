import { AdminTransaction, GmvSummary, PayoutQueueItem } from '../store/payments.state';

export interface ListTransactionsResponse {
  data: AdminTransaction[];
  summary: GmvSummary;
}

export interface ListPayoutsResponse {
  data: PayoutQueueItem[];
}

export interface HoldPayoutRequest {
  reason: string;
}

export interface IssueRefundRequest {
  amountKobo: string;
  reason: string;
}
