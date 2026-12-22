import { createFeatureSelector, createSelector } from '@ngrx/store';
import { BookingsState } from './bookings.state';

// Only registered while a route under /bookings is active.
export const selectBookingsState = createFeatureSelector<BookingsState>('bookings');
export const selectBookingsList = createSelector(selectBookingsState, (s) => s.items);
export const selectSelectedBooking = createSelector(selectBookingsState, (s) => s.selected);
export const selectBookingLogs = createSelector(selectBookingsState, (s) => s.logs);
export const selectBookingsFilters = createSelector(selectBookingsState, (s) => s.filters);
export const selectBookingsPagination = createSelector(selectBookingsState, (s) => s.pagination);
export const selectBookingsStatus = createSelector(selectBookingsState, (s) => s.status);
export const selectBookingsError = createSelector(selectBookingsState, (s) => s.error);
