# Admin Phase 5 — Payments & Payouts

> Transaction monitoring · Payout queue · Manual release · Refund issuance
> **Estimated time:** ~2-3 days · Finance Officer territory

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — Payments Feature Store](#-step-1--payments-feature-store)
- [Step 2 — Transaction Monitoring Table](#-step-2--transaction-monitoring-table)
- [Step 3 — Payout Queue & Manual Release](#-step-3--payout-queue--manual-release)
- [Step 4 — Refund Issuance](#-step-4--refund-issuance)
- [Step 5 — CSV Export](#-step-5--csv-export)
- [API Reference](#-api-reference)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

This phase is gated almost entirely behind the `FINANCE_OFFICER` and `SUPER_ADMIN` sub-roles from backend Phase 8. By the end, the finance team can see every transaction flowing through the platform, monitor the payout queue (the same BullMQ-driven escrow release from backend Phase 6), manually trigger or hold a payout when something looks wrong, and issue refunds — all with full audit logging.

---

## 🗂️ Step 1 — Payments Feature Store

```typescript
// src/app/features/payments/store/payments.state.ts
export interface AdminTransaction {
  id: string;
  bookingId: string;
  amountKobo: string;
  gateway: 'PAYSTACK' | 'FLUTTERWAVE';
  gatewayRef: string;
  status: 'PENDING' | 'SUCCESSFUL' | 'FAILED' | 'REFUNDED' | 'PARTIAL_REFUNDED';
  paidAt: string | null;
}

export interface PayoutQueueItem {
  bookingId: string;
  workerName: string;
  amountKobo: string;
  releaseAt: string;
  status: 'SCHEDULED' | 'FAILED' | 'RELEASED';
}

export interface PaymentsState {
  transactions: AdminTransaction[];
  payouts: PayoutQueueItem[];
  gmvSummary: { gmvKobo: string; commissionKobo: string };
  status: 'idle' | 'loading' | 'success' | 'error';
}
```

```typescript
// src/app/features/payments/store/payments.actions.ts
import { createActionGroup, props, emptyProps } from '@ngrx/store';
import { AdminTransaction, PayoutQueueItem } from './payments.state';

export const PaymentsActions = createActionGroup({
  source: 'Payments',
  events: {
    'Load Transactions': emptyProps(),
    'Load Transactions Success': props<{ items: AdminTransaction[] }>(),
    'Load Payouts': emptyProps(),
    'Load Payouts Success': props<{ items: PayoutQueueItem[] }>(),
    'Release Payout': props<{ bookingId: string }>(),
    'Release Payout Success': props<{ bookingId: string }>(),
    'Hold Payout': props<{ bookingId: string; reason: string }>(),
    'Hold Payout Success': props<{ bookingId: string }>(),
    'Issue Refund': props<{ paymentId: string; amountKobo: string; reason: string }>(),
    'Issue Refund Success': props<{ paymentId: string }>(),
    'Issue Refund Failure': props<{ error: string }>(),
  },
});
```

```typescript
// src/app/features/payments/store/payments.effects.ts
import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { PaymentsActions } from './payments.actions';
import { PaymentsService } from '../services/payments.service';
import { ToastService } from '../../../core/services/toast.service';

@Injectable()
export class PaymentsEffects {
  private actions$ = inject(Actions);
  private paymentsService = inject(PaymentsService);
  private toast = inject(ToastService);

  loadTransactions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PaymentsActions.loadTransactions),
      switchMap(() =>
        this.paymentsService.listTransactions().pipe(
          map((res) => PaymentsActions.loadTransactionsSuccess({ items: res.data })),
        ),
      ),
    ),
  );

  loadPayouts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PaymentsActions.loadPayouts),
      switchMap(() =>
        this.paymentsService.listPayouts().pipe(
          map((res) => PaymentsActions.loadPayoutsSuccess({ items: res.data })),
        ),
      ),
    ),
  );

  releasePayout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PaymentsActions.releasePayout),
      switchMap(({ bookingId }) =>
        this.paymentsService.releasePayout(bookingId).pipe(
          map(() => PaymentsActions.releasePayoutSuccess({ bookingId })),
        ),
      ),
    ),
  );

  releasePayoutSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PaymentsActions.releasePayoutSuccess),
      tap(() => this.toast.success('Payout released')),
      map(() => PaymentsActions.loadPayouts()),
    ),
  );

  issueRefund$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PaymentsActions.issueRefund),
      switchMap(({ paymentId, amountKobo, reason }) =>
        this.paymentsService.issueRefund(paymentId, amountKobo, reason).pipe(
          map(() => PaymentsActions.issueRefundSuccess({ paymentId })),
          catchError((err) => of(PaymentsActions.issueRefundFailure({ error: err.error?.error?.message ?? 'Refund failed' }))),
        ),
      ),
    ),
  );

  issueRefundSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PaymentsActions.issueRefundSuccess),
      tap(() => this.toast.success('Refund issued')),
      map(() => PaymentsActions.loadTransactions()),
    ),
  );
}
```

---

## 💳 Step 2 — Transaction Monitoring Table

```typescript
// src/app/features/payments/transactions/transactions.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { PaymentsActions } from '../store/payments.actions';
import { selectTransactionsList, selectGmvSummary } from '../store/payments.selectors';

@Component({
  selector: 'app-transactions',
  standalone: true,
  template: `
    <div class="mb-3 grid grid-cols-2 gap-2">
      <div class="rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
        <p class="text-[10px] text-[--color-text-secondary]">GMV this month</p>
        <p class="text-lg font-medium text-green-400">₦{{ +(gmvSummary().gmvKobo ?? 0) / 100 | number }}</p>
      </div>
      <div class="rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
        <p class="text-[10px] text-[--color-text-secondary]">Commission</p>
        <p class="text-lg font-medium text-[--color-admin]">₦{{ +(gmvSummary().commissionKobo ?? 0) / 100 | number }}</p>
      </div>
    </div>

    <table class="w-full text-xs">
      <thead>
        <tr class="border-b border-[--color-border-tertiary] text-left text-[--color-text-secondary]">
          <th class="py-2">Reference</th><th>Gateway</th><th>Amount</th><th>Status</th><th>Date</th>
        </tr>
      </thead>
      <tbody>
        @for (txn of transactions(); track txn.id) {
          <tr class="border-b border-[--color-border-tertiary]">
            <td class="py-2 font-mono text-[10px]">{{ txn.gatewayRef }}</td>
            <td>{{ txn.gateway }}</td>
            <td>₦{{ +txn.amountKobo / 100 | number }}</td>
            <td><span class="rounded-full px-2 py-0.5 text-[10px]" [class]="statusClass(txn.status)">{{ txn.status }}</span></td>
            <td class="text-[--color-text-secondary]">{{ txn.paidAt | date: 'd MMM, HH:mm' }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class TransactionsComponent implements OnInit {
  private store = inject(Store);

  transactions = this.store.selectSignal(selectTransactionsList);
  gmvSummary = this.store.selectSignal(selectGmvSummary);

  ngOnInit() {
    this.store.dispatch(PaymentsActions.loadTransactions());
  }

  statusClass(status: string): string {
    const map: Record<string, string> = {
      SUCCESSFUL: 'bg-green-900/30 text-green-400',
      FAILED: 'bg-red-900/30 text-red-400',
      PENDING: 'bg-amber-900/30 text-amber-400',
      REFUNDED: 'bg-[--color-background-tertiary] text-[--color-text-secondary]',
    };
    return map[status] ?? '';
  }
}
```

> ⚠️ **Amount values arrive from the backend as strings, not numbers.** The `BigIntSerializerInterceptor` from backend Phase 1 converts every `BigInt` field to a string in the JSON response. Always parse with `+txn.amountKobo` or `Number(txn.amountKobo)` before dividing by 100 for display — treating the string as a number directly (e.g. in a template binding without conversion) will concatenate rather than calculate.

---

## ⏳ Step 3 — Payout Queue & Manual Release

```typescript
// src/app/features/payments/payouts/payouts.component.ts
import { Component, inject, OnInit, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { PaymentsActions } from '../store/payments.actions';
import { selectPayoutsList } from '../store/payments.selectors';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-payouts',
  standalone: true,
  imports: [ConfirmDialogComponent],
  template: `
    <h1 class="mb-3 text-base font-medium">Payout queue</h1>
    <table class="w-full text-xs">
      <thead>
        <tr class="border-b border-[--color-border-tertiary] text-left text-[--color-text-secondary]">
          <th class="py-2">Worker</th><th>Amount</th><th>Release at</th><th>Status</th><th></th>
        </tr>
      </thead>
      <tbody>
        @for (payout of payouts(); track payout.bookingId) {
          <tr class="border-b border-[--color-border-tertiary]">
            <td class="py-2">{{ payout.workerName }}</td>
            <td class="text-green-400">₦{{ +payout.amountKobo / 100 | number }}</td>
            <td class="text-[--color-text-secondary]">{{ payout.releaseAt | date: 'd MMM, HH:mm' }}</td>
            <td><span class="rounded-full px-2 py-0.5 text-[10px]" [class]="statusClass(payout.status)">{{ payout.status }}</span></td>
            <td>
              @if (payout.status === 'FAILED') {
                <button (click)="release(payout.bookingId)" class="text-green-400">Retry</button>
              } @else {
                <button (click)="holdTarget.set(payout.bookingId)" class="text-[--color-text-secondary]">Hold</button>
              }
            </td>
          </tr>
        }
      </tbody>
    </table>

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
  holdTarget = signal<string | null>(null);

  ngOnInit() {
    this.store.dispatch(PaymentsActions.loadPayouts());
  }

  release(bookingId: string) {
    this.store.dispatch(PaymentsActions.releasePayout({ bookingId }));
  }

  onHoldConfirmed(reason: string) {
    this.store.dispatch(PaymentsActions.holdPayout({ bookingId: this.holdTarget()!, reason }));
    this.holdTarget.set(null);
  }
}
```

> ⚠️ **"Retry" only appears for `FAILED` payouts, not `SCHEDULED` ones.** A scheduled payout is already correctly queued in BullMQ with its 24-hour delay from backend Phase 6 — manually "releasing" it early defeats the entire purpose of the escrow hold period and should not be a casually available action. Reserve manual release for genuinely stuck or failed payouts only.

---

## 💸 Step 4 — Refund Issuance

```typescript
// src/app/features/payments/refund-form/refund-form.component.ts
import { Component, inject, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { FormsModule } from '@angular/forms';
import { PaymentsActions } from '../store/payments.actions';

@Component({
  selector: 'app-refund-form',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="rounded-[--radius-card] border border-[--color-border-tertiary] p-4">
      <h2 class="mb-3 text-sm font-medium">Issue refund</h2>

      <label class="mb-1 block text-xs text-[--color-text-secondary]">Payment ID</label>
      <input [(ngModel)]="paymentId" placeholder="payment_..."
             class="mb-3 w-full rounded-md border border-[--color-border-secondary] bg-[--color-background-tertiary] px-2.5 py-1.5 text-xs" />

      <label class="mb-1 block text-xs text-[--color-text-secondary]">Amount (₦)</label>
      <input [(ngModel)]="amountNaira" type="number"
             class="mb-3 w-full rounded-md border border-[--color-border-secondary] bg-[--color-background-tertiary] px-2.5 py-1.5 text-xs" />

      <label class="mb-1 block text-xs text-[--color-text-secondary]">Reason</label>
      <select [(ngModel)]="reason" class="mb-4 w-full rounded-md border border-[--color-border-secondary] bg-[--color-background-tertiary] px-2.5 py-1.5 text-xs">
        <option value="dispute_resolution">Dispute resolution</option>
        <option value="worker_no_show">Worker no-show</option>
        <option value="cancellation">Cancellation</option>
        <option value="other">Other</option>
      </select>

      <button (click)="submit()" [disabled]="!paymentId() || !amountNaira()"
              class="w-full rounded-md bg-red-900/30 py-1.5 text-xs text-red-400 disabled:opacity-40">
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

  submit() {
    const amountKobo = String(this.amountNaira()! * 100);
    this.store.dispatch(PaymentsActions.issueRefund({
      paymentId: this.paymentId(),
      amountKobo,
      reason: this.reason(),
    }));
  }
}
```

> ⚠️ **Convert Naira to kobo with `* 100` right before dispatch, identically to the pattern in the worker frontend's profile rate input.** Keep this conversion in exactly one place per form to avoid the kind of off-by-100 bug that's easy to introduce if the conversion happens in multiple spots inconsistently.

> ⚠️ **The backend's `issueRefund` service from Phase 6 already validates `amountKobo` doesn't exceed the original payment** — this frontend form doesn't need to duplicate that check, but it should surface the backend's rejection message clearly via the `issueRefundFailure` action and toast, rather than failing silently.

---

## 📤 Step 5 — CSV Export

```typescript
// src/app/features/payments/services/payments.service.ts (addition)
exportTransactionsCsv(filters: Record<string, unknown>) {
  const params = new URLSearchParams(filters as Record<string, string>).toString();
  window.open(`${environment.apiUrl}/admin/payments/export?${params}`, '_blank');
}
```

```html
<!-- transactions.component.html (addition) -->
<button (click)="exportCsv()" class="rounded-md border border-[--color-border-secondary] px-3 py-1.5 text-xs">
  Export CSV
</button>
```

> ⚠️ **CSV export opens a new tab rather than using an XHR + blob download.** Since the export endpoint requires the same JWT auth as everything else, and `window.open` won't carry the Authorization header, the backend export route needs to additionally accept the access token as a signed query parameter with a short expiry — purely for this download use case. Document this as a deliberate exception to the "always use Authorization header" rule, scoped narrowly to file downloads.

---

## 📡 API Reference

| Method | Endpoint | Admin sub-role | Purpose |
|---|---|---|---|
| GET | `/admin/payments` | SUPER_ADMIN, FINANCE_OFFICER | All transactions |
| GET | `/admin/payments/export` | SUPER_ADMIN, FINANCE_OFFICER | CSV export |
| POST | `/admin/payments/:id/refund` | SUPER_ADMIN, FINANCE_OFFICER | Issue refund |
| GET | `/admin/payouts` | SUPER_ADMIN, FINANCE_OFFICER | Payout queue |
| PATCH | `/admin/payouts/:id/release` | SUPER_ADMIN, FINANCE_OFFICER | Manual payout trigger |
| PATCH | `/admin/payouts/:id/hold` | SUPER_ADMIN, FINANCE_OFFICER | Hold a scheduled payout |

---

## ✅ Verification Checklist

- [ ] GMV and commission summary cards display correctly converted Naira amounts
- [ ] A `VERIFICATION_OFFICER` or `SUPPORT_AGENT` admin cannot reach `/payments` at all (redirected to `/unauthorized` by the route guard from Admin Phase 2)
- [ ] Transaction table correctly badges each status with the right colour
- [ ] "Retry" only appears on `FAILED` payouts, never `SCHEDULED` ones
- [ ] Holding a payout requires a reason and updates the payout's status after confirmation
- [ ] Refund form rejects submission with an empty payment ID or amount
- [ ] Submitting a refund amount greater than the original payment surfaces the backend's rejection message via toast, not a silent failure
- [ ] CSV export downloads a file with the currently applied filters respected

---

## ⚠️ Common Pitfalls

> **Pitfall: forgetting kobo-to-Naira string parsing on a newly added field.**
> Every time a new monetary field is added to any component in this phase (or any future phase), the `+value / 100` pattern must be applied. It's easy to copy a table row template and forget this conversion on a new column — visually the bug looks like "amounts are showing as 50000 instead of 500" which is an easy tell if you see it.

> **Pitfall: assuming `window.open` carries cookies or headers automatically.**
> It carries cookies (so the HttpOnly refresh cookie technically goes along), but never custom headers like `Authorization: Bearer`. Any download-triggering action needs either a signed query-param token or a same-origin cookie-based auth check on that specific route — don't assume your interceptor pattern applies to `window.open` calls.

---

## ➡️ Next Phase

Move to **Admin Phase 6 — Reviews & Reports**, which is accessible to all admin sub-roles unlike this finance-gated phase.

---

## References

- @context/coding-standards.md
- @context/overall-project-structure.md
- @context/project-overview.md
- @context/features/screenshot/dispute-setup.png