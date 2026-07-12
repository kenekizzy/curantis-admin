import { Routes } from '@angular/router';
import { provideState } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { adminRoleGuard } from '../../core/auth/role.guard';
import { disputesReducer } from './store/disputes.reducer';
import { DisputesEffects } from './store/disputes.effects';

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
