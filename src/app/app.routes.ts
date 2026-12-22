import { Routes } from '@angular/router';
import { provideState } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { authGuard } from './core/auth/auth.guard';
import { adminRoleGuard } from './core/auth/role.guard';
import { analyticsReducer } from './features/analytics/store/analytics.reducer';
import { AnalyticsEffects } from './features/analytics/store/analytics.effects';
import { chatReducer } from './features/chat/store/chat.reducer';
import { ChatEffects } from './features/chat/store/chat.effects';
import { usersReducer } from './features/users/store/users.reducer';
import { UsersEffects } from './features/users/store/users.effects';
import { bookingsReducer } from './features/bookings/store/bookings.reducer';
import { BookingsEffects } from './features/bookings/store/bookings.effects';
import { disputesReducer } from './features/disputes/store/disputes.reducer';
import { DisputesEffects } from './features/disputes/store/disputes.effects';

// Top-level route table. /login and /unauthorized sit outside the authenticated
// shell (no authGuard); everything else is a lazy child route of ShellComponent,
// gated by authGuard for "must be logged in" and, per-route, adminRoleGuard for
// "must have one of these specific admin roles". Each feature route
// lazy-loads its own routes file (e.g. USERS_ROUTES) which in turn registers
// that feature's NgRx state/effects only for as long as the route is active.
//
// 'analytics'/'chat'/'users' are registered here, on the shell route itself
// (rather than their own leaf routes), because the sidebar's nav badge counts
// read from them and the sidebar is mounted for the whole authenticated
// session — not just while /dashboard, /chat, or /users happens to be active.
// Registering the same feature key on both a parent (shell) and a child route
// (e.g. chat.routes.ts) would make @ngrx/store tear the parent's copy down the
// moment the child route deactivates, so chat.routes.ts/users.routes.ts no
// longer provide these themselves — see the comments there.
// 'bookings'/'disputes' stay scoped to /dashboard in addition to their own
// routes: the dashboard's recent-bookings table, open-disputes panel, and
// booking-status chart only need to be fresh while that page is open, and
// /dashboard, /bookings, /disputes are mutually-exclusive siblings so there's
// no parent/child teardown conflict.
export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'unauthorized',
    loadComponent: () =>
      import('./features/auth/unauthorized/unauthorized.component').then((m) => m.UnauthorizedComponent),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell/shell.component').then((m) => m.ShellComponent),
    providers: [
      provideState('analytics', analyticsReducer),
      provideEffects([AnalyticsEffects]),
      provideState('chat', chatReducer),
      provideEffects([ChatEffects]),
      provideState('users', usersReducer),
      provideEffects([UsersEffects]),
    ],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        providers: [provideState('bookings', bookingsReducer), provideEffects([BookingsEffects]), provideState('disputes', disputesReducer), provideEffects([DisputesEffects])],
        loadComponent: () => import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'users',
        loadChildren: () => import('./features/users/users.routes').then((m) => m.USERS_ROUTES),
      },
      {
        path: 'verification',
        canActivate: [adminRoleGuard(['SUPER_ADMIN', 'VERIFICATION_OFFICER'])],
        loadChildren: () => import('./features/verification/verification.routes').then((m) => m.VERIFICATION_ROUTES),
      },
      {
        path: 'bookings',
        loadChildren: () => import('./features/bookings/bookings.routes').then((m) => m.BOOKINGS_ROUTES),
      },
      {
        path: 'disputes',
        loadChildren: () => import('./features/disputes/disputes.routes').then((m) => m.DISPUTES_ROUTES),
      },
      {
        path: 'payments',
        canActivate: [adminRoleGuard(['SUPER_ADMIN', 'FINANCE_OFFICER'])],
        loadChildren: () => import('./features/payments/payments.routes').then((m) => m.PAYMENTS_ROUTES),
      },
      {
        path: 'reviews',
        loadChildren: () => import('./features/reviews/reviews.routes').then((m) => m.REVIEWS_ROUTES),
      },
      {
        path: 'reports',
        loadChildren: () => import('./features/reports/reports.routes').then((m) => m.REPORTS_ROUTES),
      },
      {
        path: 'chat',
        loadChildren: () => import('./features/chat/chat.routes').then((m) => m.CHAT_ROUTES),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
