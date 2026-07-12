import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectCurrentAdmin } from '../../core/auth/auth.selectors';

interface KpiCard {
  readonly label: string;
  readonly value: string;
  readonly hint: string;
  readonly valueClass: string;
}

interface QueueAlert {
  readonly icon: string;
  readonly label: string;
  readonly detail: string;
  readonly severity: 'high' | 'medium';
}

interface ActivityItem {
  readonly time: string;
  readonly text: string;
}

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'Super Admin',
  VERIFICATION_OFFICER: 'Verification Officer',
  SUPPORT_AGENT: 'Support Agent',
  FINANCE_OFFICER: 'Finance Officer',
};

// Illustrative figures — real KPIs, chart data, and queue alerts land as bookings/disputes/reports/payments ship in later phases.
const KPI_CARDS: readonly KpiCard[] = [
  { label: 'GMV this month', value: '₦7.4M', hint: '+18% vs last month', valueClass: 'text-emerald-400' },
  { label: 'Active bookings', value: '142', hint: '12 in progress now', valueClass: 'text-gray-100' },
  { label: 'Verified workers', value: '38', hint: '48 pending review', valueClass: 'text-gray-100' },
  { label: 'Open disputes', value: '7', hint: '3 past 48hr SLA', valueClass: 'text-(--color-brand-900)' },
];

const CHART_HEIGHTS = [38, 52, 66, 46, 74, 60];

const QUEUE_ALERTS: readonly QueueAlert[] = [
  { icon: '✅', label: 'Verification queue', detail: '48 pending', severity: 'medium' },
  { icon: '⚖️', label: 'Disputes', detail: '3 overdue', severity: 'high' },
  { icon: '🚨', label: 'Reports', detail: '1 safeguarding', severity: 'high' },
];

const RECENT_ACTIVITY: readonly ActivityItem[] = [
  { time: '2m ago', text: 'Worker HW-082 verified' },
  { time: '14m ago', text: 'Dispute BK-441 resolved' },
  { time: '31m ago', text: 'Refund ₦18,000 issued' },
  { time: '1hr ago', text: 'Report flagged — safeguarding' },
];

@Component({
  selector: 'app-dashboard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="text-lg font-semibold text-gray-100">Platform overview</h1>
    <p class="mt-1 text-xs text-gray-500">{{ monthLabel }} · {{ roleLabel() }}</p>

    <div class="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
      @for (card of kpiCards; track card.label) {
        <div class="rounded-(--radius-card) border border-(--color-surface-700) bg-(--color-surface-800) p-4">
          <p class="text-xs text-gray-500">{{ card.label }}</p>
          <p class="mt-1 text-xl font-semibold" [class]="card.valueClass">{{ card.value }}</p>
          <p class="mt-0.5 text-[11px] text-gray-500">{{ card.hint }}</p>
        </div>
      }
    </div>

    <div class="mt-4 rounded-(--radius-card) border border-(--color-surface-700) bg-(--color-surface-800) p-4">
      <div class="flex h-32 items-end gap-2">
        @for (height of chartHeights; track $index) {
          <div
            class="flex-1 rounded-t-sm bg-(--color-brand-900)"
            [style.height.%]="height"
            [style.opacity]="0.55 + (height / 200)"
          ></div>
        }
      </div>
    </div>

    <div class="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div class="rounded-(--radius-card) border border-(--color-surface-700) bg-(--color-surface-800) p-4">
        <h2 class="mb-2 text-xs font-semibold text-gray-300">Queue alerts</h2>
        <div class="flex flex-col gap-2">
          @for (alert of queueAlerts; track alert.label) {
            <div
              class="flex items-center justify-between rounded-md px-3 py-2 text-xs"
              [class]="alert.severity === 'high' ? 'bg-(--color-brand-100) text-(--color-brand-900)' : 'bg-(--color-surface-700) text-gray-200'"
            >
              <span class="flex items-center gap-2 font-medium">{{ alert.icon }} {{ alert.label }}</span>
              <span class="font-semibold">{{ alert.detail }}</span>
            </div>
          }
        </div>
      </div>

      <div class="rounded-(--radius-card) border border-(--color-surface-700) bg-(--color-surface-800) p-4">
        <h2 class="mb-2 text-xs font-semibold text-gray-300">Recent activity</h2>
        <div class="flex flex-col gap-2 text-xs">
          @for (item of recentActivity; track item.text) {
            <p class="text-gray-400"><span class="text-gray-600">{{ item.time }}</span> · {{ item.text }}</p>
          }
        </div>
      </div>
    </div>
  `,
})
export class DashboardComponent {
  private store = inject(Store);
  private admin = this.store.selectSignal(selectCurrentAdmin);

  protected readonly kpiCards = KPI_CARDS;
  protected readonly chartHeights = CHART_HEIGHTS;
  protected readonly queueAlerts = QUEUE_ALERTS;
  protected readonly recentActivity = RECENT_ACTIVITY;
  protected readonly monthLabel = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  protected roleLabel = computed(() => {
    const role = this.admin()?.adminRole;
    return role ? ROLE_LABELS[role] : '';
  });
}
