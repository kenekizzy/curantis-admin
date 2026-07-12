import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { AdminBooking, BookingLogEntry, BookingsFilters } from './bookings.state';

export const BookingsActions = createActionGroup({
  source: 'Bookings',
  events: {
    'Load Bookings': emptyProps(),
    'Load Bookings Success': props<{ items: AdminBooking[]; total: number }>(),
    'Load Bookings Failure': props<{ error: string }>(),
    'Load Booking Detail': props<{ id: string }>(),
    'Load Booking Detail Success': props<{ booking: AdminBooking; logs: BookingLogEntry[] }>(),
    'Load Booking Detail Failure': props<{ error: string }>(),
    'Set Filters': props<{ filters: Partial<BookingsFilters> }>(),
    'Force Cancel': props<{ id: string; reason: string }>(),
    'Force Cancel Success': props<{ id: string }>(),
    'Force Cancel Failure': props<{ error: string }>(),
  },
});
