import { Dispute } from '../store/disputes.state';

// The four resolution paths a SUPER_ADMIN/SUPPORT_AGENT can choose from.
export type ResolutionDecision = 'refund_client' | 'partial_refund' | 'release_to_worker' | 'escalate';

export interface ListDisputesResponse {
  data: Dispute[];
}

// Body for PATCH /admin/disputes/:bookingId/resolve. `refundAmountKobo` should
// only ever be sent when `decision === 'partial_refund'` — see
// DisputeResolveComponent.resolve(), which enforces this at the call site.
export interface ResolveDisputeRequest {
  decision: ResolutionDecision;
  outcome: string;
  refundAmountKobo?: string;
}
