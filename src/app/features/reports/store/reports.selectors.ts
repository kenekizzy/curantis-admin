import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ReportsState } from './reports.state';

// Standard feature-slice selectors for the reports queue.
export const selectReportsState = createFeatureSelector<ReportsState>('reports');
export const selectReportsList = createSelector(selectReportsState, (s) => s.items);
export const selectReportsStatus = createSelector(selectReportsState, (s) => s.status);
export const selectReportsError = createSelector(selectReportsState, (s) => s.error);
