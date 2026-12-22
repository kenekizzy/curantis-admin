import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { VerificationSubmission } from './verification.state';

// Loading the pending queue and recording an admin's decision on one submission —
// `review` covers approve/reject/request_docs, all handled by one PATCH endpoint.
export const VerificationActions = createActionGroup({
  source: 'Verification',
  events: {
    'Load Queue': emptyProps(),
    'Load Queue Success': props<{ items: VerificationSubmission[] }>(),
    'Load Queue Failure': props<{ error: string }>(),
    'Select Submission': props<{ id: string }>(),
    Review: props<{ id: string; decision: 'approve' | 'reject' | 'request_docs'; note?: string }>(),
    'Review Success': props<{ id: string }>(),
    'Review Failure': props<{ error: string }>(),
  },
});
