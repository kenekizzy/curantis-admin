import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectCurrentAdmin } from '../../core/auth/auth.selectors';
import { AnalyticsActions } from '../analytics/store/analytics.actions';
import { selectAnalyticsError, selectAnalyticsStatus, selectKpis } from '../analytics/store/analytics.selectors';
import { GmvChartComponent } from '../analytics/components/gmv-chart/gmv-chart.component';
import { BookingStatusChartComponent } from '../analytics/components/booking-status-chart/booking-status-chart.component';
import { BookingsActions } from '../bookings/store/bookings.actions';
import { selectBookingsList } from '../bookings/store/bookings.selectors';
import { DisputesActions } from '../disputes/store/disputes.actions';
import { selectDisputesList } from '../disputes/store/disputes.selectors';
import { StateMessageComponent } from '../../shared/components/state-message/state-message.component';

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'Super Admin',
  VERIFICATION_OFFICER: 'Verification Officer',
  SUPPORT_AGENT: 'Support Agent',
  FINANCE_OFFICER: 'Finance Officer',
};

const STATUS_BADGE_CLASS: Record<string, string> = {
  PENDING: 'badge-warning',
  ACCEPTED: 'badge-primary',
  CONFIRMED: 'badge-primary',
  IN_PROGRESS: 'badge-primary',
  COMPLETED: 'badge-success',
  CANCELLED: 'badge-neutral',
  DISPUTED: 'badge-error',
};

