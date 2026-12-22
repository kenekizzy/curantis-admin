// One client review of a completed booking. A `REMOVED` review stays in this
// list (it isn't hard-deleted) so its removal is auditable.
export interface AdminReview {
  id: string;
  bookingId: string;
  clientName: string;
  workerName: string;
  rating: number;
  body: string | null;
  status: 'PUBLISHED' | 'FLAGGED' | 'REMOVED';
  createdAt: string;
}

export interface ReviewsState {
  items: AdminReview[];
  statusFilter: string;
  status: 'idle' | 'loading' | 'success' | 'error';
  error: string | null;
}

// Defaults to the 'FLAGGED' tab, not "all reviews" — with potentially
// thousands of published reviews, showing everything by default would bury
// what actually needs moderation.
export const initialReviewsState: ReviewsState = {
  items: [],
  statusFilter: 'FLAGGED',
  status: 'idle',
  error: null,
};
