import { Routes } from '@angular/router';
import { provideState } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { bookingsReducer } from './store/bookings.reducer';
import { BookingsEffects } from './store/bookings.effects';

// Lazy-loaded from app.routes.ts with no role guard — viewing bookings is open
// to any admin; only the force-cancel button inside the detail page is role-gated.
export const BOOKINGS_ROUTES: Routes = [
  {
    path: '',
    providers: [provideState('bookings', bookingsReducer), provideEffects([BookingsEffects])],
    children: [
      { path: '', loadComponent: () => import('./booking-list/booking-list.component').then((m) => m.BookingListComponent) },
      {
        path: ':id',
        loadComponent: () => import('./booking-detail/booking-detail.component').then((m) => m.BookingDetailComponent),
      },
    ],
  },
];