const DISPUTE_SLA_HOURS = 72;

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DecimalPipe, DatePipe, RouterLink, GmvChartComponent, BookingStatusChartComponent, StateMessageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fade-in space-y-6">
      <!-- Context Sub-header -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2 text-xs text-[var(--muted-foreground)]">
          <span class="font-medium text-[var(--foreground)]">{{ monthLabel }}</span>
          <span>·</span>
          <span class="badge badge-primary uppercase tracking-wide">{{ roleLabel() }}</span>
          <span>·</span>
          <span class="inline-flex items-center gap-1.5 text-[var(--success)]">
            <span class="h-2 w-2 rounded-full bg-[var(--success)]"></span>
            Live data
          </span>
        </div>

        <span class="badge badge-success px-3 py-1 text-xs">
          <span class="h-1.5 w-1.5 rounded-full bg-[var(--success)]"></span>
          All systems operational
        </span>
      </div>

      @if (status() === 'loading' && !kpis()) {
        <p class="text-xs text-[var(--muted-foreground)]">Loading dashboard metrics...</p>
      } @else if (status() === 'error' && !kpis()) {
        <app-state-message
          variant="error"
          title="Couldn't load the dashboard"
          message="The request failed unexpectedly. Check your connection and try again."
          [detail]="error()"
          (retry)="reload()"
        />
      } @else if (kpis()) {
        @let k = kpis()!;

        <!-- Primary KPI Strip -->
        <section class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Key platform metrics">
          <div class="surface-card rounded-xl p-5 space-y-2">
            <div class="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
              <span>GMV this month</span>
              <span class="badge tabular-nums" [class]="k.gmvChangePercent >= 0 ? 'badge-success' : 'badge-error'">
                {{ k.gmvChangePercent > 0 ? '+' : '' }}{{ k.gmvChangePercent }}%
              </span>
            </div>
            <div class="text-2xl font-semibold tracking-tight tabular-nums text-[var(--foreground)]">
              ₦{{ +k.gmvKobo / 100 | number }}
            </div>
            <div class="text-xs text-[var(--muted-foreground)]">Gross merchandise value vs. last month</div>
          </div>

          <a
            routerLink="/bookings"
            class="surface-card focus-ring block rounded-xl p-5 space-y-2 transition-colors hover:bg-[var(--content)]/40"
          >
            <div class="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
              <span>Active bookings</span>
              <span class="badge badge-primary">Live</span>
            </div>
            <div class="text-2xl font-semibold tracking-tight tabular-nums text-[var(--foreground)]">
              {{ k.activeBookings }}
            </div>
            <div class="text-xs text-[var(--muted-foreground)]">{{ k.inProgressNow }} in progress now</div>
          </a>

          <a
            routerLink="/verification"
            class="surface-card focus-ring block rounded-xl p-5 space-y-2 transition-colors hover:bg-[var(--content)]/40"
          >
            <div class="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
              <span>Verified workers</span>
              @if (k.pendingVerifications > 0) {
                <span class="badge badge-warning tabular-nums">{{ k.pendingVerifications }} pending</span>
              } @else {
                <span class="badge badge-success">Queue clear</span>
              }
            </div>
            <div class="text-2xl font-semibold tracking-tight tabular-nums text-[var(--foreground)]">
              {{ k.verifiedWorkers }}
            </div>
            <div class="text-xs text-[var(--muted-foreground)]">{{ k.pendingVerifications }} awaiting credential review</div>
          </a>

          <a
            routerLink="/disputes"
            class="surface-card focus-ring block rounded-xl p-5 space-y-2 transition-colors hover:bg-[var(--content)]/40"
            [style.border-color]="k.overdueDisputes > 0 ? 'color-mix(in srgb, var(--error) 55%, transparent)' : null"
          >
            <div class="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
              <span>Open disputes</span>
              @if (k.overdueDisputes > 0) {
                <span class="badge badge-error">Alert</span>
              } @else {
                <span class="badge badge-neutral">Within SLA</span>
              }
            </div>
            <div
              class="text-2xl font-semibold tracking-tight tabular-nums"
              [class]="k.overdueDisputes > 0 ? 'text-[var(--error)]' : 'text-[var(--foreground)]'"
            >
              {{ k.openDisputes }}
            </div>
            <div
              class="text-xs"
              [class]="k.overdueDisputes > 0 ? 'text-[var(--error)]' : 'text-[var(--muted-foreground)]'"
            >
              {{ k.overdueDisputes }} past 48hr SLA
            </div>
          </a>
        </section>

        <!-- Secondary Metrics Strip -->
        <section class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div class="surface-card rounded-xl p-4">
            <p class="text-xs text-[var(--muted-foreground)]">Booking completion rate</p>
            <p class="mt-1 text-lg font-semibold tabular-nums text-[var(--foreground)]">{{ k.bookingCompletionRate }}%</p>
          </div>
          <div class="surface-card rounded-xl p-4">
            <p class="text-xs text-[var(--muted-foreground)]">Average rating</p>
            <p class="mt-1 text-lg font-semibold tabular-nums text-[var(--warning)]">{{ k.averageRating }} / 5</p>
          </div>
          <div class="surface-card rounded-xl p-4">
            <p class="text-xs text-[var(--muted-foreground)]">Dispute rate</p>
            <p class="mt-1 text-lg font-semibold tabular-nums text-[var(--foreground)]">{{ k.disputeRate }}%</p>
          </div>
        </section>

        <!-- Analytics Row -->
        <section class="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div class="xl:col-span-2"><app-gmv-chart /></div>
          <app-booking-status-chart [bookings]="bookings()" />
        </section>

        <!-- Recent Bookings & Open Disputes -->
        <section class="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div class="surface-card overflow-hidden rounded-xl xl:col-span-2">
            <div class="flex items-center justify-between border-b border-[var(--card-border)] px-5 py-4">
              <div>
                <h2 class="text-sm font-semibold text-[var(--foreground)]">Recent bookings</h2>
                <p class="text-xs text-[var(--muted-foreground)]">Most recent {{ recentBookings().length }} records</p>
              </div>
              <a routerLink="/bookings" class="btn-secondary focus-ring rounded-md px-2.5 py-1 text-xs font-medium">
                View all →
              </a>
            </div>

            @if (recentBookings().length === 0) {
              <p class="py-10 text-center text-xs text-[var(--muted-foreground)]">No bookings loaded yet.</p>
            } @else {
              <div class="overflow-x-auto">
                <table class="w-full min-w-[640px] border-collapse text-left text-xs">
                  <thead>
                    <tr class="table-head-row">
                      <th class="px-4 py-3">Booking</th>
                      <th class="px-4 py-3">Client</th>
                      <th class="px-4 py-3">Caregiver</th>
                      <th class="px-4 py-3">Service</th>
                      <th class="px-4 py-3">Date</th>
                      <th class="px-4 py-3 text-right">Amount</th>
                      <th class="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (b of recentBookings(); track b.id) {
                      <tr class="table-row">
                        <td class="px-4 py-3 font-mono font-medium text-[var(--muted-foreground)]">#{{ shortId(b.id) }}</td>
                        <td class="px-4 py-3 font-medium text-[var(--foreground)]">{{ b.clientName }}</td>
                        <td class="px-4 py-3 text-[var(--foreground)]">{{ b.workerName }}</td>
                        <td class="px-4 py-3 text-[var(--muted-foreground)]">{{ b.categoryName }}</td>
                        <td class="px-4 py-3 text-[var(--muted-foreground)]">{{ b.scheduledStart | date: 'd MMM' }}</td>
                        <td class="px-4 py-3 text-right font-semibold tabular-nums text-[var(--foreground)]">
                          ₦{{ +b.totalAmountKobo / 100 | number }}
                        </td>
                        <td class="px-4 py-3">
                          <span class="badge" [class]="STATUS_BADGE_CLASS[b.status]">{{ b.status }}</span>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>

          <div class="surface-card rounded-xl p-5">
            <div class="mb-4 flex items-center justify-between border-b border-[var(--card-border)] pb-3">
              <div>
                <h2 class="text-sm font-semibold text-[var(--foreground)]">Open disputes</h2>
                <p class="text-xs text-[var(--muted-foreground)]">Oldest SLA windows first</p>
              </div>
              <a routerLink="/disputes" class="btn-secondary focus-ring rounded-md px-2.5 py-1 text-xs font-medium">
                View all →
              </a>
            </div>
            @if (recentDisputes().length === 0) {
              <p class="py-8 text-center text-xs text-[var(--muted-foreground)]">No open disputes.</p>
            } @else {
              <div class="space-y-3">
                @for (d of recentDisputes(); track d.id) {
                  <div class="surface-subtle rounded-lg p-3.5 space-y-1">
                    <div class="flex items-center justify-between gap-2 text-xs">
                      <span class="truncate font-medium text-[var(--foreground)]">{{ d.clientName }} vs {{ d.workerName }}</span>
                      <span
                        class="shrink-0 font-mono text-[11px] font-medium tabular-nums"
                        [class]="isOverdue(d.raisedAt) ? 'text-[var(--error)]' : 'text-[var(--muted-foreground)]'"
                      >
                        {{ hoursOpen(d.raisedAt) }}h {{ isOverdue(d.raisedAt) ? '· breached' : 'open' }}
                      </span>
                    </div>
                    <p class="text-xs tabular-nums text-[var(--muted-foreground)]">₦{{ +d.amountKobo / 100 | number }} held in escrow</p>
                  </div>
                }
              </div>
            }
          </div>
        </section>
      }
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  private store = inject(Store);
  private admin = this.store.selectSignal(selectCurrentAdmin);

  protected readonly STATUS_BADGE_CLASS = STATUS_BADGE_CLASS;

  kpis = this.store.selectSignal(selectKpis);
  status = this.store.selectSignal(selectAnalyticsStatus);
  error = this.store.selectSignal(selectAnalyticsError);
  bookings = this.store.selectSignal(selectBookingsList);
  disputes = this.store.selectSignal(selectDisputesList);
  monthLabel = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  roleLabel = computed(() => {
    const role = this.admin()?.adminRole;
    return role ? ROLE_LABELS[role] : '';
  });

  recentBookings = computed(() =>
    [...this.bookings()].sort((a, b) => +new Date(b.scheduledStart) - +new Date(a.scheduledStart)).slice(0, 6),
  );

  recentDisputes = computed(() =>
    [...this.disputes()].sort((a, b) => +new Date(a.raisedAt) - +new Date(b.raisedAt)).slice(0, 4),
  );

  ngOnInit(): void {
    this.store.dispatch(AnalyticsActions.loadDashboard());
    this.store.dispatch(BookingsActions.loadBookings());
    this.store.dispatch(DisputesActions.loadDisputes());
  }

  reload(): void {
    this.store.dispatch(AnalyticsActions.loadDashboard());
  }

  shortId(id: string): string {
    return id.slice(0, 8).toUpperCase();
  }

  hoursOpen(raisedAt: string): number {
    return Math.floor((Date.now() - new Date(raisedAt).getTime()) / (1000 * 60 * 60));
  }

  isOverdue(raisedAt: string): boolean {
    return this.hoursOpen(raisedAt) > DISPUTE_SLA_HOURS;
  }
}
