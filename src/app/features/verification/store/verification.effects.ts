import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { VerificationActions } from './verification.actions';
import { VerificationService } from '../services/verification.service';
import { ToastService } from '../../../core/services/toast.service';

@Injectable()
export class VerificationEffects {
  private actions$ = inject(Actions);
  private verificationService = inject(VerificationService);
  private toast = inject(ToastService);

  loadQueue$ = createEffect(() =>
    this.actions$.pipe(
      ofType(VerificationActions.loadQueue),
      switchMap(() =>
        this.verificationService.getQueue().pipe(
          map((res) => VerificationActions.loadQueueSuccess({ items: res.data })),
          catchError((err) => of(VerificationActions.loadQueueFailure({ error: err.message ?? 'Failed to load queue' }))),
        ),
      ),
    ),
  );

  review$ = createEffect(() =>
    this.actions$.pipe(
      ofType(VerificationActions.review),
      switchMap(({ id, decision, note }) =>
        this.verificationService.review(id, decision, note).pipe(
          map(() => VerificationActions.reviewSuccess({ id })),
          catchError((err) => of(VerificationActions.reviewFailure({ error: err.message ?? 'Failed to record decision' }))),
        ),
      ),
    ),
  );

  reviewSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(VerificationActions.reviewSuccess),
      tap(() => this.toast.success('Decision recorded')),
      map(() => VerificationActions.loadQueue()),
    ),
  );

  reviewFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(VerificationActions.reviewFailure),
        tap(({ error }) => this.toast.error(error)),
      ),
    { dispatch: false },
  );
}
