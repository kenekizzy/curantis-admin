import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import { NgxEchartsDirective } from 'ngx-echarts';
import { interval } from 'rxjs';
import type { EChartsOption } from 'echarts';
import { selectAnalyticsLoadedAt, selectGmvTrend, selectKpis } from '../../store/analytics.selectors';
import { ThemeService } from '../../../../core/services/theme.service';

@Component({
  selector: 'app-gmv-chart',
  standalone: true,
  imports: [NgxEchartsDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card flex h-full flex-col rounded-xl p-5">
      <div class="mb-4 flex flex-wrap items-start justify-between gap-2 border-b border-[var(--card-border)] pb-3">
        <div>
          <h2 class="text-sm font-semibold text-[var(--foreground)]">GMV trend</h2>
          <p class="text-xs text-[var(--muted-foreground)]">Last 6 months · Gross Merchandise Value</p>
        </div>
        <div class="flex items-center gap-2">
          @if (kpis(); as k) {
            <span
              class="badge tabular-nums"
              [class]="k.gmvChangePercent >= 0 ? 'badge-success' : 'badge-error'"
            >
              {{ k.gmvChangePercent >= 0 ? '↑' : '↓' }} {{ absPercent(k.gmvChangePercent) }}% MoM
            </span>
          }
          <span class="font-mono text-[11px] text-[var(--muted-foreground)]">{{ updatedLabel() }}</span>
        </div>
      </div>
      <div echarts [options]="chartOptions()" class="h-[220px] w-full"></div>
    </div>
  `,
})
export class GmvChartComponent {
  private store = inject(Store);
  private themeService = inject(ThemeService);

  trend = this.store.selectSignal(selectGmvTrend);
  kpis = this.store.selectSignal(selectKpis);
  private loadedAt = this.store.selectSignal(selectAnalyticsLoadedAt);

  private clockTick = signal(Date.now());
  constructor() {
    interval(30_000)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.clockTick.set(Date.now()));
  }

  updatedLabel = computed(() => {
    const loadedAt = this.loadedAt();
    if (!loadedAt) return '';
    const minutes = Math.max(0, Math.round((this.clockTick() - new Date(loadedAt).getTime()) / 60_000));
    return minutes === 0 ? 'Updated just now' : `Updated ${minutes}m ago`;
  });

  absPercent(value: number): number {
    return Math.abs(value);
  }

  // Recomputes reactively whenever ThemeService.theme() flips between dark and light.
  chartOptions = computed<EChartsOption>(() => {
    const isDark = this.themeService.isDark();
    const axisColor = isDark ? '#243047' : '#e2e8f0';
    const splitColor = isDark ? '#1e293d' : '#e2e8f0';
    const labelColor = isDark ? '#94a3b8' : '#64748b';

    return {
      backgroundColor: 'transparent',
      grid: { left: 48, right: 16, top: 16, bottom: 26 },
      xAxis: {
        type: 'category',
        data: this.trend().map((p) => p.date),
        axisLine: { lineStyle: { color: axisColor } },
        axisLabel: { color: labelColor, fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        axisLine: { show: false },
        splitLine: { lineStyle: { color: splitColor } },
        axisLabel: {
          color: labelColor,
          fontSize: 11,
          formatter: (v: number) => `₦${(v / 1_000_000).toFixed(1)}M`,
        },
      },
      series: [
        {
          type: 'bar',
          data: this.trend().map((p) => p.value),
          barMaxWidth: 36,
          itemStyle: { color: '#2563eb', borderRadius: [4, 4, 0, 0] },
        },
      ],
      tooltip: {
        trigger: 'axis',
        backgroundColor: isDark ? '#131929' : '#ffffff',
        borderColor: axisColor,
        textStyle: { color: isDark ? '#f1f5f9' : '#0f172a', fontSize: 12 },
      },
    };
  });
}
