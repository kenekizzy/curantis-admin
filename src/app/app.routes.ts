import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { adminRoleGuard } from './core/auth/role.guard';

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
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'users',
        canActivate: [adminRoleGuard(['SUPER_ADMIN'])],
        loadChildren: () => import('./features/users/users.routes').then((m) => m.USERS_ROUTES),
      },
      {
        path: 'verification',
        canActivate: [adminRoleGuard(['SUPER_ADMIN', 'VERIFICATION_OFFICER'])],
        loadChildren: () => import('./features/verification/verification.routes').then((m) => m.VERIFICATION_ROUTES),
      },
      {
        // Viewing the list/detail is open to any admin; the force-cancel action itself
        // is gated with *hasRole inside BookingDetailComponent and enforced server-side.
        path: 'bookings',
        loadChildren: () => import('./features/bookings/bookings.routes').then((m) => m.BOOKINGS_ROUTES),
      },
      {
        // Viewing the queue is open to any admin; only the resolve sub-route is
        // role-gated (see disputes.routes.ts), matching the "Any admin" vs
        // "SUPER_ADMIN, SUPPORT_AGENT" split in the API reference.
        path: 'disputes',
        loadChildren: () => import('./features/disputes/disputes.routes').then((m) => m.DISPUTES_ROUTES),
      },
      {
        // Unlike Bookings/Disputes, every endpoint in this phase is finance-gated —
        // the whole route redirects other sub-roles to /unauthorized, not just individual buttons.
        path: 'payments',
        canActivate: [adminRoleGuard(['SUPER_ADMIN', 'FINANCE_OFFICER'])],
        loadChildren: () => import('./features/payments/payments.routes').then((m) => m.PAYMENTS_ROUTES),
      },
      {
        // Open to any admin, matching the API reference (no sub-role column at all for reviews/reports).
        path: 'reviews',
        loadChildren: () => import('./features/reviews/reviews.routes').then((m) => m.REVIEWS_ROUTES),
      },
      {
        // Open to any admin — the safeguarding banner is visual emphasis only, not an access restriction.
        path: 'reports',
        loadChildren: () => import('./features/reports/reports.routes').then((m) => m.REPORTS_ROUTES),
      },
      {
        // Admins can join any support conversation regardless of booking status (backend's canAccess bypass).
        path: 'chat',
        loadChildren: () => import('./features/chat/chat.routes').then((m) => m.CHAT_ROUTES),
      },
      // Analytics route is added in its own phase, with adminRoleGuard as needed
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
