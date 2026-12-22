import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { catchError, exhaustMap, map, of, tap } from 'rxjs';
import { AuthActions } from './auth.actions';
import { AuthService } from './auth.service';
import { SocketService } from '../socket/socket.service';

// Side effects for the auth lifecycle: calls AuthService, navigates the router,
// and connects/disconnects the chat WebSocket in lockstep with login/logout.
// `exhaustMap` (not switchMap/mergeMap) is used deliberately on login/refresh/logout —
// it ignores new attempts while one is already in flight, so double-clicking
// "Sign in" can't fire two overlapping login requests.
@Injectable()
export class AuthEffects {
  private actions$ = inject(Actions);
  private authService = inject(AuthService);
  private router = inject(Router);
  private socketService = inject(SocketService);

  // login → AuthService.login → loginSuccess (with user + token) or loginFailure.
  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.login),
      exhaustMap(({ email, password }) =>
        this.authService.login(email, password).pipe(
          map((res) => AuthActions.loginSuccess({ user: res.user, accessToken: res.accessToken })),
          catchError((err) => of(AuthActions.loginFailure({ error: err.error?.error?.message ?? 'Login failed' }))),
        ),
      ),
    ),
  );

  // On a successful login: leave the login screen and open the chat socket for
  // this session. The socket connects here (once per login), not from a chat
  // component's ngOnInit, so navigating in and out of /chat doesn't reconnect it.
  loginSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.loginSuccess),
        tap(() => {
          this.router.navigate(['/dashboard']);
          this.socketService.connect();
        }),
      ),
    { dispatch: false },
  );

  // Silent token refresh — refreshToken → AuthService.refresh → a new access
  // token, or refreshTokenFailure if the session can no longer be renewed.
  refreshToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.refreshToken),
      exhaustMap(() =>
        this.authService.refresh().pipe(
          map((res) => AuthActions.refreshTokenSuccess({ accessToken: res.accessToken })),
          catchError(() => of(AuthActions.refreshTokenFailure())),
        ),
      ),
    ),
  );

  // A failed refresh means the session can't be trusted anymore — bounce to /login.
  // (The reducer also resets state to initialAuthState on this action.)
  refreshFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.refreshTokenFailure),
        tap(() => this.router.navigate(['/login'])),
      ),
    { dispatch: false },
  );

  logout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.logout),
      exhaustMap(() => this.authService.logout().pipe(map(() => AuthActions.logoutSuccess()))),
    ),
  );

  // Mirror image of loginSuccess$: tear down the socket connection first, then
  // send the admin back to the login screen.
  logoutSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.logoutSuccess),
        tap(() => {
          this.socketService.disconnect();
          this.router.navigate(['/login']);
        }),
      ),
    { dispatch: false },
  );
}
