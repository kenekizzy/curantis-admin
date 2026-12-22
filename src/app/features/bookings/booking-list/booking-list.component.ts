import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { BookingsActions } from '../store/bookings.actions';
import { selectBookingsError, selectBookingsList, selectBookingsStatus } from '../store/bookings.selectors';
import { StateMessageComponent } from '../../../shared/components/state-message/state-message.component';

@Component({
  selector: 'app-booking-list',
  standalone: true,
  imports: [DatePipe, DecimalPipe, StateMessageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fade-in space-y-5">
      <div class="surface-card flex flex-wrap items-center justify-between gap-3 rounded-xl p-4">
        <h1 class="text-sm font-semibold text-[var(--foreground)]">All Bookings</h1>
        <select
          (change)="onStatusFilter($event)"
          class="input-field rounded-lg px-3 py-1.5 text-xs"
        >
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="ACCEPTED">Accepted</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="IN_PROGRESS">In progress</option>
          <option value="DISPUTED">Disputed</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      @if (status() === 'loading') {
        <p class="text-xs text-[var(--muted-foreground)]">Loading...</p>
      } @else if (status() === 'error') {
        <app-state-message
          variant="error"
          title="Couldn't load bookings"
          message="The request failed unexpectedly. Check your connection and try again."
          [detail]="error()"
          (retry)="reload()"
        />
      } @else if (bookings().length === 0) {
        <app-state-message variant="empty" title="No bookings found" message="Try a different status filter." />
      } @else {
        <div class="surface-card overflow-hidden rounded-xl">
          <div class="overflow-x-auto">
            <table class="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead>
                <tr class="table-head-row">
                  <th class="px-4 py-3">Client</th>
                  <th class="px-4 py-3">Worker</th>
                  <th class="px-4 py-3">Service</th>
                  <th class="px-4 py-3">Status</th>
                  <th class="px-4 py-3">Scheduled</th>
                  <th class="px-4 py-3 text-right">Amount</th>
                  <th class="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                @for (booking of bookings(); track booking.id) {
                  <tr class="table-row">
                    <td class="px-4 py-3.5 font-medium text-[var(--foreground)]">{{ booking.clientName }}</td>
                    <td class="px-4 py-3.5 text-[var(--foreground)]">{{ booking.workerName }}</td>
                    <td class="px-4 py-3.5 text-[var(--muted-foreground)]">{{ booking.categoryName }}</td>
                    <td class="px-4 py-3.5">
                      <span class="badge" [class]="statusClass(booking.status)">{{ booking.status }}</span>
                    </td>
                    <td class="px-4 py-3.5 text-[var(--muted-foreground)]">{{ booking.scheduledStart | date: 'd MMM, HH:mm' }}</td>
                    <td class="px-4 py-3.5 text-right font-semibold tabular-nums text-[var(--foreground)]">
                      ₦{{ +booking.totalAmountKobo / 100 | number }}
                    </td>
                    <td class="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        (click)="viewBooking(booking.id)"
                        class="btn-secondary focus-ring rounded-md px-2.5 py-1 text-xs font-medium"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>
  `,
})
export class BookingListComponent implements OnInit {
  private store = inject(Store);
  private router = inject(Router);

  bookings = this.store.selectSignal(selectBookingsList);
  status = this.store.selectSignal(selectBookingsStatus);
  error = this.store.selectSignal(selectBookingsError);

  ngOnInit(): void {
    this.store.dispatch(BookingsActions.loadBookings());
  }

  reload(): void {
    this.store.dispatch(BookingsActions.loadBookings());
  }

  onStatusFilter(event: Event): void {
    const status = (event.target as HTMLSelectElement).value;
    this.store.dispatch(BookingsActions.setFilters({ filters: { status: status || undefined } }));
  }

  viewBooking(id: string): void {
    this.router.navigate(['/bookings', id]);
  }

  statusClass(status: string): string {
    const map: Record<string, string> = {
      PENDING: 'badge-warning',
      ACCEPTED: 'badge-primary',
      CONFIRMED: 'badge-primary',
      IN_PROGRESS: 'badge-primary',
      COMPLETED: 'badge-success',
      CANCELLED: 'badge-neutral',
      DISPUTED: 'badge-error',
    };
    return map[status] ?? 'badge-neutral';
  }
}
