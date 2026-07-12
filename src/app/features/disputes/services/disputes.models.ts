import { Dispute } from '../store/disputes.state';

export type ResolutionDecision = 'refund_client' | 'partial_refund' | 'release_to_worker' | 'escalate';

export interface ListDisputesResponse {
  data: Dispute[];
}

export interface ResolveDisputeRequest {
  decision: ResolutionDecision;
  outcome: string;
  refundAmountKobo?: string;
}
