import { PlatformKpis, TrendPoint } from '../store/analytics.state';

// Response shape for the one dashboard aggregate endpoint.
export interface DashboardResponse {
  data: {
    kpis: PlatformKpis;
    gmvTrend: TrendPoint[];
    bookingTrend: TrendPoint[];
  };
}
