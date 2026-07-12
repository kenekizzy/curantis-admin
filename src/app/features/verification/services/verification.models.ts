import { VerificationSubmission } from '../store/verification.state';

export interface ListVerificationQueueResponse {
  data: VerificationSubmission[];
}

export interface ReviewVerificationRequest {
  decision: 'approve' | 'reject' | 'request_docs';
  note?: string;
}
