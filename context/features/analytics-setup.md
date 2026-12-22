# Admin Phase 8 — Analytics

> Platform KPI dashboard · GMV & booking trend charts · ECharts integration
> **Estimated time:** ~2 days · Final admin phase

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — Analytics Feature Store](#-step-1--analytics-feature-store)
- [Step 2 — ECharts Setup](#-step-2--echarts-setup)
- [Step 3 — Dashboard Overview Page](#-step-3--dashboard-overview-page)
- [Step 4 — Trend Charts](#-step-4--trend-charts)
- [API Reference](#-api-reference)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

This phase surfaces the success metrics defined in the PRD — GMV, booking completion rate, verified worker count, dispute rate, and the rest of the Month 4 / Month 8 target table — as a live dashboard. Unlike every prior phase, analytics has no write operations: it's purely a read surface aggregating data that already exists from every other module.

---

## 🗂️ Step 1 — Analytics Feature Store

```typescript
// src/app/features/analytics/store/analytics.state.ts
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

export interface TrendPoint {
  date: string;
  value: number;
}

export interface AnalyticsState {
  kpis: PlatformKpis | null;
  gmvTrend: TrendPoint[];
  bookingTrend: TrendPoint[];
  status: 'idle' | 'loading' | 'success' | 'error';
}
```

```typescript
// src/app/features/analytics/store/analytics.actions.ts
import { createActionGroup, props, emptyProps } from '@ngrx/store';
import { PlatformKpis, TrendPoint } from './analytics.state';

export const AnalyticsActions = createActionGroup({
  source: 'Analytics',
  events: {
    'Load Dashboard': emptyProps(),
    'Load Dashboard Success': props<{ kpis: PlatformKpis; gmvTrend: TrendPoint[]; bookingTrend: TrendPoint[] }>(),
    'Load Dashboard Failure': props<{ error: string }>(),
  },
});
```

```typescript
// src/app/features/analytics/store/analytics.effects.ts
import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { AnalyticsActions } from './analytics.actions';
import { AnalyticsService } from '../services/analytics.service';

@Injectable()
export class AnalyticsEffects {
  private actions$ = inject(Actions);
  private analyticsService = inject(AnalyticsService);

  loadDashboard$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnalyticsActions.loadDashboard),
      switchMap(() =>
        this.analyticsService.getDashboard().pipe(
          map((res) => AnalyticsActions.loadDashboardSuccess(res.data)),
          catchError((err) => of(AnalyticsActions.loadDashboardFailure({ error: err.message }))),
        ),
      ),
    ),
  );
}
```

> ⚠️ **One aggregate endpoint, not five separate calls.** The backend's `AdminAnalyticsService` from Phase 8 should expose a single `GET /admin/analytics` endpoint returning the full `{ kpis, gmvTrend, bookingTrend }` shape in one response, computed server-side with efficient aggregate Prisma queries. Resist the temptation to build this as five separate frontend calls firing in parallel — it's slower, harder to keep consistent (different calls landing at slightly different times can show contradictory numbers), and pointlessly increases backend load on every dashboard page view.

---

## 📊 Step 2 — ECharts Setup

```bash
npm install echarts ngx-echarts
```

```typescript
// src/app/app.config.ts (addition)
import { provideEchartsCore } from 'ngx-echarts';
import * as echarts from 'echarts/core';
import { BarChart, LineChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';

echarts.use([BarChart, LineChart, GridComponent, TooltipComponent, CanvasRenderer]);

export const appConfig: ApplicationConfig = {
  providers: [
    // ...existing providers
    provideEchartsCore({ echarts }),
  ],
};
```

> ⚠️ **Import only the chart types and components actually used.** ECharts' full bundle is large; the modular `echarts/core` import pattern above with explicit `BarChart`, `LineChart`, `GridComponent`, and `TooltipComponent` registration keeps the bundle to roughly what this dashboard needs rather than shipping every chart type ECharts supports.

---

## 🏠 Step 3 — Dashboard Overview Page

```typescript
// src/app/features/dashboard/dashboard.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { AnalyticsActions } from '../analytics/store/analytics.actions';
import { selectKpis } from '../analytics/store/analytics.selectors';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  template: `
    <h1 class="mb-1 text-base font-medium">Platform overview</h1>
    <p class="mb-4 text-xs text-[--color-text-secondary]">{{ today | date: 'MMMM yyyy' }}</p>

    @if (kpis(); as k) {
      <div class="mb-4 grid grid-cols-4 gap-2">
        <div class="rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
          <p class="text-[10px] text-[--color-text-secondary]">GMV this month</p>
          <p class="text-lg font-medium text-green-400">₦{{ +k.gmvKobo / 100 | number }}</p>
          <p class="text-[10px] text-[--color-text-secondary]">{{ k.gmvChangePercent > 0 ? '+' : '' }}{{ k.gmvChangePercent }}% vs last month</p>
        </div>
        <div class="rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
          <p class="text-[10px] text-[--color-text-secondary]">Active bookings</p>
          <p class="text-lg font-medium">{{ k.activeBookings }}</p>
          <p class="text-[10px] text-[--color-text-secondary]">{{ k.inProgressNow }} in-progress now</p>
        </div>
        <div class="rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
          <p class="text-[10px] text-[--color-text-secondary]">Verified workers</p>
          <p class="text-lg font-medium">{{ k.verifiedWorkers }}</p>
          <p class="text-[10px] text-[--color-text-secondary]">{{ k.pendingVerifications }} pending review</p>
        </div>
        <div class="rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
          <p class="text-[10px] text-[--color-text-secondary]">Open disputes</p>
          <p class="text-lg font-medium" [class]="k.overdueDisputes > 0 ? 'text-red-400' : ''">{{ k.openDisputes }}</p>
          <p class="text-[10px] text-[--color-text-secondary]">{{ k.overdueDisputes }} past 48hr SLA</p>
        </div>
      </div>

      <div class="mb-4 grid grid-cols-3 gap-2">
        <div class="rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
          <p class="text-[10px] text-[--color-text-secondary]">Booking completion rate</p>
          <p class="text-base font-medium">{{ k.bookingCompletionRate }}%</p>
        </div>
        <div class="rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
          <p class="text-[10px] text-[--color-text-secondary]">Average rating</p>
          <p class="text-base font-medium text-[--color-pending]">{{ k.averageRating }} / 5</p>
        </div>
        <div class="rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
          <p class="text-[10px] text-[--color-text-secondary]">Dispute rate</p>
          <p class="text-base font-medium">{{ k.disputeRate }}%</p>
        </div>
      </div>
    }

    <app-gmv-chart />
  `,
})
export class DashboardComponent implements OnInit {
  private store = inject(Store);

  kpis = this.store.selectSignal(selectKpis);
  today = new Date();

  ngOnInit() {
    this.store.dispatch(AnalyticsActions.loadDashboard());
  }
}
```

> ⚠️ **Cross-reference every card here against the success metrics table in the PRD before considering this phase done.** The PRD defines specific Month 4 and Month 8 numeric targets for GMV, worker retention, booking completion rate, and dispute rate. This dashboard should make it trivial for the product owner to glance at the screen and know whether the platform is tracking toward those targets — if a metric from that table isn't represented here, it's a gap worth closing.

---

## 📈 Step 4 — Trend Charts

```typescript
// src/app/features/analytics/components/gmv-chart/gmv-chart.component.ts
import { Component, inject, computed } from '@angular/core';
import { Store } from '@ngrx/store';
import { NgxEchartsDirective } from 'ngx-echarts';
import { EChartsOption } from 'echarts';
import { selectGmvTrend } from '../../store/analytics.selectors';

@Component({
  selector: 'app-gmv-chart',
  standalone: true,
  imports: [NgxEchartsDirective],
  template: `
    <div class="rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
      <p class="mb-2 text-xs font-medium text-[--color-text-secondary]">GMV trend — last 6 months</p>
      <div echarts [options]="chartOptions()" class="h-[200px]"></div>
    </div>
  `,
})
export class GmvChartComponent {
  private store = inject(Store);

  trend = this.store.selectSignal(selectGmvTrend);

  chartOptions = computed<EChartsOption>(() => ({
    backgroundColor: 'transparent',
    grid: { left: 40, right: 16, top: 16, bottom: 24 },
    xAxis: {
      type: 'category',
      data: this.trend().map((p) => p.date),
      axisLine: { lineStyle: { color: '#344060' } },
      axisLabel: { color: '#8b9abf', fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: '#2a3347' } },
      axisLabel: { color: '#8b9abf', fontSize: 10, formatter: (v: number) => `₦${(v / 1_000_000).toFixed(1)}M` },
    },
    series: [{
      type: 'bar',
      data: this.trend().map((p) => p.value),
      itemStyle: { color: '#C0392B', borderRadius: [2, 2, 0, 0] },
    }],
    tooltip: { trigger: 'axis' },
  }));
}
```

> ⚠️ **Chart colours are hardcoded hex values matching the dark-mode CSS variables, not pulled dynamically from CSS custom properties.** ECharts' `EChartsOption` object is plain JavaScript and doesn't resolve CSS variables like `var(--color-text-secondary)` at runtime the way an HTML template binding would. If you need the chart to react to a future light/dark mode toggle, you'll need to recompute `chartOptions` reactively against a theme signal — out of scope for this MVP phase, which assumes dark mode only per the original DevStash-style design guidelines.

---

## 📡 API Reference

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/admin/analytics` | Single aggregate endpoint returning KPIs + trend data |

---

## ✅ Verification Checklist

- [ ] Dashboard loads all four primary KPI cards with correctly formatted Naira values
- [ ] GMV change percentage shows the correct sign (+ or -) and colour
- [ ] Overdue disputes count renders in red when greater than zero, default colour otherwise
- [ ] GMV trend chart renders six months of bars with correctly scaled Y-axis labels (formatted as ₦X.XM)
- [ ] Every metric on this dashboard has a corresponding row in the PRD's success metrics table — no orphaned KPIs, no PRD metrics left unrepresented
- [ ] Chart renders correctly at both desktop and laptop breakpoints without overflow

---

## ⚠️ Common Pitfalls

> **Pitfall: computing KPIs with inefficient N+1 queries on the backend.**
> Although this is technically a backend Phase 8 concern, it surfaces here as a frontend performance problem: if `AdminAnalyticsService.getDashboard()` runs a dozen separate Prisma queries sequentially instead of using `Promise.all` or — better — single aggregate queries with `groupBy` and `_sum`/`_avg`, this dashboard will feel sluggish to load. Watch the Network tab timing on this one endpoint specifically; if it's slow, the fix belongs in the backend's analytics service, not in frontend loading-state polish.

> **Pitfall: trend data without consistent date bucketing.**
> If `gmvTrend` data points aren't bucketed by calendar month consistently (e.g. some buckets are 28 days, some are 31, due to a sloppy "last 180 days / 6" calculation), the bar chart will visually mislead. Bucket explicitly by calendar month on the backend, not by a fixed day-count window.

---

## 🎉 All Admin Phases Complete

With this phase done, the admin dashboard fully covers every backend admin capability built across backend Phase 8: user management, verification review, booking oversight, dispute resolution, payment monitoring, payout management, refund issuance, review moderation, incident report handling, real-time support chat, and platform analytics. The admin dashboard is now ready to run in parallel with real usage from the client and worker apps as they come online.

---

## References

- @context/coding-standards.md
- @context/overall-project-structure.md
- @context/project-overview.md