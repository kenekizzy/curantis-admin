import { VerificationSubmission } from '../store/verification.state';

// Request/response DTOs for `/admin/verifications`.
export interface ListVerificationQueueResponse {
  data: VerificationSubmission[];
}

// Body for PATCH /admin/verifications/:id — `note` is optional here at the API
// level, but the detail component enforces it client-side when rejecting.
export interface ReviewVerificationRequest {
  decision: 'approve' | 'reject' | 'request_docs';
  note?: string;
}
