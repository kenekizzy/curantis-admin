import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { BookingsActions } from '../store/bookings.actions';
import { selectBookingsError, selectBookingsList, selectBookingsStatus } from '../store/bookings.selectors';

@Component({
  selector: 'app-booking-list',
  standalone: true,
  imports: [DatePipe, DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-3 flex items-center justify-between">
      <h1 class="text-base font-medium text-gray-100">Bookings</h1>
      <select
        (change)="onStatusFilter($event)"
        class="rounded-md border border-(--color-surface-600) bg-(--color-surface-800) px-2.5 py-1 text-xs text-gray-100"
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
      <p class="text-xs text-gray-500">Loading...</p>
    } @else if (status() === 'error') {
      <p class="text-xs text-red-400">{{ error() }}</p>
    } @else if (bookings().length === 0) {
      <p class="text-xs text-gray-500">No bookings found.</p>
    } @else {
      <table class="w-full text-xs">
        <thead>
          <tr class="border-b border-(--color-surface-700) text-left text-gray-500">
            <th class="py-2 font-normal">Client</th>
            <th class="font-normal">Worker</th>
            <th class="font-normal">Service</th>
            <th class="font-normal">Status</th>
            <th class="font-normal">Scheduled</th>
            <th class="font-normal">Amount</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          @for (booking of bookings(); track booking.id) {
            <tr class="border-b border-(--color-surface-800)">
              <td class="py-2 text-gray-100">{{ booking.clientName }}</td>
              <td class="text-gray-100">{{ booking.workerName }}</td>
              <td class="text-gray-500">{{ booking.categoryName }}</td>
              <td><span class="badge" [class]="statusClass(booking.status)">{{ booking.status }}</span></td>
              <td class="text-gray-500">{{ booking.scheduledStart | date: 'd MMM, HH:mm' }}</td>
              <td class="text-gray-100">₦{{ +booking.totalAmountKobo / 100 | number }}</td>
              <td><button (click)="viewBooking(booking.id)" class="text-(--color-brand-600)">View</button></td>
            </tr>
          }
        </tbody>
      </table>
    }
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

  onStatusFilter(event: Event): void {
    const status = (event.target as HTMLSelectElement).value;
    this.store.dispatch(BookingsActions.setFilters({ filters: { status: status || undefined } }));
  }

  viewBooking(id: string): void {
    this.router.navigate(['/bookings', id]);
  }

  statusClass(status: string): string {
    const map: Record<string, string> = {
      PENDING: 'bg-amber-100 text-amber-700',
      ACCEPTED: 'bg-blue-100 text-blue-700',
      CONFIRMED: 'bg-(--color-brand-100) text-(--color-brand-900)',
      IN_PROGRESS: 'bg-purple-100 text-purple-700',
      COMPLETED: 'bg-green-100 text-green-700',
      CANCELLED: 'bg-gray-200 text-gray-700',
      DISPUTED: 'bg-red-100 text-red-700',
    };
    return map[status] ?? '';
  }
}
