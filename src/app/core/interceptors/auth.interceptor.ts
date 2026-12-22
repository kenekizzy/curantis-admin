import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, catchError, switchMap, throwError, tap } from 'rxjs';
import { finalize, share } from 'rxjs/operators';
import { selectAuthToken } from '../auth/auth.selectors';
import { AuthService } from '../auth/auth.service';
import { AuthActions } from '../auth/auth.actions';
import { RefreshResponse } from '../auth/auth.models';

let refresh$: Observable<RefreshResponse> | null = null;

// Attaches the access token to every outgoing request, and transparently retries
// once on a 401 by refreshing the token first — the rest of the app never has to
// think about token rotation. Requests to /auth/* itself are excluded from the
// retry so a failed login/refresh doesn't recursively try to refresh again.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const store = inject(Store);
  const authService = inject(AuthService);
  const token = store.selectSignal(selectAuthToken)();

  const authReq = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !req.url.includes('/auth/')) {
        if (!refresh$) {
          refresh$ = authService.refresh().pipe(
            tap({
              next: (res) => {
                store.dispatch(AuthActions.refreshTokenSuccess({ accessToken: res.accessToken }));
              },
              error: () => {
                store.dispatch(AuthActions.refreshTokenFailure());
              },
            }),
            finalize(() => {
              refresh$ = null;
            }),
            share()
          );
        }

        return refresh$.pipe(
          switchMap((res) => {
            const retried = req.clone({ setHeaders: { Authorization: `Bearer ${res.accessToken}` } });
            return next(retried);
          })
        );
      }
      return throwError(() => error);
    }),
  );
};
