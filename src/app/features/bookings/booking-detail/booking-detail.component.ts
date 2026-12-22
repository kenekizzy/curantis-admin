import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { ActivatedRoute } from '@angular/router';
import { BookingsActions } from '../store/bookings.actions';
import { selectBookingLogs, selectSelectedBooking } from '../store/bookings.selectors';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { HasRoleDirective } from '../../../shared/directives/has-role.directive';

const TERMINAL_STATUSES = new Set(['CANCELLED', 'COMPLETED']);

@Component({
  selector: 'app-booking-detail',
  standalone: true,
  imports: [DatePipe, DecimalPipe, ConfirmDialogComponent, HasRoleDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fade-in max-w-xl space-y-5">
      @if (booking(); as b) {
        <div class="surface-card rounded-xl p-5">
          <h2 class="mb-4 border-b border-[var(--card-border)] pb-3 text-sm font-semibold text-[var(--foreground)]">
            Booking details
          </h2>
          <dl class="grid grid-cols-2 gap-y-2.5 text-xs">
            <dt class="text-[var(--muted-foreground)]">Client</dt>
            <dd class="font-medium text-[var(--foreground)]">{{ b.clientName }}</dd>
            <dt class="text-[var(--muted-foreground)]">Worker</dt>
            <dd class="font-medium text-[var(--foreground)]">{{ b.workerName }}</dd>
            <dt class="text-[var(--muted-foreground)]">Service</dt>
            <dd class="text-[var(--foreground)]">{{ b.categoryName }}</dd>
            <dt class="text-[var(--muted-foreground)]">Status</dt>
            <dd><span class="badge badge-primary">{{ b.status }}</span></dd>
            <dt class="text-[var(--muted-foreground)]">Scheduled</dt>
            <dd class="text-[var(--foreground)]">{{ b.scheduledStart | date: 'd MMM y, HH:mm' }}</dd>
            <dt class="text-[var(--muted-foreground)]">Amount</dt>
            <dd class="font-semibold tabular-nums text-[var(--foreground)]">₦{{ +b.totalAmountKobo / 100 | number }}</dd>
          </dl>

          @if (!isTerminal(b.status)) {
            <ng-container *hasRole="['SUPER_ADMIN', 'SUPPORT_AGENT']">
              <div class="mt-5 border-t border-[var(--card-border)] pt-4">
                <button
                  type="button"
                  (click)="confirmCancel.set(true)"
                  class="btn-danger focus-ring rounded-lg px-3.5 py-2 text-xs font-semibold"
                >
                  Force cancel booking
                </button>
              </div>
            </ng-container>
          }
        </div>

        <div class="surface-card rounded-xl p-5">
          <h2 class="mb-4 border-b border-[var(--card-border)] pb-3 text-sm font-semibold text-[var(--foreground)]">
            Audit trail
          </h2>
          @if (logs().length === 0) {
            <p class="text-xs text-[var(--muted-foreground)]">No events recorded.</p>
          } @else {
            <ol class="space-y-3 border-l-2 border-[var(--border)] pl-4">
              @for (log of logs(); track log.createdAt) {
                <li class="relative text-xs">
                  <span
                    class="absolute -left-[23px] top-1 h-2.5 w-2.5 rounded-full border-2 border-[var(--card)] bg-[var(--primary)]"
                  ></span>
                  <div class="font-medium text-[var(--foreground)]">{{ log.eventType }}</div>
                  <div class="font-mono text-[11px] text-[var(--muted-foreground)]">
                    {{ log.createdAt | date: 'd MMM, HH:mm' }}
                  </div>
                </li>
              }
            </ol>
          }
        </div>

        @if (confirmCancel()) {
          <app-confirm-dialog
            title="Force cancel this booking?"
            description="This will apply the standard cancellation refund policy automatically. This cannot be undone."
            [requireReason]="true"
            (confirmed)="onCancelConfirmed(b.id, $event)"
            (cancelled)="confirmCancel.set(false)"
          />
        }
      } @else {
        <p class="text-xs text-[var(--muted-foreground)]">Booking not found.</p>
      }
    </div>
  `,
})
export class BookingDetailComponent implements OnInit {
  private store = inject(Store);
  private route = inject(ActivatedRoute);

  booking = this.store.selectSignal(selectSelectedBooking);
  logs = this.store.selectSignal(selectBookingLogs);

  confirmCancel = signal(false);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.store.dispatch(BookingsActions.loadBookingDetail({ id }));
  }

  isTerminal(status: string): boolean {
    return TERMINAL_STATUSES.has(status);
  }

  onCancelConfirmed(id: string, reason: string): void {
    this.store.dispatch(BookingsActions.forceCancel({ id, reason }));
    this.confirmCancel.set(false);
  }
}
