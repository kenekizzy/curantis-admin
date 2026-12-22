import { Routes } from '@angular/router';
import { provideState } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { reportsReducer } from './store/reports.reducer';
import { ReportsEffects } from './store/reports.effects';

// Lazy-loaded from app.routes.ts with no role guard — incident reports are open to any admin.
export const REPORTS_ROUTES: Routes = [
  {
    path: '',
    providers: [provideState('reports', reportsReducer), provideEffects([ReportsEffects])],
    children: [
      { path: '', loadComponent: () => import('./report-queue/report-queue.component').then((m) => m.ReportQueueComponent) },
      {
        path: ':id',
        loadComponent: () => import('./report-detail/report-detail.component').then((m) => m.ReportDetailComponent),
      },
    ],
  },
];
