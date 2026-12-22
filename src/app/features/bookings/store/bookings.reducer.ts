import { createReducer, on } from '@ngrx/store';
import { BookingsActions } from './bookings.actions';
import { initialBookingsState } from './bookings.state';

// Reducer for the Bookings feature slice: tracks async status/error around
// list/detail loads, applies filter changes (resetting to page 1), and clears
// loading state after a force-cancel — the list itself is refreshed via a follow-up effect, not patched here.
export const bookingsReducer = createReducer(
  initialBookingsState,
  on(BookingsActions.loadBookings, (state) => ({ ...state, status: 'loading' as const, error: null })),
  on(BookingsActions.loadBookingsSuccess, (state, { items, total }) => ({
    ...state,
    items,
    status: 'success' as const,
    pagination: { ...state.pagination, total },
  })),
  on(BookingsActions.loadBookingsFailure, (state, { error }) => ({ ...state, status: 'error' as const, error })),
  on(BookingsActions.loadBookingDetail, (state) => ({ ...state, status: 'loading' as const, error: null })),
  on(BookingsActions.loadBookingDetailSuccess, (state, { booking, logs }) => ({
    ...state,
    selected: booking,
    logs,
    status: 'success' as const,
  })),
  on(BookingsActions.loadBookingDetailFailure, (state, { error }) => ({ ...state, status: 'error' as const, error })),
  on(BookingsActions.setFilters, (state, { filters }) => ({
    ...state,
    filters: { ...state.filters, ...filters },
    pagination: { ...state.pagination, page: 1 },
  })),
  on(BookingsActions.forceCancel, (state) => ({ ...state, status: 'loading' as const, error: null })),
  // The item list is refreshed by the loadBookings() dispatched from forceCancelSuccess$,
  // so this reducer only needs to clear the loading state, not patch items locally.
  on(BookingsActions.forceCancelSuccess, (state) => ({ ...state, status: 'success' as const })),
  on(BookingsActions.forceCancelFailure, (state, { error }) => ({ ...state, status: 'error' as const, error })),
);
