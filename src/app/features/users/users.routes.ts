import { Routes } from '@angular/router';

// Lazy-loaded from app.routes.ts under adminRoleGuard(['SUPER_ADMIN']).
// 'users' NgRx state/effects are registered on the shell route in
// app.routes.ts, not here — see the comment there for why (the sidebar's
// Users nav badge needs it to persist across the whole session).
export const USERS_ROUTES: Routes = [
  {
    path: '',
    children: [
      { path: '', loadComponent: () => import('./user-list/user-list.component').then((m) => m.UserListComponent) },
      {
        path: ':id',
        loadComponent: () => import('./user-detail/user-detail.component').then((m) => m.UserDetailComponent),
      },
    ],
  },
];
