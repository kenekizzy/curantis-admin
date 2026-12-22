import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AuthState } from './auth.state';

// Every other part of the app reads auth data through these selectors rather than
// reaching into the 'auth' slice directly — e.g. the HTTP auth interceptor reads
// selectAuthToken, and *hasRole/role.guard.ts read selectAdminRole.
export const selectAuthState = createFeatureSelector<AuthState>('auth');
export const selectAuthToken = createSelector(selectAuthState, (s) => s.accessToken);
export const selectCurrentAdmin = createSelector(selectAuthState, (s) => s.user);
export const selectAdminRole = createSelector(selectAuthState, (s) => s.user?.adminRole ?? null);
export const selectIsAuthenticated = createSelector(selectAuthState, (s) => s.status === 'authenticated');
