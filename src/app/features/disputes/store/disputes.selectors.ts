import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DisputesState } from './disputes.state';

export const selectDisputesState = createFeatureSelector<DisputesState>('disputes');
export const selectDisputesList = createSelector(selectDisputesState, (s) => s.queue);
export const selectDisputesStatus = createSelector(selectDisputesState, (s) => s.status);
export const selectDisputesError = createSelector(selectDisputesState, (s) => s.error);
