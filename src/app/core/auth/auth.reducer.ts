import { createReducer, on } from '@ngrx/store';
import { AuthActions } from './auth.actions';
import { initialAuthState } from './auth.state';

export const authReducer = createReducer(
  initialAuthState,
  on(AuthActions.login, (state) => ({ ...state, status: 'loading' as const, error: null })),
  on(AuthActions.loginSuccess, (state, { user, accessToken }) => ({
    ...state,
    user,
    accessToken,
    status: 'authenticated' as const,
  })),
  on(AuthActions.loginFailure, (state, { error }) => ({
    ...state,
    status: 'error' as const,
    error,
  })),
  on(AuthActions.refreshTokenSuccess, (state, { accessToken }) => ({
    ...state,
    accessToken,
  })),
  on(AuthActions.refreshTokenFailure, () => initialAuthState),
  on(AuthActions.logoutSuccess, () => initialAuthState),
);
