// One incident report filed by a client, worker, or student against another user.
export interface AdminReport {
  id: string;
  reporterId: string;
  reporterName: string;
  accusedId: string;
  accusedName: string;
  category: string;
  description: string;
  imageUrls: string[];
  status: 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'ESCALATED';
  isSafeguarding: boolean;
  createdAt: string;
}

// The queue is unfiltered on the frontend — status filtering happens visually
// in the queue component, not by narrowing what's fetched.
export interface ReportsState {
  items: AdminReport[];
  status: 'idle' | 'loading' | 'success' | 'error';
  error: string | null;
}

export const initialReportsState: ReportsState = {
  items: [],
  status: 'idle',
  error: null,
};
