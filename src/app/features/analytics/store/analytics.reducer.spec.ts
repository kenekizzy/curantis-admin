import { AnalyticsActions } from './analytics.actions';
import { analyticsReducer } from './analytics.reducer';
import { PlatformKpis, initialAnalyticsState } from './analytics.state';

const kpis: PlatformKpis = {
  gmvKobo: '740000000',
  gmvChangePercent: 18,
  activeBookings: 142,
  inProgressNow: 12,
  verifiedWorkers: 38,
  pendingVerifications: 48,
  openDisputes: 7,
  overdueDisputes: 3,
  bookingCompletionRate: 92,
  averageRating: 4.6,
  disputeRate: 4.7,
};

describe('analyticsReducer', () => {
  it('sets status to loading on loadDashboard', () => {
    const state = analyticsReducer(initialAnalyticsState, AnalyticsActions.loadDashboard());
    expect(state.status).toBe('loading');
  });

  it('stores kpis and trend data on loadDashboardSuccess', () => {
    const gmvTrend = [{ date: 'Feb', value: 5_000_000 }];
    const bookingTrend = [{ date: 'Feb', value: 120 }];
    const state = analyticsReducer(initialAnalyticsState, AnalyticsActions.loadDashboardSuccess({ kpis, gmvTrend, bookingTrend }));
    expect(state.status).toBe('success');
    expect(state.kpis).toEqual(kpis);
    expect(state.gmvTrend).toEqual(gmvTrend);
    expect(state.bookingTrend).toEqual(bookingTrend);
  });

  it('sets error status and message on loadDashboardFailure', () => {
    const state = analyticsReducer(initialAnalyticsState, AnalyticsActions.loadDashboardFailure({ error: 'boom' }));
    expect(state.status).toBe('error');
    expect(state.error).toBe('boom');
  });
});
