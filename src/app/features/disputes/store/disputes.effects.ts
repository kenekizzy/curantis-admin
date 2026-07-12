import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { DisputesActions } from './disputes.actions';
import { DisputesService } from '../services/disputes.service';
import { ToastService } from '../../../core/services/toast.service';

@Injectable()
export class DisputesEffects {
  private actions$ = inject(Actions);
  private disputesService = inject(DisputesService);
  private router = inject(Router);
  private toast = inject(ToastService);

  loadDisputes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DisputesActions.loadDisputes),
      switchMap(() =>
        this.disputesService.list().pipe(
          map((res) => DisputesActions.loadDisputesSuccess({ items: res.data })),
          catchError((err) => of(DisputesActions.loadDisputesFailure({ error: err.message ?? 'Failed to load disputes' }))),
        ),
      ),
    ),
  );

  resolve$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DisputesActions.resolve),
      switchMap(({ bookingId, decision, outcome, refundAmountKobo }) =>
        this.disputesService.resolve(bookingId, { decision, outcome, refundAmountKobo }).pipe(
          map(() => DisputesActions.resolveSuccess({ bookingId })),
          catchError((err) => of(DisputesActions.resolveFailure({ error: err.message ?? 'Failed to resolve dispute' }))),
        ),
      ),
    ),
  );

  resolveSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DisputesActions.resolveSuccess),
      tap(() => {
        this.toast.success('Dispute resolved');
        this.router.navigate(['/disputes']);
      }),
      map(() => DisputesActions.loadDisputes()),
    ),
  );

  resolveFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(DisputesActions.resolveFailure),
        tap(({ error }) => this.toast.error(error)),
      ),
    { dispatch: false },
  );
}
