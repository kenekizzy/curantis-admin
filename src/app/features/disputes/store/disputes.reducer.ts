import { createReducer, on } from '@ngrx/store';
import { DisputesActions } from './disputes.actions';
import { initialDisputesState } from './disputes.state';

// Tracks async status/error around loading the queue and resolving a dispute.
export const disputesReducer = createReducer(
  initialDisputesState,
  on(DisputesActions.loadDisputes, (state) => ({ ...state, status: 'loading' as const, error: null })),
  on(DisputesActions.loadDisputesSuccess, (state, { items }) => ({ ...state, queue: items, status: 'success' as const })),
  on(DisputesActions.loadDisputesFailure, (state, { error }) => ({ ...state, status: 'error' as const, error })),
  on(DisputesActions.resolve, (state) => ({ ...state, status: 'loading' as const, error: null })),
  // The queue is refreshed by the loadDisputes() dispatched from resolveSuccess$,
  // so this reducer only needs to clear the loading state, not patch the queue locally.
  on(DisputesActions.resolveSuccess, (state) => ({ ...state, status: 'success' as const })),
  on(DisputesActions.resolveFailure, (state, { error }) => ({ ...state, status: 'error' as const, error })),
);
