import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { AdminTransaction, GmvSummary, PayoutQueueItem } from './payments.state';

export const PaymentsActions = createActionGroup({
  source: 'Payments',
  events: {
    'Load Transactions': emptyProps(),
    'Load Transactions Success': props<{ items: AdminTransaction[]; gmvSummary: GmvSummary }>(),
    'Load Transactions Failure': props<{ error: string }>(),
    'Load Payouts': emptyProps(),
    'Load Payouts Success': props<{ items: PayoutQueueItem[] }>(),
    'Load Payouts Failure': props<{ error: string }>(),
    'Release Payout': props<{ bookingId: string }>(),
    'Release Payout Success': props<{ bookingId: string }>(),
    'Release Payout Failure': props<{ error: string }>(),
    'Hold Payout': props<{ bookingId: string; reason: string }>(),
    'Hold Payout Success': props<{ bookingId: string }>(),
    'Hold Payout Failure': props<{ error: string }>(),
    'Issue Refund': props<{ paymentId: string; amountKobo: string; reason: string }>(),
    'Issue Refund Success': props<{ paymentId: string }>(),
    'Issue Refund Failure': props<{ error: string }>(),
  },
});
