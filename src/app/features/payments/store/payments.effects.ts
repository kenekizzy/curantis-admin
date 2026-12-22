import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { PaymentsActions } from './payments.actions';
import { PaymentsService } from '../services/payments.service';
import { ToastService } from '../../../core/services/toast.service';

// Every load/mutate effect here has its own catchError — a fix over an earlier
// draft that only caught errors on issueRefund$, which would have let an HTTP
// error on any other effect silently kill that effect's stream for the rest of
// the session (every other feature store in this app follows this same rule).
@Injectable()
export class PaymentsEffects {
  private actions$ = inject(Actions);
  private paymentsService = inject(PaymentsService);
  private toast = inject(ToastService);

  loadTransactions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PaymentsActions.loadTransactions),
      switchMap(() =>
        this.paymentsService.listTransactions().pipe(
          map((res) => PaymentsActions.loadTransactionsSuccess({ items: res.data, gmvSummary: res.summary })),
          catchError((err) => of(PaymentsActions.loadTransactionsFailure({ error: err.message ?? 'Failed to load transactions' }))),
        ),
      ),
    ),
  );

  loadPayouts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PaymentsActions.loadPayouts),
      switchMap(() =>
        this.paymentsService.listPayouts().pipe(
          map((res) => PaymentsActions.loadPayoutsSuccess({ items: res.data })),
          catchError((err) => of(PaymentsActions.loadPayoutsFailure({ error: err.message ?? 'Failed to load payouts' }))),
        ),
      ),
    ),
  );

  releasePayout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PaymentsActions.releasePayout),
      switchMap(({ bookingId }) =>
        this.paymentsService.releasePayout(bookingId).pipe(
          map(() => PaymentsActions.releasePayoutSuccess({ bookingId })),
          catchError((err) => of(PaymentsActions.releasePayoutFailure({ error: err.message ?? 'Failed to release payout' }))),
        ),
      ),
    ),
  );

  releasePayoutSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PaymentsActions.releasePayoutSuccess),
      tap(() => this.toast.success('Payout released')),
      map(() => PaymentsActions.loadPayouts()),
    ),
  );

  releasePayoutFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(PaymentsActions.releasePayoutFailure),
        tap(({ error }) => this.toast.error(error)),
      ),
    { dispatch: false },
  );

  holdPayout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PaymentsActions.holdPayout),
      switchMap(({ bookingId, reason }) =>
        this.paymentsService.holdPayout(bookingId, reason).pipe(
          map(() => PaymentsActions.holdPayoutSuccess({ bookingId })),
          catchError((err) => of(PaymentsActions.holdPayoutFailure({ error: err.message ?? 'Failed to hold payout' }))),
        ),
      ),
    ),
  );

  holdPayoutSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PaymentsActions.holdPayoutSuccess),
      tap(() => this.toast.success('Payout held')),
      map(() => PaymentsActions.loadPayouts()),
    ),
  );

  holdPayoutFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(PaymentsActions.holdPayoutFailure),
        tap(({ error }) => this.toast.error(error)),
      ),
    { dispatch: false },
  );

  issueRefund$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PaymentsActions.issueRefund),
      switchMap(({ paymentId, amountKobo, reason }) =>
        this.paymentsService.issueRefund(paymentId, amountKobo, reason).pipe(
          map(() => PaymentsActions.issueRefundSuccess({ paymentId })),
          // The backend's amount-vs-original-payment validation message lives at
          // err.error.error.message — surface that specific rejection reason, not a generic one.
          catchError((err) => of(PaymentsActions.issueRefundFailure({ error: err.error?.error?.message ?? 'Refund failed' }))),
        ),
      ),
    ),
  );

  issueRefundSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PaymentsActions.issueRefundSuccess),
      tap(() => this.toast.success('Refund issued')),
      map(() => PaymentsActions.loadTransactions()),
    ),
  );

  issueRefundFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(PaymentsActions.issueRefundFailure),
        tap(({ error }) => this.toast.error(error)),
      ),
    { dispatch: false },
  );
}
