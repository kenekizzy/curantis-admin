import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { PaymentsActions } from '../store/payments.actions';
import {
  selectGmvSummary,
  selectPaymentsError,
  selectPaymentsStatus,
  selectTransactionsList,
} from '../store/payments.selectors';
import { PaymentsService } from '../services/payments.service';
import { StateMessageComponent } from '../../../shared/components/state-message/state-message.component';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink, StateMessageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fade-in space-y-5">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div class="surface-card rounded-xl p-5 space-y-1.5">
          <p class="text-xs text-[var(--muted-foreground)]">GMV this month</p>
          <p class="text-2xl font-semibold tabular-nums text-[var(--success)]">
            ₦{{ +gmvSummary().gmvKobo / 100 | number }}
          </p>
        </div>
        <div class="surface-card rounded-xl p-5 space-y-1.5">
          <p class="text-xs text-[var(--muted-foreground)]">Platform Commission</p>
          <p class="text-2xl font-semibold tabular-nums text-[var(--primary)]">
            ₦{{ +gmvSummary().commissionKobo / 100 | number }}
          </p>
        </div>
      </div>

      <div class="surface-card overflow-hidden rounded-xl">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-3.5">
          <div class="flex items-center gap-1.5">
            <span class="btn-primary rounded-lg px-3 py-1.5 text-xs font-medium">Transactions</span>
            <a
              routerLink="/payments/payouts"
              class="rounded-lg px-3 py-1.5 text-xs font-medium text-[var(--muted-foreground)] transition-colors hover:bg-[var(--content)] hover:text-[var(--foreground)]"
            >
              Payout queue
            </a>
            <a
              routerLink="/payments/refund"
              class="rounded-lg px-3 py-1.5 text-xs font-medium text-[var(--muted-foreground)] transition-colors hover:bg-[var(--content)] hover:text-[var(--foreground)]"
            >
              Issue refund
            </a>
          </div>
          <button
            type="button"
            (click)="exportCsv()"
            class="btn-secondary focus-ring rounded-lg px-3 py-1.5 text-xs font-medium"
          >
            Export CSV
          </button>
        </div>

        @if (status() === 'loading') {
          <p class="p-6 text-xs text-[var(--muted-foreground)]">Loading...</p>
        } @else if (status() === 'error') {
          <div class="p-4">
            <app-state-message
              variant="error"
              title="Couldn't load transactions"
              message="The request failed unexpectedly. Check your connection and try again."
              [detail]="error()"
              (retry)="reload()"
            />
          </div>
        } @else if (transactions().length === 0) {
          <div class="p-4">
            <app-state-message
              variant="empty"
              title="No transactions found"
              message="Transactions will appear here once bookings are paid for."
            />
          </div>
        } @else {
          <div class="overflow-x-auto">
            <table class="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead>
                <tr class="table-head-row">
                  <th class="px-5 py-3">Reference</th>
                  <th class="px-5 py-3">Gateway</th>
                  <th class="px-5 py-3 text-right">Amount</th>
                  <th class="px-5 py-3">Status</th>
                  <th class="px-5 py-3 text-right">Date</th>
                </tr>
              </thead>
              <tbody>
                @for (txn of transactions(); track txn.id) {
                  <tr class="table-row">
                    <td class="px-5 py-3.5 font-mono text-[11px] font-medium text-[var(--foreground)]">
                      {{ txn.gatewayRef }}
                    </td>
                    <td class="px-5 py-3.5 text-[var(--foreground)]">{{ txn.gateway }}</td>
                    <td class="px-5 py-3.5 text-right font-semibold tabular-nums text-[var(--foreground)]">
                      ₦{{ +txn.amountKobo / 100 | number }}
                    </td>
                    <td class="px-5 py-3.5">
                      <span class="badge" [class]="statusClass(txn.status)">{{ txn.status }}</span>
                    </td>
                    <td class="px-5 py-3.5 text-right text-[var(--muted-foreground)]">
                      {{ txn.paidAt | date: 'd MMM, HH:mm' }}
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>
  `,
})
export class TransactionsComponent implements OnInit {
  private store = inject(Store);
  private paymentsService = inject(PaymentsService);

  transactions = this.store.selectSignal(selectTransactionsList);
  gmvSummary = this.store.selectSignal(selectGmvSummary);
  status = this.store.selectSignal(selectPaymentsStatus);
  error = this.store.selectSignal(selectPaymentsError);

  ngOnInit(): void {
    this.store.dispatch(PaymentsActions.loadTransactions());
  }

  reload(): void {
    this.store.dispatch(PaymentsActions.loadTransactions());
  }

  exportCsv(): void {
    this.paymentsService.exportTransactionsCsv();
  }

  statusClass(status: string): string {
    const map: Record<string, string> = {
      SUCCESSFUL: 'badge-success',
      FAILED: 'badge-error',
      PENDING: 'badge-warning',
      REFUNDED: 'badge-neutral',
      PARTIAL_REFUNDED: 'badge-neutral',
    };
    return map[status] ?? 'badge-neutral';
  }
}
