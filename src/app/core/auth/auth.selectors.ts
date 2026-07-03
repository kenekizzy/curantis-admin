import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AuthState } from './auth.state';

export const selectAuthState = createFeatureSelector<AuthState>('auth');
export const selectAuthToken = createSelector(selectAuthState, (s) => s.accessToken);
export const selectCurrentAdmin = createSelector(selectAuthState, (s) => s.user);
export const selectAdminRole = createSelector(selectAuthState, (s) => s.user?.adminRole ?? null);
export const selectIsAuthenticated = createSelector(selectAuthState, (s) => s.status === 'authenticated');
