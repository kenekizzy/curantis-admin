import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { AdminReview } from './reviews.state';

// setStatusFilter lives here (not just a component-local signal) specifically
// so removeReview's follow-up refetch can read back whichever filter is
// currently active — see reviews.effects.ts.
export const ReviewsActions = createActionGroup({
  source: 'AdminReviews',
  events: {
    'Load Reviews': emptyProps(),
    'Load Reviews Success': props<{ items: AdminReview[] }>(),
    'Load Reviews Failure': props<{ error: string }>(),
    'Set Status Filter': props<{ statusFilter: string }>(),
    'Remove Review': props<{ id: string; reason: string }>(),
    'Remove Review Success': props<{ id: string }>(),
    'Remove Review Failure': props<{ error: string }>(),
  },
});
