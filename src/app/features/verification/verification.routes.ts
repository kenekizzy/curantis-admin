import { Routes } from '@angular/router';
import { provideState } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { verificationReducer } from './store/verification.reducer';
import { VerificationEffects } from './store/verification.effects';

// Lazy-loaded from app.routes.ts under adminRoleGuard(['SUPER_ADMIN', 'VERIFICATION_OFFICER']).
export const VERIFICATION_ROUTES: Routes = [
  {
    path: '',
    providers: [provideState('verification', verificationReducer), provideEffects([VerificationEffects])],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./verification-queue/verification-queue.component').then((m) => m.VerificationQueueComponent),
      },
      {
        path: ':id',
        loadComponent: () =>
          import('./verification-detail/verification-detail.component').then((m) => m.VerificationDetailComponent),
      },
    ],
  },
];
