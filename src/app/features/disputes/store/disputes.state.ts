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
