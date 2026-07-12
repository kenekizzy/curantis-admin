import { Routes } from '@angular/router';
import { provideState } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { usersReducer } from './store/users.reducer';
import { UsersEffects } from './store/users.effects';

export const USERS_ROUTES: Routes = [
  {
    path: '',
    providers: [provideState('users', usersReducer), provideEffects([UsersEffects])],
    children: [
      { path: '', loadComponent: () => import('./user-list/user-list.component').then((m) => m.UserListComponent) },
      {
        path: ':id',
        loadComponent: () => import('./user-detail/user-detail.component').then((m) => m.UserDetailComponent),
      },
    ],
  },
];
