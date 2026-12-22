import { Routes } from '@angular/router';
import { provideState } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { reviewsReducer } from './store/reviews.reducer';
import { ReviewsEffects } from './store/reviews.effects';

// Lazy-loaded from app.routes.ts with no role guard — review moderation is open to any admin.
export const REVIEWS_ROUTES: Routes = [
  {
    path: '',
    providers: [provideState('reviews', reviewsReducer), provideEffects([ReviewsEffects])],
    children: [
      { path: '', loadComponent: () => import('./review-queue/review-queue.component').then((m) => m.ReviewQueueComponent) },
    ],
  },
];
