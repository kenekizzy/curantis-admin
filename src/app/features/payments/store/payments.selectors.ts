import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PaymentsState } from './payments.state';

// Only registered while a route under /payments is active.
export const selectPaymentsState = createFeatureSelector<PaymentsState>('payments');
export const selectTransactionsList = createSelector(selectPaymentsState, (s) => s.transactions);
export const selectPayoutsList = createSelector(selectPaymentsState, (s) => s.payouts);
export const selectGmvSummary = createSelector(selectPaymentsState, (s) => s.gmvSummary);
export const selectPaymentsStatus = createSelector(selectPaymentsState, (s) => s.status);
export const selectPaymentsError = createSelector(selectPaymentsState, (s) => s.error);
