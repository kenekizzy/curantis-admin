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

export const initialReviewsState: ReviewsState = {
  items: [],
  statusFilter: 'FLAGGED',
  status: 'idle',
  error: null,
};
