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

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-3 flex items-center justify-between">
      <h1 class="text-base font-medium text-gray-100">Transactions</h1>
      <div class="flex items-center gap-3 text-xs">
        <a routerLink="/payments/payouts" class="text-(--color-brand-600)">Payout queue</a>
        <a routerLink="/payments/refund" class="text-(--color-brand-600)">Issue refund</a>
        <button
          (click)="exportCsv()"
          class="rounded-md border border-(--color-surface-600) px-3 py-1.5 text-gray-300 hover:bg-(--color-surface-800)"
        >
          Export CSV
        </button>
      </div>
    </div>

    <div class="mb-4 grid grid-cols-2 gap-3">
      <div class="rounded-(--radius-card) border border-(--color-surface-700) bg-(--color-surface-800) p-4">
        <p class="text-xs text-gray-500">GMV this month</p>
        <p class="mt-1 text-xl font-semibold text-emerald-400">₦{{ +gmvSummary().gmvKobo / 100 | number }}</p>
      </div>
      <div class="rounded-(--radius-card) border border-(--color-surface-700) bg-(--color-surface-800) p-4">
        <p class="text-xs text-gray-500">Commission</p>
        <p class="mt-1 text-xl font-semibold text-(--color-brand-900)">₦{{ +gmvSummary().commissionKobo / 100 | number }}</p>
      </div>
    </div>

    @if (status() === 'loading') {
      <p class="text-xs text-gray-500">Loading...</p>
    } @else if (status() === 'error') {
      <p class="text-xs text-red-400">{{ error() }}</p>
    } @else if (transactions().length === 0) {
      <p class="text-xs text-gray-500">No transactions found.</p>
    } @else {
      <table class="w-full text-xs">
        <thead>
          <tr class="border-b border-(--color-surface-700) text-left text-gray-500">
            <th class="py-2 font-normal">Reference</th>
            <th class="font-normal">Gateway</th>
            <th class="font-normal">Amount</th>
            <th class="font-normal">Status</th>
            <th class="font-normal">Date</th>
          </tr>
        </thead>
        <tbody>
          @for (txn of transactions(); track txn.id) {
            <tr class="border-b border-(--color-surface-800)">
              <td class="py-2 font-mono text-[10px] text-gray-100">{{ txn.gatewayRef }}</td>
              <td class="text-gray-100">{{ txn.gateway }}</td>
              <td class="text-gray-100">₦{{ +txn.amountKobo / 100 | number }}</td>
              <td><span class="badge" [class]="statusClass(txn.status)">{{ txn.status }}</span></td>
              <td class="text-gray-500">{{ txn.paidAt | date: 'd MMM, HH:mm' }}</td>
            </tr>
          }
        </tbody>
      </table>
    }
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

  exportCsv(): void {
    this.paymentsService.exportTransactionsCsv();
  }

  statusClass(status: string): string {
    const map: Record<string, string> = {
      SUCCESSFUL: 'bg-green-100 text-green-700',
      FAILED: 'bg-red-100 text-red-700',
      PENDING: 'bg-amber-100 text-amber-700',
      REFUNDED: 'bg-gray-200 text-gray-700',
      PARTIAL_REFUNDED: 'bg-gray-200 text-gray-700',
    };
    return map[status] ?? '';
  }
}
