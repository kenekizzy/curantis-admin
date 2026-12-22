import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ReviewsState } from './reviews.state';

// Only registered while a route under /reviews is active.
export const selectReviewsState = createFeatureSelector<ReviewsState>('reviews');
export const selectReviewsList = createSelector(selectReviewsState, (s) => s.items);
export const selectReviewsStatusFilter = createSelector(selectReviewsState, (s) => s.statusFilter);
export const selectReviewsStatus = createSelector(selectReviewsState, (s) => s.status);
export const selectReviewsError = createSelector(selectReviewsState, (s) => s.error);
