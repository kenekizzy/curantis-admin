import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { PaymentsActions } from '../store/payments.actions';
import { selectPaymentsError, selectPaymentsStatus, selectPayoutsList } from '../store/payments.selectors';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-payouts',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink, ConfirmDialogComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-3 flex items-center justify-between">
      <h1 class="text-base font-medium text-gray-100">Payout queue</h1>
      <a routerLink="/payments" class="text-xs text-(--color-brand-600)">Transactions</a>
    </div>

    @if (status() === 'loading') {
      <p class="text-xs text-gray-500">Loading...</p>
    } @else if (status() === 'error') {
      <p class="text-xs text-red-400">{{ error() }}</p>
    } @else if (payouts().length === 0) {
      <p class="text-xs text-gray-500">No payouts in the queue.</p>
    } @else {
      <table class="w-full text-xs">
        <thead>
          <tr class="border-b border-(--color-surface-700) text-left text-gray-500">
            <th class="py-2 font-normal">Worker</th>
            <th class="font-normal">Amount</th>
            <th class="font-normal">Release at</th>
            <th class="font-normal">Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          @for (payout of payouts(); track payout.bookingId) {
            <tr class="border-b border-(--color-surface-800)">
              <td class="py-2 text-gray-100">{{ payout.workerName }}</td>
              <td class="text-emerald-400">₦{{ +payout.amountKobo / 100 | number }}</td>
              <td class="text-gray-500">{{ payout.releaseAt | date: 'd MMM, HH:mm' }}</td>
              <td><span class="badge" [class]="statusClass(payout.status)">{{ payout.status }}</span></td>
              <td>
                @if (payout.status === 'FAILED') {
                  <button (click)="release(payout.bookingId)" class="text-emerald-400">Retry</button>
                } @else if (payout.status === 'SCHEDULED') {
                  <button (click)="holdTarget.set(payout.bookingId)" class="text-gray-400">Hold</button>
                }
              </td>
            </tr>
          }
        </tbody>
      </table>
    }

    @if (holdTarget()) {
      <app-confirm-dialog
        title="Hold this payout?"
        description="The payout will be paused until manually released. Use this if you suspect fraud or there's an active concern."
        [requireReason]="true"
        (confirmed)="onHoldConfirmed($event)"
        (cancelled)="holdTarget.set(null)"
      />
    }
  `,
})
export class PayoutsComponent implements OnInit {
  private store = inject(Store);

  payouts = this.store.selectSignal(selectPayoutsList);
  status = this.store.selectSignal(selectPaymentsStatus);
  error = this.store.selectSignal(selectPaymentsError);
  holdTarget = signal<string | null>(null);

  ngOnInit(): void {
    this.store.dispatch(PaymentsActions.loadPayouts());
  }

  release(bookingId: string): void {
    this.store.dispatch(PaymentsActions.releasePayout({ bookingId }));
  }

  onHoldConfirmed(reason: string): void {
    this.store.dispatch(PaymentsActions.holdPayout({ bookingId: this.holdTarget()!, reason }));
    this.holdTarget.set(null);
  }

  statusClass(status: string): string {
    const map: Record<string, string> = {
      SCHEDULED: 'bg-blue-100 text-blue-700',
      FAILED: 'bg-red-100 text-red-700',
      RELEASED: 'bg-green-100 text-green-700',
    };
    return map[status] ?? '';
  }
}
