import { createReducer, on } from '@ngrx/store';
import { AuthActions } from './auth.actions';
import { initialAuthState } from './auth.state';

// Login sets status to 'authenticated' on success; a failed refresh or an explicit
// logout both reset the whole state back to initialAuthState (fully logged out).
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
