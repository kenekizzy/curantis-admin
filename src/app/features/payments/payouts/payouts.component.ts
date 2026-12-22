import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { PaymentsActions } from '../store/payments.actions';
import { selectPaymentsError, selectPaymentsStatus, selectPayoutsList } from '../store/payments.selectors';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { StateMessageComponent } from '../../../shared/components/state-message/state-message.component';

@Component({
  selector: 'app-payouts',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink, ConfirmDialogComponent, StateMessageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fade-in space-y-5">
      <div class="surface-card overflow-hidden rounded-xl">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-3.5">
          <div class="flex items-center gap-1.5">
            <a
              routerLink="/payments"
              class="rounded-lg px-3 py-1.5 text-xs font-medium text-[var(--muted-foreground)] transition-colors hover:bg-[var(--content)] hover:text-[var(--foreground)]"
            >
              Transactions
            </a>
            <span class="btn-primary rounded-lg px-3 py-1.5 text-xs font-medium">Payout queue</span>
            <a
              routerLink="/payments/refund"
              class="rounded-lg px-3 py-1.5 text-xs font-medium text-[var(--muted-foreground)] transition-colors hover:bg-[var(--content)] hover:text-[var(--foreground)]"
            >
              Issue refund
            </a>
          </div>
          <span class="font-mono text-xs text-[var(--muted-foreground)]">BullMQ Escrow Queue</span>
        </div>

        @if (status() === 'loading') {
          <p class="p-6 text-xs text-[var(--muted-foreground)]">Loading...</p>
        } @else if (status() === 'error') {
          <div class="p-4">
            <app-state-message
              variant="error"
              title="Couldn't load the payout queue"
              message="The request failed unexpectedly. Check your connection and try again."
              [detail]="error()"
              (retry)="reload()"
            />
          </div>
        } @else if (payouts().length === 0) {
          <div class="p-4">
            <app-state-message
              variant="empty"
              title="No payouts in the queue"
              message="Scheduled payouts will show up here."
            />
          </div>
        } @else {
          <div class="overflow-x-auto">
            <table class="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead>
                <tr class="table-head-row">
                  <th class="px-5 py-3">Worker</th>
                  <th class="px-5 py-3 text-right">Amount</th>
                  <th class="px-5 py-3">Release at</th>
                  <th class="px-5 py-3">Status</th>
                  <th class="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                @for (payout of payouts(); track payout.bookingId) {
                  <tr class="table-row">
                    <td class="px-5 py-3.5 font-medium text-[var(--foreground)]">{{ payout.workerName }}</td>
                    <td class="px-5 py-3.5 text-right font-semibold tabular-nums text-[var(--success)]">
                      ₦{{ +payout.amountKobo / 100 | number }}
                    </td>
                    <td class="px-5 py-3.5 text-[var(--muted-foreground)]">{{ payout.releaseAt | date: 'd MMM, HH:mm' }}</td>
                    <td class="px-5 py-3.5">
                      <span class="badge" [class]="statusClass(payout.status)">{{ payout.status }}</span>
                    </td>
                    <td class="px-5 py-3.5 text-right">
                      @if (payout.status === 'FAILED') {
                        <button
                          type="button"
                          (click)="release(payout.bookingId)"
                          class="btn-success focus-ring rounded-md px-2.5 py-1 text-xs font-semibold"
                        >
                          Retry
                        </button>
                      } @else if (payout.status === 'SCHEDULED') {
                        <button
                          type="button"
                          (click)="holdTarget.set(payout.bookingId)"
                          class="btn-secondary focus-ring rounded-md px-2.5 py-1 text-xs font-medium"
                        >
                          Hold
                        </button>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>

      @if (holdTarget()) {
        <app-confirm-dialog
          title="Hold this payout?"
          description="The payout will be paused until manually released. Use this if you suspect fraud or there's an active concern."
          [requireReason]="true"
          (confirmed)="onHoldConfirmed($event)"
          (cancelled)="holdTarget.set(null)"
        />
      }
    </div>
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

  reload(): void {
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
      SCHEDULED: 'badge-primary',
      FAILED: 'badge-error',
      RELEASED: 'badge-success',
    };
    return map[status] ?? 'badge-neutral';
  }
}
