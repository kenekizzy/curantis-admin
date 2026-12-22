import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DisputesState } from './disputes.state';

// Only registered while a route under /disputes is active.
export const selectDisputesState = createFeatureSelector<DisputesState>('disputes');
export const selectDisputesList = createSelector(selectDisputesState, (s) => s.queue);
export const selectDisputesStatus = createSelector(selectDisputesState, (s) => s.status);
export const selectDisputesError = createSelector(selectDisputesState, (s) => s.error);
