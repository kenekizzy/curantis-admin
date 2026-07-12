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
