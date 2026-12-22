import { Routes } from '@angular/router';
import { provideState } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { adminRoleGuard } from '../../core/auth/role.guard';
import { disputesReducer } from './store/disputes.reducer';
import { DisputesEffects } from './store/disputes.effects';

// Lazy-loaded from app.routes.ts with no top-level role guard — viewing the
// queue is open to any admin. The resolve sub-route is the one restricted to
// SUPER_ADMIN/SUPPORT_AGENT, matching the "Resolve" link's *hasRole in
// DisputeQueueComponent (defense in depth: hidden AND unreachable by URL).
export const DISPUTES_ROUTES: Routes = [
  {
    path: '',
    providers: [provideState('disputes', disputesReducer), provideEffects([DisputesEffects])],
    children: [
      { path: '', loadComponent: () => import('./dispute-queue/dispute-queue.component').then((m) => m.DisputeQueueComponent) },
      {
        path: ':bookingId/resolve',
        canActivate: [adminRoleGuard(['SUPER_ADMIN', 'SUPPORT_AGENT'])],
        loadComponent: () => import('./dispute-resolve/dispute-resolve.component').then((m) => m.DisputeResolveComponent),
      },
    ],
  },
];
