import { createReducer, on } from '@ngrx/store';
import { PaymentsActions } from './payments.actions';
import { initialPaymentsState } from './payments.state';

export const paymentsReducer = createReducer(
  initialPaymentsState,
  on(PaymentsActions.loadTransactions, (state) => ({ ...state, status: 'loading' as const, error: null })),
  on(PaymentsActions.loadTransactionsSuccess, (state, { items, gmvSummary }) => ({
    ...state,
    transactions: items,
    gmvSummary,
    status: 'success' as const,
  })),
  on(PaymentsActions.loadTransactionsFailure, (state, { error }) => ({ ...state, status: 'error' as const, error })),
  on(PaymentsActions.loadPayouts, (state) => ({ ...state, status: 'loading' as const, error: null })),
  on(PaymentsActions.loadPayoutsSuccess, (state, { items }) => ({ ...state, payouts: items, status: 'success' as const })),
  on(PaymentsActions.loadPayoutsFailure, (state, { error }) => ({ ...state, status: 'error' as const, error })),
  on(PaymentsActions.releasePayout, (state) => ({ ...state, status: 'loading' as const, error: null })),
  // The payout queue is refreshed by the loadPayouts() dispatched from releasePayoutSuccess$/
  // holdPayoutSuccess$, so these reducers only need to clear the loading state.
  on(PaymentsActions.releasePayoutSuccess, (state) => ({ ...state, status: 'success' as const })),
  on(PaymentsActions.releasePayoutFailure, (state, { error }) => ({ ...state, status: 'error' as const, error })),
  on(PaymentsActions.holdPayout, (state) => ({ ...state, status: 'loading' as const, error: null })),
  on(PaymentsActions.holdPayoutSuccess, (state) => ({ ...state, status: 'success' as const })),
  on(PaymentsActions.holdPayoutFailure, (state, { error }) => ({ ...state, status: 'error' as const, error })),
  on(PaymentsActions.issueRefund, (state) => ({ ...state, status: 'loading' as const, error: null })),
  on(PaymentsActions.issueRefundSuccess, (state) => ({ ...state, status: 'success' as const })),
  on(PaymentsActions.issueRefundFailure, (state, { error }) => ({ ...state, status: 'error' as const, error })),
);
