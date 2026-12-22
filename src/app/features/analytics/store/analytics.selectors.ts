import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AnalyticsState } from './analytics.state';

// Standard feature-slice selectors for the dashboard's KPIs and trend charts.
export const selectAnalyticsState = createFeatureSelector<AnalyticsState>('analytics');
export const selectKpis = createSelector(selectAnalyticsState, (s) => s.kpis);
export const selectGmvTrend = createSelector(selectAnalyticsState, (s) => s.gmvTrend);
export const selectBookingTrend = createSelector(selectAnalyticsState, (s) => s.bookingTrend);
export const selectAnalyticsStatus = createSelector(selectAnalyticsState, (s) => s.status);
export const selectAnalyticsError = createSelector(selectAnalyticsState, (s) => s.error);
export const selectAnalyticsLoadedAt = createSelector(selectAnalyticsState, (s) => s.loadedAt);
