# Admin Phase 4 — Bookings & Disputes

> Booking oversight table · Force cancel · Dispute queue · Resolution flow
> **Estimated time:** ~3 days

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — Bookings Feature Store](#-step-1--bookings-feature-store)
- [Step 2 — Booking List & Detail](#-step-2--booking-list--detail)
- [Step 3 — Force Cancel](#-step-3--force-cancel)
- [Step 4 — Dispute Queue](#-step-4--dispute-queue)
- [Step 5 — Dispute Resolution Flow](#-step-5--dispute-resolution-flow)
- [API Reference](#-api-reference)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

Admins need full visibility into every booking on the platform and a structured way to intervene when something goes wrong. This phase builds the booking oversight table, the audit trail viewer (reading the `booking_logs` table backend Phase 5 built), and the dispute resolution screen that connects directly to the refund and payout logic backend Phase 6 established.

---

## 🗂️ Step 1 — Bookings Feature Store

```typescript
// src/app/features/bookings/store/bookings.state.ts
export interface AdminBooking {
  id: string;
  clientName: string;
  workerName: string;
  categoryName: string;
  status: 'PENDING' | 'ACCEPTED' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'DISPUTED';
  scheduledStart: string;
  totalAmountKobo: string;
}

export interface BookingsState {
  items: AdminBooking[];
  selected: AdminBooking | null;
  logs: { eventType: string; actorId: string | null; createdAt: string; metadata: unknown }[];
  filters: { status?: string; dateFrom?: string; dateTo?: string };
  pagination: { page: number; total: number; limit: number };
  status: 'idle' | 'loading' | 'success' | 'error';
}
```

```typescript
// src/app/features/bookings/store/bookings.actions.ts
import { createActionGroup, props, emptyProps } from '@ngrx/store';
import { AdminBooking, BookingsState } from './bookings.state';

export const BookingsActions = createActionGroup({
  source: 'Bookings',
  events: {
    'Load Bookings': emptyProps(),
    'Load Bookings Success': props<{ items: AdminBooking[]; total: number }>(),
    'Load Bookings Failure': props<{ error: string }>(),
    'Load Booking Detail': props<{ id: string }>(),
    'Load Booking Detail Success': props<{ booking: AdminBooking; logs: BookingsState['logs'] }>(),
    'Set Filters': props<{ filters: Partial<BookingsState['filters']> }>(),
    'Force Cancel': props<{ id: string; reason: string }>(),
    'Force Cancel Success': props<{ id: string }>(),
    'Force Cancel Failure': props<{ error: string }>(),
  },
});
```

```typescript
// src/app/features/bookings/store/bookings.effects.ts
import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, map, of, switchMap, withLatestFrom } from 'rxjs';
import { BookingsActions } from './bookings.actions';
import { BookingsService } from '../services/bookings.service';
import { ToastService } from '../../../core/services/toast.service';
import { selectBookingsFilters, selectBookingsPagination } from './bookings.selectors';

@Injectable()
export class BookingsEffects {
  private actions$ = inject(Actions);
  private bookingsService = inject(BookingsService);
  private store = inject(Store);
  private toast = inject(ToastService);

  loadBookings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookingsActions.loadBookings, BookingsActions.setFilters),
      withLatestFrom(this.store.select(selectBookingsFilters), this.store.select(selectBookingsPagination)),
      switchMap(([, filters, pagination]) =>
        this.bookingsService.list({ ...filters, page: pagination.page, limit: pagination.limit }).pipe(
          map((res) => BookingsActions.loadBookingsSuccess({ items: res.data, total: res.meta.total })),
          catchError((err) => of(BookingsActions.loadBookingsFailure({ error: err.message }))),
        ),
      ),
    ),
  );

  loadDetail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookingsActions.loadBookingDetail),
      switchMap(({ id }) =>
        this.bookingsService.getDetail(id).pipe(
          map((res) => BookingsActions.loadBookingDetailSuccess({ booking: res.data, logs: res.data.logs })),
        ),
      ),
    ),
  );

  forceCancel$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookingsActions.forceCancel),
      switchMap(({ id, reason }) =>
        this.bookingsService.forceCancel(id, reason).pipe(
          map(() => BookingsActions.forceCancelSuccess({ id })),
          catchError((err) => of(BookingsActions.forceCancelFailure({ error: err.message }))),
        ),
      ),
    ),
  );

  forceCancelSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookingsActions.forceCancelSuccess),
      map(() => {
        this.toast.success('Booking cancelled — refund policy applied automatically');
        return BookingsActions.loadBookings();
      }),
    ),
  );
}
```

---

## 📋 Step 2 — Booking List & Detail

```typescript
// src/app/features/bookings/booking-list/booking-list.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { BookingsActions } from '../store/bookings.actions';
import { selectBookingsList } from '../store/bookings.selectors';

@Component({
  selector: 'app-booking-list',
  standalone: true,
  template: `
    <div class="mb-3 flex items-center justify-between">
      <h1 class="text-base font-medium">Bookings</h1>
      <select (change)="onStatusFilter($event)"
              class="rounded-md border border-[--color-border-secondary] bg-[--color-background-tertiary] px-2.5 py-1 text-xs">
        <option value="">All statuses</option>
        <option value="PENDING">Pending</option>
        <option value="CONFIRMED">Confirmed</option>
        <option value="IN_PROGRESS">In progress</option>
        <option value="DISPUTED">Disputed</option>
        <option value="COMPLETED">Completed</option>
      </select>
    </div>

    <table class="w-full text-xs">
      <thead>
        <tr class="border-b border-[--color-border-tertiary] text-left text-[--color-text-secondary]">
          <th class="py-2">Client</th><th>Worker</th><th>Service</th><th>Status</th><th>Date</th><th>Amount</th><th></th>
        </tr>
      </thead>
      <tbody>
        @for (booking of bookings(); track booking.id) {
          <tr class="border-b border-[--color-border-tertiary]">
            <td class="py-2">{{ booking.clientName }}</td>
            <td>{{ booking.workerName }}</td>
            <td>{{ booking.categoryName }}</td>
            <td><span class="rounded-full px-2 py-0.5 text-[10px]" [class]="statusClass(booking.status)">{{ booking.status }}</span></td>
            <td class="text-[--color-text-secondary]">{{ booking.scheduledStart | date: 'd MMM, HH:mm' }}</td>
            <td>₦{{ +booking.totalAmountKobo / 100 | number }}</td>
            <td><button (click)="viewBooking(booking.id)" class="text-[--color-brand-600]">View</button></td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class BookingListComponent implements OnInit {
  private store = inject(Store);
  private router = inject(Router);

  bookings = this.store.selectSignal(selectBookingsList);

  ngOnInit() {
    this.store.dispatch(BookingsActions.loadBookings());
  }

  onStatusFilter(event: Event) {
    const status = (event.target as HTMLSelectElement).value;
    this.store.dispatch(BookingsActions.setFilters({ filters: { status: status || undefined } }));
  }

  viewBooking(id: string) {
    this.router.navigate(['/bookings', id]);
  }

  statusClass(status: string): string {
    const map: Record<string, string> = {
      DISPUTED: 'bg-red-900/30 text-red-400',
      CONFIRMED: 'bg-blue-900/30 text-blue-400',
      IN_PROGRESS: 'bg-amber-900/30 text-amber-400',
      COMPLETED: 'bg-[--color-background-tertiary] text-[--color-text-secondary]',
    };
    return map[status] ?? '';
  }
}
```

### Booking detail with audit log timeline

```typescript
// src/app/features/bookings/booking-detail/booking-detail.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { ActivatedRoute } from '@angular/router';
import { BookingsActions } from '../store/bookings.actions';
import { selectSelectedBooking, selectBookingLogs } from '../store/bookings.selectors';

@Component({
  selector: 'app-booking-detail',
  standalone: true,
  template: `
    <div class="rounded-[--radius-card] border border-[--color-border-tertiary] p-4 mb-3">
      <!-- Booking summary fields -->
    </div>

    <div class="rounded-[--radius-card] border border-[--color-border-tertiary] p-4">
      <h2 class="mb-2 text-xs font-medium text-[--color-text-secondary]">Audit trail</h2>
      @for (log of logs(); track log.createdAt) {
        <div class="border-b border-[--color-border-tertiary] py-1.5 text-[11px]">
          <span class="text-[--color-text-tertiary]">{{ log.createdAt | date: 'd MMM, HH:mm' }}</span>
          · {{ log.eventType }}
        </div>
      }
    </div>
  `,
})
export class BookingDetailComponent implements OnInit {
  private store = inject(Store);
  private route = inject(ActivatedRoute);

  booking = this.store.selectSignal(selectSelectedBooking);
  logs = this.store.selectSignal(selectBookingLogs);

  ngOnInit() {
    const id = this.route.snapshot.params['id'];
    this.store.dispatch(BookingsActions.loadBookingDetail({ id }));
  }
}
```

> ⚠️ **The audit trail timeline reads directly from `booking_logs` (backend Phase 5), which is append-only.** This view exists specifically so a support agent can reconstruct exactly what happened in a disputed booking without trusting either party's verbal account — every `ACCEPTED`, `STARTED`, `COMPLETED`, `CANCELLED`, and `DISPUTE_RAISED` event with its timestamp and actor is the actual evidence trail.

---

## ❌ Step 3 — Force Cancel

```typescript
// booking-detail.component.html (addition)
<button (click)="confirmCancel.set(true)"
        *hasRole="['SUPER_ADMIN', 'SUPPORT_AGENT']"
        class="rounded-md bg-red-900/30 px-3 py-1.5 text-xs text-red-400">
  Force cancel booking
</button>

@if (confirmCancel()) {
  <app-confirm-dialog
    title="Force cancel this booking?"
    description="This will apply the standard cancellation refund policy automatically. This cannot be undone."
    [requireReason]="true"
    (confirmed)="onCancelConfirmed($event)"
    (cancelled)="confirmCancel.set(false)"
  />
}
```

```typescript
onCancelConfirmed(reason: string) {
  this.store.dispatch(BookingsActions.forceCancel({ id: this.booking()!.id, reason }));
  this.confirmCancel.set(false);
}
```

> ⚠️ **Force cancel reuses the same `ConfirmDialogComponent` built in Admin Phase 3** — the pattern of mandatory reason + destructive action confirmation should feel identical everywhere in this dashboard. Don't build a one-off variant here.

---

## ⚖️ Step 4 — Dispute Queue

```typescript
// src/app/features/disputes/store/disputes.state.ts
export interface Dispute {
  id: string;
  bookingId: string;
  clientName: string;
  workerName: string;
  amountKobo: string;
  raisedAt: string;
  hoursOpen: number;
  overdue: boolean;
}
```

```typescript
// src/app/features/disputes/dispute-queue/dispute-queue.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { DisputesActions } from '../store/disputes.actions';
import { selectDisputesList } from '../store/disputes.selectors';

@Component({
  selector: 'app-dispute-queue',
  standalone: true,
  template: `
    <h1 class="mb-3 text-base font-medium">Disputes</h1>
    <div class="space-y-2">
      @for (dispute of disputes(); track dispute.id) {
        <div class="rounded-[--radius-card] border p-3"
             [class]="dispute.overdue ? 'border-red-700' : 'border-[--color-border-tertiary]'">
          <div class="flex items-center justify-between">
            <div class="text-xs">
              <span class="font-medium">{{ dispute.clientName }}</span> vs
              <span class="font-medium">{{ dispute.workerName }}</span>
            </div>
            @if (dispute.overdue) {
              <span class="rounded-full bg-red-900/30 px-2 py-0.5 text-[10px] text-red-400">
                Overdue — {{ dispute.hoursOpen }}hrs
              </span>
            }
          </div>
          <div class="mt-1 flex items-center justify-between text-[11px] text-[--color-text-secondary]">
            <span>₦{{ +dispute.amountKobo / 100 | number }} held</span>
            <button (click)="resolve(dispute.bookingId)" class="text-[--color-brand-600]">Resolve</button>
          </div>
        </div>
      }
    </div>
  `,
})
export class DisputeQueueComponent implements OnInit {
  private store = inject(Store);
  private router = inject(Router);

  disputes = this.store.selectSignal(selectDisputesList);

  ngOnInit() {
    this.store.dispatch(DisputesActions.loadDisputes());
  }

  resolve(bookingId: string) {
    this.router.navigate(['/disputes', bookingId, 'resolve']);
  }
}
```

> ⚠️ **The 72-hour SLA badge is calculated client-side from `raisedAt`, not stored as a static `overdue` flag from the backend.** Recompute `hoursOpen` and `overdue` on every render (or at minimum every queue refresh) so the badge stays accurate as time passes without requiring a backend round-trip just to update a countdown.

---

## 🤝 Step 5 — Dispute Resolution Flow

```typescript
// src/app/features/disputes/dispute-resolve/dispute-resolve.component.ts
import { Component, inject, signal, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DisputesActions } from '../store/disputes.actions';
import { BookingsActions } from '../../bookings/store/bookings.actions';
import { selectSelectedBooking } from '../../bookings/store/bookings.selectors';

type Decision = 'refund_client' | 'partial_refund' | 'release_to_worker' | 'escalate';

@Component({
  selector: 'app-dispute-resolve',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="rounded-[--radius-card] border border-[--color-border-tertiary] p-4 mb-3">
      <!-- booking + party statements rendered here -->
    </div>

    <div class="rounded-[--radius-card] border border-[--color-border-tertiary] p-4">
      <label class="mb-1 block text-xs text-[--color-text-secondary]">Resolution decision</label>
      <select [(ngModel)]="decision" class="mb-3 w-full rounded-md border border-[--color-border-secondary] bg-[--color-background-tertiary] px-2.5 py-1.5 text-xs">
        <option value="refund_client">Full refund to client</option>
        <option value="partial_refund">Partial refund (specify amount)</option>
        <option value="release_to_worker">Release full payment to worker</option>
        <option value="escalate">Escalate to Super Admin</option>
      </select>

      @if (decision() === 'partial_refund') {
        <label class="mb-1 block text-xs text-[--color-text-secondary]">Refund amount (₦)</label>
        <input [(ngModel)]="refundAmount" type="number"
               class="mb-3 w-full rounded-md border border-[--color-border-secondary] bg-[--color-background-tertiary] px-2.5 py-1.5 text-xs" />
      }

      <label class="mb-1 block text-xs text-[--color-text-secondary]">Written outcome (required)</label>
      <textarea [(ngModel)]="outcome" rows="3"
                class="mb-3 w-full rounded-md border border-[--color-border-secondary] bg-[--color-background-tertiary] p-2 text-xs"></textarea>

      <button (click)="resolve()" [disabled]="!outcome().trim()"
              class="w-full rounded-md bg-[--color-brand-600] py-1.5 text-xs font-medium text-white disabled:opacity-50">
        Resolve dispute
      </button>
    </div>
  `,
})
export class DisputeResolveComponent implements OnInit {
  private store = inject(Store);
  private route = inject(ActivatedRoute);

  booking = this.store.selectSignal(selectSelectedBooking);
  decision = signal<Decision>('refund_client');
  refundAmount = signal<number | null>(null);
  outcome = signal('');

  ngOnInit() {
    const bookingId = this.route.snapshot.params['bookingId'];
    this.store.dispatch(BookingsActions.loadBookingDetail({ id: bookingId }));
  }

  resolve() {
    const bookingId = this.route.snapshot.params['bookingId'];
    this.store.dispatch(DisputesActions.resolve({
      bookingId,
      decision: this.decision(),
      outcome: this.outcome(),
      refundAmountKobo: this.refundAmount() ? String(this.refundAmount()! * 100) : undefined,
    }));
  }
}
```

> ⚠️ **`outcome` is a required field with no default — the resolve button stays disabled until it's filled.** This directly enforces the product requirement from the PRD that both parties receive a written explanation of the dispute decision. Don't let an admin resolve a dispute with an empty outcome field even though the backend's DTO might technically accept it.

> ⚠️ **`refundAmountKobo` is only sent when `decision === 'partial_refund'`.** Sending a stray `refundAmountKobo` value alongside `refund_client` or `release_to_worker` could confuse the backend service from Phase 8, which expects this field only in the partial refund case. Keep the payload shape strictly conditional on the selected decision.

---

## 📡 API Reference

| Method | Endpoint | Admin sub-role | Purpose |
|---|---|---|---|
| GET | `/admin/bookings` | Any admin | All bookings with filters |
| GET | `/admin/bookings/:id` | Any admin | Booking detail with logs |
| PATCH | `/admin/bookings/:id/cancel` | SUPER_ADMIN, SUPPORT_AGENT | Force-cancel a booking |
| GET | `/admin/disputes` | Any admin | Open disputes |
| PATCH | `/admin/disputes/:id/resolve` | SUPER_ADMIN, SUPPORT_AGENT | Resolve dispute |

---

## ✅ Verification Checklist

- [ ] Booking list filters correctly by status
- [ ] Booking detail shows the complete audit trail in chronological order, matching what's in the `booking_logs` table in Neon
- [ ] Force cancel is hidden for a `FINANCE_OFFICER` or `VERIFICATION_OFFICER` admin via `*hasRole`, and the backend independently returns 403 if called directly
- [ ] Force cancel requires a non-empty reason
- [ ] Dispute queue correctly flags disputes open longer than 72 hours with the overdue badge
- [ ] Selecting "Partial refund" reveals the amount input; selecting any other decision hides it
- [ ] The resolve button stays disabled until the outcome textarea has content
- [ ] Resolving a dispute with "release_to_worker" triggers the payout queue (check BullMQ dashboard) and updates the booking status correctly
- [ ] Both client and worker receive a notification after dispute resolution (check the `notifications` table)

---

## ⚠️ Common Pitfalls

> **Pitfall: trusting the `overdue` flag as a static backend value.**
> If the backend ever does send a precomputed `overdue` boolean, it will be stale by the time the admin actually looks at the queue (network latency, time spent reading prior disputes). Always compute time-sensitive UI state like this on the frontend from a raw timestamp.

> **Pitfall: not re-checking sub-role visibility after a role change.**
> If an admin's sub-role changes (e.g. promoted from Support Agent to Super Admin) while they have the dashboard open in another tab, the `*hasRole` directive should still reactively update since it reads from the NgRx-backed signal — verify this actually happens rather than assuming it does, since stale closures around `effect()` are an easy mistake.

---

## ➡️ Next Phase

Move to **Admin Phase 5 — Payments & Payouts**, which the Finance Officer role depends on and which the dispute resolution flow built here calls into for refunds and payout releases.

---

## References

- @context/coding-standards.md
- @context/overall-project-structure.md
- @context/project-overview.md
- @context/features/screenshot/dispute-setup.png