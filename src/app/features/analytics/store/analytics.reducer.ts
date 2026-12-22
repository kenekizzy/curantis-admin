import { createReducer, on } from '@ngrx/store';
import { AnalyticsActions } from './analytics.actions';
import { initialAnalyticsState } from './analytics.state';

// Three-state load/success/failure, mirroring every other feature reducer's
// pattern but with a single combined success payload (kpis + both trends).
export const analyticsReducer = createReducer(
  initialAnalyticsState,
  on(AnalyticsActions.loadDashboard, (state) => ({ ...state, status: 'loading' as const, error: null })),
  on(AnalyticsActions.loadDashboardSuccess, (state, { kpis, gmvTrend, bookingTrend }) => ({
    ...state,
    kpis,
    gmvTrend,
    bookingTrend,
    status: 'success' as const,
    loadedAt: new Date().toISOString(),
  })),
  on(AnalyticsActions.loadDashboardFailure, (state, { error }) => ({ ...state, status: 'error' as const, error })),
);
