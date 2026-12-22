import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

// Global logging point for every failed HTTP request. It only logs and
// re-throws — it never swallows the error or shows a toast itself, so each
// feature's NgRx effect stays in control of how it presents the failure
// (e.g. via ToastService or a StateMessageComponent) to the specific screen.
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error) => {
      console.error('API error:', error);
      return throwError(() => error);
    }),
  );
};
