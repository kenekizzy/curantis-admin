import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Token attachment logic added in Admin Phase 2
  return next(req);
};
