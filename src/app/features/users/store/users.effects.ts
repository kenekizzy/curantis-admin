import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, map, mergeMap, of, switchMap, tap, withLatestFrom } from 'rxjs';
import { UsersActions } from './users.actions';
import { UsersService } from '../services/users.service';
import { ToastService } from '../../../core/services/toast.service';
import { selectUsersFilters } from './users.selectors';

@Injectable()
export class UsersEffects {
  private actions$ = inject(Actions);
  private usersService = inject(UsersService);
  private store = inject(Store);
  private toast = inject(ToastService);

  loadUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.loadUsers, UsersActions.setFilters),
      withLatestFrom(this.store.select(selectUsersFilters)),
      switchMap(([, filters]) =>
        this.usersService.list(filters).pipe(
          map((items) => UsersActions.loadUsersSuccess({ items })),
          catchError((err) =>
            of(UsersActions.loadUsersFailure({ error: err?.error?.message ?? err?.message ?? 'Failed to load users' })),
          ),
        ),
      ),
    ),
  );

  loadUserDetail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.loadUserDetail),
      switchMap(({ id }) =>
        this.usersService.getById(id).pipe(
          map((user) => UsersActions.loadUserDetailSuccess({ user })),
          catchError((err) =>
            of(
              UsersActions.loadUserDetailFailure({
                error: err?.error?.message ?? err?.message ?? 'Failed to load user details',
                notFound: err?.status === 404,
              }),
            ),
          ),
        ),
      ),
    ),
  );

  updateStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.updateStatus),
      switchMap(({ id, status, reason }) =>
        this.usersService.updateStatus(id, status, reason).pipe(
          map(() => UsersActions.updateStatusSuccess({ id, status })),
          catchError((err) =>
            of(
              UsersActions.updateStatusFailure({
                error: err?.error?.message ?? err?.message ?? 'Failed to update status',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  updateStatusSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.updateStatusSuccess),
      tap(() => this.toast.success('User status updated')),
      mergeMap(({ id }) => [UsersActions.loadUsers(), UsersActions.loadUserDetail({ id })]),
    ),
  );

  updateStatusFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(UsersActions.updateStatusFailure),
        tap(({ error }) => this.toast.error(error)),
      ),
    { dispatch: false },
  );
}
