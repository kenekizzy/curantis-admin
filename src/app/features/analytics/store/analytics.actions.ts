import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { PlatformKpis, TrendPoint } from './analytics.state';

// Just one load — the dashboard has no filters, pagination, or mutations to
// dispatch, unlike the other feature stores.
export const AnalyticsActions = createActionGroup({
  source: 'Analytics',
  events: {
    'Load Dashboard': emptyProps(),
    'Load Dashboard Success': props<{ kpis: PlatformKpis; gmvTrend: TrendPoint[]; bookingTrend: TrendPoint[] }>(),
    'Load Dashboard Failure': props<{ error: string }>(),
  },
});
