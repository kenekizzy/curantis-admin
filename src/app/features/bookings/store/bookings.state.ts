export interface BookingLogEntry {
  eventType: string;
  actorId: string | null;
  createdAt: string;
  metadata: unknown;
}

export type BookingStatus = 'PENDING' | 'ACCEPTED' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'DISPUTED';

export interface AdminBooking {
  id: string;
  clientName: string;
  workerName: string;
  categoryName: string;
  status: BookingStatus;
  scheduledStart: string;
  totalAmountKobo: string;
}

export interface BookingsFilters {
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface BookingsPagination {
  page: number;
  total: number;
  limit: number;
}

export interface BookingsState {
  items: AdminBooking[];
  selected: AdminBooking | null;
  logs: BookingLogEntry[];
  filters: BookingsFilters;
  pagination: BookingsPagination;
  status: 'idle' | 'loading' | 'success' | 'error';
  error: string | null;
}

export const initialBookingsState: BookingsState = {
  items: [],
  selected: null,
  logs: [],
  filters: {},
  pagination: { page: 1, total: 0, limit: 20 },
  status: 'idle',
  error: null,
};
