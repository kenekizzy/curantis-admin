// An open dispute. Resolution actions key off `bookingId`, not `id` — there's
// no separate dispute-detail endpoint, disputes are resolved through the
// booking they're attached to (see disputes.service.ts).
export interface Dispute {
  id: string;
  bookingId: string;
  clientName: string;
  workerName: string;
  amountKobo: string;
  raisedAt: string;
  // Optional — rendered in the resolution screen's "Statements" panel when present.
  clientStatement?: string | null;
  workerStatement?: string | null;
}

// `hoursOpen`/`overdue` are intentionally NOT part of this state — see
// DisputeQueueComponent, which computes them fresh from `raisedAt` every time.
export interface DisputesState {
  queue: Dispute[];
  status: 'idle' | 'loading' | 'success' | 'error';
  error: string | null;
}

export const initialDisputesState: DisputesState = {
  queue: [],
  status: 'idle',
  error: null,
};
