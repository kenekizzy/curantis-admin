import { createReducer, on } from '@ngrx/store';
import { ReviewsActions } from './reviews.actions';
import { initialReviewsState } from './reviews.state';

export const reviewsReducer = createReducer(
  // setStatusFilter is a plain state patch below — the actual refetch it
  // triggers happens in loadReviews$, not here.
  initialReviewsState,
  on(ReviewsActions.loadReviews, (state) => ({ ...state, status: 'loading' as const, error: null })),
  on(ReviewsActions.loadReviewsSuccess, (state, { items }) => ({ ...state, items, status: 'success' as const })),
  on(ReviewsActions.loadReviewsFailure, (state, { error }) => ({ ...state, status: 'error' as const, error })),
  on(ReviewsActions.setStatusFilter, (state, { statusFilter }) => ({ ...state, statusFilter })),
  on(ReviewsActions.removeReview, (state) => ({ ...state, status: 'loading' as const, error: null })),
  // The queue is refreshed by the loadReviews() dispatched from removeReviewSuccess$,
  // so this reducer only needs to clear the loading state, not patch items locally.
  on(ReviewsActions.removeReviewSuccess, (state) => ({ ...state, status: 'success' as const })),
  on(ReviewsActions.removeReviewFailure, (state, { error }) => ({ ...state, status: 'error' as const, error })),
);
