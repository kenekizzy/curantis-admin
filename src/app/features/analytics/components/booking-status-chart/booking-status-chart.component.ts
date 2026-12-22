import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { NgxEchartsDirective } from 'ngx-echarts';
import type { EChartsOption } from 'echarts';
import { AdminBooking, BookingStatus } from '../../../bookings/store/bookings.state';
import { ThemeService } from '../../../../core/services/theme.service';

const STATUS_COLORS: Record<BookingStatus, string> = {
  COMPLETED: '#10b981',
  IN_PROGRESS: '#2563eb',
  CONFIRMED: '#3b82f6',
  PENDING: '#f59e0b',
  ACCEPTED: '#14b8a6',
  CANCELLED: '#64748b',
  DISPUTED: '#ef4444',
};

const STATUS_LABELS: Record<BookingStatus, string> = {
  COMPLETED: 'Completed',
  IN_PROGRESS: 'In Progress',
  CONFIRMED: 'Confirmed',
  PENDING: 'Pending',
  ACCEPTED: 'Accepted',
  CANCELLED: 'Cancelled',
  DISPUTED: 'Disputed',
};

interface StatusSlice {
  status: BookingStatus;
  label: string;
  color: string;
  count: number;
}

@Component({
  selector: 'app-booking-status-chart',
  standalone: true,
  imports: [NgxEchartsDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card flex h-full flex-col rounded-xl p-5">
      <div class="mb-4 border-b border-[var(--card-border)] pb-3">
        <h2 class="text-sm font-semibold text-[var(--foreground)]">Booking status</h2>
        <p class="text-xs text-[var(--muted-foreground)]">Last {{ bookings().length }} bookings</p>
      </div>

      @if (bookings().length === 0) {
        <p class="py-10 text-center text-xs text-[var(--muted-foreground)]">No bookings loaded yet.</p>
      } @else {
        <div echarts [options]="chartOptions()" class="mx-auto h-[160px] w-[160px]"></div>

        <div class="mt-4 flex flex-col gap-2">
          @for (slice of slices(); track slice.status) {
            <div class="flex items-center justify-between text-xs">
              <span class="flex items-center gap-2 text-[var(--muted-foreground)]">
                <span class="h-2.5 w-2.5 rounded-sm" [style.background]="slice.color"></span>
                {{ slice.label }}
              </span>
              <span class="font-mono font-medium tabular-nums text-[var(--foreground)]">{{ slice.count }}</span>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class BookingStatusChartComponent {
  private themeService = inject(ThemeService);

  bookings = input.required<AdminBooking[]>();

  total = computed(() => this.bookings().length);

  slices = computed<StatusSlice[]>(() => {
    const counts = new Map<BookingStatus, number>();
    for (const booking of this.bookings()) {
      counts.set(booking.status, (counts.get(booking.status) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([status, count]) => ({ status, count, label: STATUS_LABELS[status], color: STATUS_COLORS[status] }))
      .sort((a, b) => b.count - a.count);
  });

  chartOptions = computed<EChartsOption>(() => {
    const isDark = this.themeService.isDark();
    return {
      backgroundColor: 'transparent',
      series: [
        {
          type: 'pie',
          radius: ['62%', '85%'],
          avoidLabelOverlap: false,
          label: { show: false },
          labelLine: { show: false },
          emphasis: { scale: false },
          data: this.slices().map((s) => ({ name: s.label, value: s.count, itemStyle: { color: s.color } })),
        },
      ],
      graphic: [
        {
          type: 'text',
          left: 'center',
          top: 'center',
          style: {
            text: `${this.total()}\nTOTAL`,
            textAlign: 'center',
            fill: isDark ? '#f1f5f9' : '#0f172a',
            fontSize: 18,
            fontWeight: 'bold',
            lineHeight: 22,
          },
        },
      ],
      tooltip: {
        trigger: 'item',
        backgroundColor: isDark ? '#131929' : '#ffffff',
        borderColor: isDark ? '#243047' : '#e2e8f0',
        textStyle: { color: isDark ? '#f1f5f9' : '#0f172a', fontSize: 12 },
      },
    };
  });
}
