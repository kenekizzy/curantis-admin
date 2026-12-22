import { createReducer, on } from '@ngrx/store';
import { UsersActions } from './users.actions';
import { initialUsersState } from './users.state';

export const usersReducer = createReducer(
  initialUsersState,
  on(UsersActions.loadUsers, (state) => ({ ...state, status: 'loading' as const, error: null })),
  on(UsersActions.loadUsersSuccess, (state, { items }) => ({
    ...state,
    items,
    status: 'success' as const,
    pagination: { total: items.length },
  })),
  on(UsersActions.loadUsersFailure, (state, { error }) => ({ ...state, status: 'error' as const, error })),
  on(UsersActions.loadUserDetail, (state, { id }) => ({
    ...state,
    selected: state.selected?.id === id ? state.selected : null,
    detailStatus: 'loading' as const,
    detailError: null,
  })),
  on(UsersActions.loadUserDetailSuccess, (state, { user }) => ({
    ...state,
    selected: user,
    detailStatus: 'success' as const,
    detailError: null,
  })),
  on(UsersActions.loadUserDetailFailure, (state, { error, notFound }) => ({
    ...state,
    selected: null,
    detailStatus: notFound ? ('not_found' as const) : ('error' as const),
    detailError: error,
  })),
  on(UsersActions.clearSelectedUser, (state) => ({
    ...state,
    selected: null,
    detailStatus: 'idle' as const,
    detailError: null,
  })),
  on(UsersActions.setFilters, (state, { filters }) => ({
    ...state,
    filters: { ...state.filters, ...filters },
    status: 'loading' as const,
    error: null,
  })),
  on(UsersActions.updateStatus, (state) => ({ ...state, status: 'loading' as const, error: null })),
  on(UsersActions.updateStatusSuccess, (state) => ({ ...state, status: 'success' as const })),
  on(UsersActions.updateStatusFailure, (state, { error }) => ({ ...state, status: 'error' as const, error })),
);
