import { createReducer, on } from '@ngrx/store';
import { UsersActions } from './users.actions';
import { initialUsersState } from './users.state';

export const usersReducer = createReducer(
  initialUsersState,
  on(UsersActions.loadUsers, (state) => ({ ...state, status: 'loading' as const, error: null })),
  on(UsersActions.loadUsersSuccess, (state, { items, total }) => ({
    ...state,
    items,
    status: 'success' as const,
    pagination: { ...state.pagination, total },
  })),
  on(UsersActions.loadUsersFailure, (state, { error }) => ({ ...state, status: 'error' as const, error })),
  on(UsersActions.selectUser, (state, { id }) => ({
    ...state,
    selected: state.items.find((u) => u.id === id) ?? null,
  })),
  on(UsersActions.setFilters, (state, { filters }) => ({
    ...state,
    filters: { ...state.filters, ...filters },
    pagination: { ...state.pagination, page: 1 },
  })),
  on(UsersActions.setPage, (state, { page }) => ({
    ...state,
    pagination: { ...state.pagination, page },
  })),
  on(UsersActions.updateStatus, (state) => ({ ...state, status: 'loading' as const, error: null })),
  // The item list itself is refreshed by the loadUsers() dispatched from updateStatusSuccess$,
  // so this reducer only needs to clear the loading state, not patch items locally.
  on(UsersActions.updateStatusSuccess, (state) => ({ ...state, status: 'success' as const })),
  on(UsersActions.updateStatusFailure, (state, { error }) => ({ ...state, status: 'error' as const, error })),
);
