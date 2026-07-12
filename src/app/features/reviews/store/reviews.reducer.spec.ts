import { ReviewsActions } from './reviews.actions';
import { reviewsReducer } from './reviews.reducer';
import { AdminReview, initialReviewsState } from './reviews.state';

const review: AdminReview = {
  id: '1',
  bookingId: 'BK-433',
  clientName: 'Chidi A.',
  workerName: 'Fatima A.',
  rating: 4,
  body: 'Great service',
  status: 'FLAGGED',
  createdAt: '2026-06-02T08:00:00.000Z',
};

describe('reviewsReducer', () => {
  it('sets status to loading on loadReviews', () => {
    const state = reviewsReducer(initialReviewsState, ReviewsActions.loadReviews());
    expect(state.status).toBe('loading');
  });

  it('stores items on loadReviewsSuccess', () => {
    const state = reviewsReducer(initialReviewsState, ReviewsActions.loadReviewsSuccess({ items: [review] }));
    expect(state.status).toBe('success');
    expect(state.items).toEqual([review]);
  });

  it('sets error status and message on loadReviewsFailure', () => {
    const state = reviewsReducer(initialReviewsState, ReviewsActions.loadReviewsFailure({ error: 'boom' }));
    expect(state.status).toBe('error');
    expect(state.error).toBe('boom');
  });

  it('updates the status filter on setStatusFilter', () => {
    const state = reviewsReducer(initialReviewsState, ReviewsActions.setStatusFilter({ statusFilter: '' }));
    expect(state.statusFilter).toBe('');
  });

  it('sets error status and message on removeReviewFailure', () => {
    const state = reviewsReducer(initialReviewsState, ReviewsActions.removeReviewFailure({ error: 'nope' }));
    expect(state.status).toBe('error');
    expect(state.error).toBe('nope');
  });
});
