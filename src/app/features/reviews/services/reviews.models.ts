import { AdminReview } from '../store/reviews.state';

// Request/response DTOs for `/admin/reviews`.
export interface ListReviewsResponse {
  data: AdminReview[];
}

// Body for DELETE /admin/reviews/:id — a reason is required so the removal has
// an audit trail (the review is archived server-side, not hard-deleted).
export interface RemoveReviewRequest {
  reason: string;
}
