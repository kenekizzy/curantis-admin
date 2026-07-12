import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, map, of, switchMap, tap, withLatestFrom } from 'rxjs';
import { UsersActions } from './users.actions';
import { UsersService } from '../services/users.service';
import { ToastService } from '../../../core/services/toast.service';
import { selectUsersFilters, selectUsersPagination } from './users.selectors';

@Injectable()
export class UsersEffects {
  private actions$ = inject(Actions);
  private usersService = inject(UsersService);
  private store = inject(Store);
  private toast = inject(ToastService);

  loadUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.loadUsers, UsersActions.setFilters, UsersActions.setPage),
      withLatestFrom(this.store.select(selectUsersFilters), this.store.select(selectUsersPagination)),
      switchMap(([, filters, pagination]) =>
        this.usersService.list({ ...filters, page: pagination.page, limit: pagination.limit }).pipe(
          map((res) => UsersActions.loadUsersSuccess({ items: res.data, total: res.meta.total })),
          catchError((err) => of(UsersActions.loadUsersFailure({ error: err.message ?? 'Failed to load users' }))),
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
          catchError((err) => of(UsersActions.updateStatusFailure({ error: err.message ?? 'Failed to update status' }))),
        ),
      ),
    ),
  );

  updateStatusSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.updateStatusSuccess),
      tap(() => this.toast.success('User status updated')),
      map(() => UsersActions.loadUsers()),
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
