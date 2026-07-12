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
    @if (booking(); as b) {
      <div class="max-w-lg rounded-(--radius-card) border border-(--color-surface-700) bg-(--color-surface-800) p-4">
        <h2 class="mb-2 text-xs font-semibold text-gray-300">Booking details</h2>
        <dl class="grid grid-cols-2 gap-y-2 text-xs">
          <dt class="text-gray-500">Client</dt>
          <dd class="text-gray-100">{{ b.clientName }}</dd>
          <dt class="text-gray-500">Worker</dt>
          <dd class="text-gray-100">{{ b.workerName }}</dd>
          <dt class="text-gray-500">Service</dt>
          <dd class="text-gray-100">{{ b.categoryName }}</dd>
          <dt class="text-gray-500">Status</dt>
          <dd class="text-gray-100">{{ b.status }}</dd>
          <dt class="text-gray-500">Scheduled</dt>
          <dd class="text-gray-100">{{ b.scheduledStart | date: 'd MMM y, HH:mm' }}</dd>
          <dt class="text-gray-500">Amount</dt>
          <dd class="text-gray-100">₦{{ +b.totalAmountKobo / 100 | number }}</dd>
        </dl>

        @if (!isTerminal(b.status)) {
          <ng-container *hasRole="['SUPER_ADMIN', 'SUPPORT_AGENT']">
            <div class="mt-4">
              <button (click)="confirmCancel.set(true)" class="rounded-md bg-red-100 px-3 py-1.5 text-xs text-red-700">
                Force cancel booking
              </button>
            </div>
          </ng-container>
        }
      </div>

      <div class="mt-4 max-w-lg rounded-(--radius-card) border border-(--color-surface-700) bg-(--color-surface-800) p-4">
        <h2 class="mb-2 text-xs font-semibold text-gray-300">Audit trail</h2>
        @if (logs().length === 0) {
          <p class="text-xs text-gray-500">No events recorded.</p>
        } @else {
          <div class="flex flex-col">
            @for (log of logs(); track log.createdAt) {
              <div class="border-b border-(--color-surface-800) py-1.5 text-[11px] last:border-0">
                <span class="text-gray-600">{{ log.createdAt | date: 'd MMM, HH:mm' }}</span>
                · <span class="text-gray-400">{{ log.eventType }}</span>
              </div>
            }
          </div>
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
      <p class="text-xs text-gray-500">Booking not found.</p>
    }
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
