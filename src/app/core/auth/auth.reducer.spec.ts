import { AuthActions } from './auth.actions';
import { authReducer } from './auth.reducer';
import { AdminUser, initialAuthState } from './auth.state';

const user: AdminUser = { id: '1', email: 'a@b.com', adminRole: 'SUPER_ADMIN' };

describe('authReducer', () => {
  it('sets status to loading and clears any prior error on login', () => {
    const state = authReducer(
      { ...initialAuthState, error: 'stale error' },
      AuthActions.login({ email: 'a@b.com', password: 'x' }),
    );
    expect(state.status).toBe('loading');
    expect(state.error).toBeNull();
  });

  it('sets user, token, and authenticated status on loginSuccess', () => {
    const state = authReducer(initialAuthState, AuthActions.loginSuccess({ user, accessToken: 'tok' }));
    expect(state.status).toBe('authenticated');
    expect(state.user).toEqual(user);
    expect(state.accessToken).toBe('tok');
  });

  it('sets error status and message on loginFailure', () => {
    const state = authReducer(initialAuthState, AuthActions.loginFailure({ error: 'bad creds' }));
    expect(state.status).toBe('error');
    expect(state.error).toBe('bad creds');
  });

  it('updates the access token on refreshTokenSuccess without touching the rest of the state', () => {
    const loggedIn = authReducer(initialAuthState, AuthActions.loginSuccess({ user, accessToken: 'tok' }));
    const state = authReducer(loggedIn, AuthActions.refreshTokenSuccess({ accessToken: 'new-tok' }));
    expect(state.accessToken).toBe('new-tok');
    expect(state.user).toEqual(user);
  });

  it('resets to initial state on refreshTokenFailure', () => {
    const loggedIn = authReducer(initialAuthState, AuthActions.loginSuccess({ user, accessToken: 'tok' }));
    expect(authReducer(loggedIn, AuthActions.refreshTokenFailure())).toEqual(initialAuthState);
  });

  it('resets to initial state on logoutSuccess', () => {
    const loggedIn = authReducer(initialAuthState, AuthActions.loginSuccess({ user, accessToken: 'tok' }));
    expect(authReducer(loggedIn, AuthActions.logoutSuccess())).toEqual(initialAuthState);
  });
});
