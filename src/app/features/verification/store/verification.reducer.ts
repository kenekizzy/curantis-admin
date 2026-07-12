import { createReducer, on } from '@ngrx/store';
import { VerificationActions } from './verification.actions';
import { initialVerificationState } from './verification.state';

export const verificationReducer = createReducer(
  initialVerificationState,
  on(VerificationActions.loadQueue, (state) => ({ ...state, status: 'loading' as const, error: null })),
  on(VerificationActions.loadQueueSuccess, (state, { items }) => ({
    ...state,
    queue: items,
    status: 'success' as const,
  })),
  on(VerificationActions.loadQueueFailure, (state, { error }) => ({ ...state, status: 'error' as const, error })),
  on(VerificationActions.selectSubmission, (state, { id }) => ({
    ...state,
    selected: state.queue.find((s) => s.id === id) ?? null,
  })),
  on(VerificationActions.review, (state) => ({ ...state, status: 'loading' as const, error: null })),
  // The queue is refetched by the loadQueue() dispatched from reviewSuccess$ rather than
  // patched locally — see Common Pitfalls in current-feature.md for why.
  on(VerificationActions.reviewSuccess, (state) => ({ ...state, status: 'success' as const })),
  on(VerificationActions.reviewFailure, (state, { error }) => ({ ...state, status: 'error' as const, error })),
);
