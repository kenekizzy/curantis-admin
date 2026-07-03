import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { AdminUser } from './auth.state';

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
