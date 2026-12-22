import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { ResolutionDecision } from '../services/disputes.models';
import { Dispute } from './disputes.state';

// Loading the open-dispute queue and resolving one dispute by its bookingId.
export const DisputesActions = createActionGroup({
  source: 'Disputes',
  events: {
    'Load Disputes': emptyProps(),
    'Load Disputes Success': props<{ items: Dispute[] }>(),
    'Load Disputes Failure': props<{ error: string }>(),
    'Resolve': props<{ bookingId: string; decision: ResolutionDecision; outcome: string; refundAmountKobo?: string }>(),
    'Resolve Success': props<{ bookingId: string }>(),
    'Resolve Failure': props<{ error: string }>(),
  },
});
