import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { AdminUser } from './auth.state';

// The full auth lifecycle as NgRx actions: log in, silently refresh the access
// token, and log out — each with its own Success/Failure pair handled in
// auth.reducer.ts (state transitions) and auth.effects.ts (side effects like
// navigation and the chat socket connection).
export const AuthActions = createActionGroup({
  source: 'Auth',
  events: {
    Login: props<{ email: string; password: string }>(),
    'Login Success': props<{ user: AdminUser; accessToken: string }>(),
    'Login Failure': props<{ error: string }>(),
    'Refresh Token': emptyProps(),
    'Refresh Token Success': props<{ accessToken: string }>(),
    'Refresh Token Failure': emptyProps(),
    Logout: emptyProps(),
    'Logout Success': emptyProps(),
  },
});
