import { createFeatureSelector, createSelector } from '@ngrx/store';
import { VerificationState } from './verification.state';

export const selectVerificationState = createFeatureSelector<VerificationState>('verification');
// The raw queue; VerificationQueueComponent further filters/sorts this to
// pending-only, oldest-first — that logic lives in the component, not here.
export const selectVerificationQueue = createSelector(selectVerificationState, (s) => s.queue);
export const selectVerificationSelected = createSelector(selectVerificationState, (s) => s.selected);
export const selectVerificationStatus = createSelector(selectVerificationState, (s) => s.status);
export const selectVerificationError = createSelector(selectVerificationState, (s) => s.error);
