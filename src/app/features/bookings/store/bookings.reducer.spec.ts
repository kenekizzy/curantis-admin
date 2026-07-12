import { BookingsActions } from './bookings.actions';
import { bookingsReducer } from './bookings.reducer';
import { AdminBooking, initialBookingsState } from './bookings.state';

const booking: AdminBooking = {
  id: '1',
  clientName: 'Tunde K.',
  workerName: 'Emeka O.',
  categoryName: 'Nursing care',
  status: 'CONFIRMED',
  scheduledStart: '2026-07-12T14:00:00.000Z',
  totalAmountKobo: '6000000',
};

describe('bookingsReducer', () => {
  it('sets status to loading on loadBookings', () => {
    const state = bookingsReducer(initialBookingsState, BookingsActions.loadBookings());
    expect(state.status).toBe('loading');
  });

  it('stores items and total on loadBookingsSuccess', () => {
    const state = bookingsReducer(initialBookingsState, BookingsActions.loadBookingsSuccess({ items: [booking], total: 1 }));
    expect(state.status).toBe('success');
    expect(state.items).toEqual([booking]);
    expect(state.pagination.total).toBe(1);
  });

  it('sets error status and message on loadBookingsFailure', () => {
    const state = bookingsReducer(initialBookingsState, BookingsActions.loadBookingsFailure({ error: 'boom' }));
    expect(state.status).toBe('error');
    expect(state.error).toBe('boom');
  });

  it('stores the selected booking and logs on loadBookingDetailSuccess', () => {
    const logs = [{ eventType: 'ACCEPTED', actorId: 'w1', createdAt: '2026-07-11T09:47:00.000Z', metadata: null }];
    const state = bookingsReducer(initialBookingsState, BookingsActions.loadBookingDetailSuccess({ booking, logs }));
    expect(state.selected).toEqual(booking);
    expect(state.logs).toEqual(logs);
    expect(state.status).toBe('success');
  });

  it('sets error status and message on loadBookingDetailFailure', () => {
    const state = bookingsReducer(initialBookingsState, BookingsActions.loadBookingDetailFailure({ error: 'nope' }));
    expect(state.status).toBe('error');
    expect(state.error).toBe('nope');
  });

  it('merges filters and resets pagination to page 1 on setFilters', () => {
    const paged = { ...initialBookingsState, pagination: { ...initialBookingsState.pagination, page: 3 } };
    const state = bookingsReducer(paged, BookingsActions.setFilters({ filters: { status: 'DISPUTED' } }));
    expect(state.filters.status).toBe('DISPUTED');
    expect(state.pagination.page).toBe(1);
  });

  it('sets error status and message on forceCancelFailure', () => {
    const state = bookingsReducer(initialBookingsState, BookingsActions.forceCancelFailure({ error: 'nope' }));
    expect(state.status).toBe('error');
    expect(state.error).toBe('nope');
  });
});
