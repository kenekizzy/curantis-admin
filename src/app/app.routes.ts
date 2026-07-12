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
      // Bookings, payments, reviews, reports, chat, analytics
      // routes are added in their respective phases, each with adminRoleGuard as needed
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
