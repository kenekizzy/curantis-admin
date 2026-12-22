import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, map, of, switchMap, tap, withLatestFrom } from 'rxjs';
import { ReviewsActions } from './reviews.actions';
import { ReviewsService } from '../services/reviews.service';
import { ToastService } from '../../../core/services/toast.service';
import { selectReviewsStatusFilter } from './reviews.selectors';

@Injectable()
export class ReviewsEffects {
  private actions$ = inject(Actions);
  private reviewsService = inject(ReviewsService);
  private store = inject(Store);
  private toast = inject(ToastService);

  // Combined fetch effect, same pattern as UsersEffects/BookingsEffects:
  // triggered by loadReviews OR setStatusFilter (the Flagged/All tab toggle),
  // always reading the CURRENT filter from the store rather than the action.
  loadReviews$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReviewsActions.loadReviews, ReviewsActions.setStatusFilter),
      withLatestFrom(this.store.select(selectReviewsStatusFilter)),
      switchMap(([, statusFilter]) =>
        this.reviewsService.list(statusFilter).pipe(
          map((res) => ReviewsActions.loadReviewsSuccess({ items: res.data })),
          catchError((err) => of(ReviewsActions.loadReviewsFailure({ error: err.message ?? 'Failed to load reviews' }))),
        ),
      ),
    ),
  );

  removeReview$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReviewsActions.removeReview),
      switchMap(({ id, reason }) =>
        this.reviewsService.remove(id, reason).pipe(
          map(() => ReviewsActions.removeReviewSuccess({ id })),
          catchError((err) => of(ReviewsActions.removeReviewFailure({ error: err.message ?? 'Failed to remove review' }))),
        ),
      ),
    ),
  );

  removeSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReviewsActions.removeReviewSuccess),
      tap(() => this.toast.success('Review removed')),
      map(() => ReviewsActions.loadReviews()),
    ),
  );

  removeFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ReviewsActions.removeReviewFailure),
        tap(({ error }) => this.toast.error(error)),
      ),
    { dispatch: false },
  );
}
