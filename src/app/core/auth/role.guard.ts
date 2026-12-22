import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectAdminRole } from './auth.selectors';
import { AdminUser } from './auth.state';

// A guard *factory*, not a guard — call it with the roles allowed on a given
// route (e.g. `adminRoleGuard(['SUPER_ADMIN', 'FINANCE_OFFICER'])` in app.routes.ts)
// and it returns a CanActivateFn closed over that list. Redirects to /login if
// there's no role at all (shouldn't normally happen, authGuard runs first) or to
// /unauthorized if the admin is logged in but lacks the required role. This is a
// UX convenience only — the real enforcement happens server-side per coding-standards.md.
export const adminRoleGuard = (allowedRoles: AdminUser['adminRole'][]): CanActivateFn =>
  () => {
    const store = inject(Store);
    const router = inject(Router);
    const role = store.selectSignal(selectAdminRole)();

    if (!role) return router.createUrlTree(['/login']);
    return allowedRoles.includes(role) ? true : router.createUrlTree(['/unauthorized']);
  };
