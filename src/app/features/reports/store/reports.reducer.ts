import { createReducer, on } from '@ngrx/store';
import { ReportsActions } from './reports.actions';
import { initialReportsState } from './reports.state';

export const reportsReducer = createReducer(
  initialReportsState,
  on(ReportsActions.loadReports, (state) => ({ ...state, status: 'loading' as const, error: null })),
  on(ReportsActions.loadReportsSuccess, (state, { items }) => ({ ...state, items, status: 'success' as const })),
  on(ReportsActions.loadReportsFailure, (state, { error }) => ({ ...state, status: 'error' as const, error })),
  on(ReportsActions.updateReport, (state) => ({ ...state, status: 'loading' as const, error: null })),
  // The queue is refreshed by the loadReports() dispatched from updateReportSuccess$,
  // so this reducer only needs to clear the loading state, not patch items locally.
  on(ReportsActions.updateReportSuccess, (state) => ({ ...state, status: 'success' as const })),
  on(ReportsActions.updateReportFailure, (state, { error }) => ({ ...state, status: 'error' as const, error })),
);
