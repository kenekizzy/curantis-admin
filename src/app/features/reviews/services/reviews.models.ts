import { AdminReview } from '../store/reviews.state';

export interface ListReviewsResponse {
  data: AdminReview[];
}

export interface RemoveReviewRequest {
  reason: string;
}
