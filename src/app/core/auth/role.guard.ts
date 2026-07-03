import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectAdminRole } from './auth.selectors';
import { AdminUser } from './auth.state';

export const adminRoleGuard = (allowedRoles: AdminUser['adminRole'][]): CanActivateFn =>
  () => {
    const store = inject(Store);
    const router = inject(Router);
    const role = store.selectSignal(selectAdminRole)();

    if (!role) return router.createUrlTree(['/login']);
    return allowedRoles.includes(role) ? true : router.createUrlTree(['/unauthorized']);
  };
