import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { AnalyticsActions } from './analytics.actions';
import { AnalyticsService } from '../services/analytics.service';

@Injectable()
export class AnalyticsEffects {
  private actions$ = inject(Actions);
  private analyticsService = inject(AnalyticsService);

  // Fetches the aggregate dashboard payload and spreads it straight into the
  // success action's props (kpis/gmvTrend/bookingTrend all come back together).
  loadDashboard$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnalyticsActions.loadDashboard),
      switchMap(() =>
        this.analyticsService.getDashboard().pipe(
          map((res) => AnalyticsActions.loadDashboardSuccess(res.data)),
          catchError((err) => of(AnalyticsActions.loadDashboardFailure({ error: err.message ?? 'Failed to load analytics' }))),
        ),
      ),
    ),
  );
}
