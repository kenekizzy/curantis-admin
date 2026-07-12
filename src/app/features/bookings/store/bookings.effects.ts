import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, map, of, switchMap, tap, withLatestFrom } from 'rxjs';
import { BookingsActions } from './bookings.actions';
import { BookingsService } from '../services/bookings.service';
import { ToastService } from '../../../core/services/toast.service';
import { selectBookingsFilters, selectBookingsPagination } from './bookings.selectors';

@Injectable()
export class BookingsEffects {
  private actions$ = inject(Actions);
  private bookingsService = inject(BookingsService);
  private store = inject(Store);
  private toast = inject(ToastService);

  loadBookings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookingsActions.loadBookings, BookingsActions.setFilters),
      withLatestFrom(this.store.select(selectBookingsFilters), this.store.select(selectBookingsPagination)),
      switchMap(([, filters, pagination]) =>
        this.bookingsService.list({ ...filters, page: pagination.page, limit: pagination.limit }).pipe(
          map((res) => BookingsActions.loadBookingsSuccess({ items: res.data, total: res.meta.total })),
          catchError((err) => of(BookingsActions.loadBookingsFailure({ error: err.message ?? 'Failed to load bookings' }))),
        ),
      ),
    ),
  );

  loadDetail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookingsActions.loadBookingDetail),
      switchMap(({ id }) =>
        this.bookingsService.getDetail(id).pipe(
          map((res) => BookingsActions.loadBookingDetailSuccess({ booking: res.data, logs: res.data.logs })),
          catchError((err) => of(BookingsActions.loadBookingDetailFailure({ error: err.message ?? 'Failed to load booking' }))),
        ),
      ),
    ),
  );

  forceCancel$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookingsActions.forceCancel),
      switchMap(({ id, reason }) =>
        this.bookingsService.forceCancel(id, reason).pipe(
          map(() => BookingsActions.forceCancelSuccess({ id })),
          catchError((err) => of(BookingsActions.forceCancelFailure({ error: err.message ?? 'Failed to cancel booking' }))),
        ),
      ),
    ),
  );

  forceCancelSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookingsActions.forceCancelSuccess),
      tap(() => this.toast.success('Booking cancelled — refund policy applied automatically')),
      map(() => BookingsActions.loadBookings()),
    ),
  );

  forceCancelFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(BookingsActions.forceCancelFailure),
        tap(({ error }) => this.toast.error(error)),
      ),
    { dispatch: false },
  );
}
