import { Routes } from '@angular/router';
import { provideState } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { paymentsReducer } from './store/payments.reducer';
import { PaymentsEffects } from './store/payments.effects';

// Lazy-loaded route tree for the Payments feature (Finance Officer / Super Admin gated
// upstream in app.routes.ts). Registers the feature's NgRx state/effects once for all
// three child views: transactions, payouts, and the refund form.
export const PAYMENTS_ROUTES: Routes = [
  {
    path: '',
    providers: [provideState('payments', paymentsReducer), provideEffects([PaymentsEffects])],
    children: [
      { path: '', loadComponent: () => import('./transactions/transactions.component').then((m) => m.TransactionsComponent) },
      { path: 'payouts', loadComponent: () => import('./payouts/payouts.component').then((m) => m.PayoutsComponent) },
      { path: 'refund', loadComponent: () => import('./refund-form/refund-form.component').then((m) => m.RefundFormComponent) },
    ],
  },
];
