import { createFeatureSelector, createSelector } from '@ngrx/store';
import { UsersState } from './users.state';

export const selectUsersState = createFeatureSelector<UsersState>('users');
export const selectUsersList = createSelector(selectUsersState, (s) => s.items);
export const selectUsersSelected = createSelector(selectUsersState, (s) => s.selected);
export const selectUsersDetailStatus = createSelector(selectUsersState, (s) => s.detailStatus);
export const selectUsersDetailError = createSelector(selectUsersState, (s) => s.detailError);
export const selectUsersFilters = createSelector(selectUsersState, (s) => s.filters);
export const selectUsersPagination = createSelector(selectUsersState, (s) => s.pagination);
export const selectUsersStatus = createSelector(selectUsersState, (s) => s.status);
export const selectUsersError = createSelector(selectUsersState, (s) => s.error);
