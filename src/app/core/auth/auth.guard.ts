import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectIsAuthenticated } from './auth.selectors';

// Route guard on the whole authenticated shell (see app.routes.ts) — blocks
// access to every admin screen unless the NgRx auth state says 'authenticated',
// redirecting to /login otherwise. Doesn't care WHICH role, just whether logged in;
// role.guard.ts handles the per-route role restriction.
export const authGuard: CanActivateFn = () => {
  const store = inject(Store);
  const router = inject(Router);
  const isAuthenticated = store.selectSignal(selectIsAuthenticated)();

  return isAuthenticated ? true : router.createUrlTree(['/login']);
};
