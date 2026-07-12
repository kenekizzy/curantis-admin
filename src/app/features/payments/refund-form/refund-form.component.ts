import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { PaymentsActions } from '../store/payments.actions';

@Component({
  selector: 'app-refund-form',
  standalone: true,
  imports: [FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-3 flex items-center justify-between">
      <h1 class="text-base font-medium text-gray-100">Issue refund</h1>
      <a routerLink="/payments" class="text-xs text-(--color-brand-600)">Transactions</a>
    </div>

    <div class="max-w-sm rounded-(--radius-card) border border-(--color-surface-700) bg-(--color-surface-800) p-4">
      <label class="mb-1 block text-xs text-gray-500">Payment ID</label>
      <input
        [(ngModel)]="paymentId"
        placeholder="payment_..."
        class="mb-3 w-full rounded-md border border-(--color-surface-600) bg-(--color-surface-900) px-2.5 py-1.5 text-xs text-gray-100"
      />

      <label class="mb-1 block text-xs text-gray-500">Amount (₦)</label>
      <input
        [(ngModel)]="amountNaira"
        type="number"
        class="mb-3 w-full rounded-md border border-(--color-surface-600) bg-(--color-surface-900) px-2.5 py-1.5 text-xs text-gray-100"
      />

      <label class="mb-1 block text-xs text-gray-500">Reason</label>
      <select
        [(ngModel)]="reason"
        class="mb-4 w-full rounded-md border border-(--color-surface-600) bg-(--color-surface-900) px-2.5 py-1.5 text-xs text-gray-100"
      >
        <option value="dispute_resolution">Dispute resolution</option>
        <option value="worker_no_show">Worker no-show</option>
        <option value="cancellation">Cancellation</option>
        <option value="other">Other</option>
      </select>

      <button
        (click)="submit()"
        [disabled]="!paymentId().trim() || !amountNaira()"
        class="w-full rounded-md bg-red-100 py-1.5 text-xs font-medium text-red-700 disabled:opacity-40"
      >
        Issue refund
      </button>
    </div>
  `,
})
export class RefundFormComponent {
  private store = inject(Store);

  paymentId = signal('');
  amountNaira = signal<number | null>(null);
  reason = signal('dispute_resolution');

  submit(): void {
    if (!this.paymentId().trim() || !this.amountNaira()) return;

    // Naira -> kobo conversion happens exactly here, right before dispatch — nowhere else.
    const amountKobo = String(this.amountNaira()! * 100);
    this.store.dispatch(
      PaymentsActions.issueRefund({
        paymentId: this.paymentId().trim(),
        amountKobo,
        reason: this.reason(),
      }),
    );
  }
}
