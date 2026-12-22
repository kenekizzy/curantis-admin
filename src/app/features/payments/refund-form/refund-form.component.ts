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
    <div class="fade-in space-y-5">
      <div class="surface-card flex flex-wrap items-center justify-between gap-3 rounded-xl px-5 py-3.5">
        <div class="flex items-center gap-1.5">
          <a
            routerLink="/payments"
            class="rounded-lg px-3 py-1.5 text-xs font-medium text-[var(--muted-foreground)] transition-colors hover:bg-[var(--content)] hover:text-[var(--foreground)]"
          >
            Transactions
          </a>
          <a
            routerLink="/payments/payouts"
            class="rounded-lg px-3 py-1.5 text-xs font-medium text-[var(--muted-foreground)] transition-colors hover:bg-[var(--content)] hover:text-[var(--foreground)]"
          >
            Payout queue
          </a>
          <span class="btn-primary rounded-lg px-3 py-1.5 text-xs font-medium">Issue refund</span>
        </div>
      </div>

      <div class="surface-card max-w-md rounded-xl p-5">
        <h2 class="mb-4 border-b border-[var(--card-border)] pb-3 text-sm font-semibold text-[var(--foreground)]">
          Manual escrow refund
        </h2>

        <label class="mb-1.5 block text-xs font-medium text-[var(--muted-foreground)]">Payment ID</label>
        <input
          [(ngModel)]="paymentId"
          placeholder="payment_..."
          class="input-field mb-4 w-full rounded-lg px-3 py-2 font-mono text-xs"
        />

        <label class="mb-1.5 block text-xs font-medium text-[var(--muted-foreground)]">Amount (₦)</label>
        <input
          [(ngModel)]="amountNaira"
          type="number"
          class="input-field mb-4 w-full rounded-lg px-3 py-2 text-xs tabular-nums"
        />

        <label class="mb-1.5 block text-xs font-medium text-[var(--muted-foreground)]">Reason</label>
        <select
          [(ngModel)]="reason"
          class="input-field mb-5 w-full rounded-lg px-3 py-2 text-xs"
        >
          <option value="dispute_resolution">Dispute resolution</option>
          <option value="worker_no_show">Worker no-show</option>
          <option value="cancellation">Cancellation</option>
          <option value="other">Other</option>
        </select>

        <button
          type="button"
          (click)="submit()"
          [disabled]="!paymentId().trim() || !amountNaira()"
          class="btn-danger focus-ring w-full rounded-lg py-2 text-xs font-semibold"
        >
          Issue refund
        </button>
      </div>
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
