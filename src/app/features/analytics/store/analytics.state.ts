// Snapshot values for the dashboard's KPI cards. gmvKobo is a string, not a
// number/bigint, because it crosses an HTTP JSON boundary where BigInt isn't
// serializable — the KoboToNairaPipe accepts string | bigint | number for
// exactly this reason.
export interface PlatformKpis {
  gmvKobo: string;
  gmvChangePercent: number;
  activeBookings: number;
  inProgressNow: number;
  verifiedWorkers: number;
  pendingVerifications: number;
  openDisputes: number;
  overdueDisputes: number;
  bookingCompletionRate: number;
  averageRating: number;
  disputeRate: number;
}

// One x/y sample in a time-series chart (GMV or booking volume).
export interface TrendPoint {
  date: string;
  value: number;
}

// Single-fetch dashboard state: everything comes back from one aggregate
// endpoint (see AnalyticsService.getDashboard), so there's no separate
// per-widget loading status here.
export interface AnalyticsState {
  kpis: PlatformKpis | null;
  gmvTrend: TrendPoint[];
  bookingTrend: TrendPoint[];
  status: 'idle' | 'loading' | 'success' | 'error';
  error: string | null;
  // Client-side timestamp set when loadDashboardSuccess lands — drives the
  // "Updated Xm ago" label on the GMV chart. Not from the API; there's no
  // server-side "last aggregated at" field in the DashboardResponse.
  loadedAt: string | null;
}

export const initialAnalyticsState: AnalyticsState = {
  kpis: null,
  gmvTrend: [],
  bookingTrend: [],
  status: 'idle',
  error: null,
  loadedAt: null,
};
