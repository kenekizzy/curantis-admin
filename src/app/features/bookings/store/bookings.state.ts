// Shared shape definitions and the initial value for the Bookings NgRx feature store.
// Consumed by the reducer (state shape), selectors (read paths), and effects (query params).

// One audit-trail entry shown in the booking detail view's "Audit trail" panel.
export interface BookingLogEntry {
  eventType: string;
  actorId: string | null;
  createdAt: string;
  metadata: unknown;
}

// Mirrors the backend's booking lifecycle enum; used to gate UI (e.g. terminal-state checks).
export type BookingStatus = 'PENDING' | 'ACCEPTED' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'DISPUTED';

// A single row as returned by the admin bookings list/detail endpoints.
export interface AdminBooking {
  id: string;
  clientName: string;
  workerName: string;
  categoryName: string;
  status: BookingStatus;
  scheduledStart: string;
  totalAmountKobo: string;
}

// Query filters applied to the bookings list; extended via `setFilters`.
export interface BookingsFilters {
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}

// Pagination cursor sent to the API. Wired into the fetch effect already, even though
// the list component doesn't yet render page-navigation controls — keeps the store's
// query shape ready for that UI without another store refactor later.
export interface BookingsPagination {
  page: number;
  total: number;
  limit: number;
}

// Root state for the `bookings` feature slice.
export interface BookingsState {
  items: AdminBooking[];
  selected: AdminBooking | null;
  logs: BookingLogEntry[];
  filters: BookingsFilters;
  pagination: BookingsPagination;
  status: 'idle' | 'loading' | 'success' | 'error';
  error: string | null;
}

// Default state before any bookings have been loaded.
export const initialBookingsState: BookingsState = {
  items: [],
  selected: null,
  logs: [],
  filters: {},
  pagination: { page: 1, total: 0, limit: 20 },
  status: 'idle',
  error: null,
};
