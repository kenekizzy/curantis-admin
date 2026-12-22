# Admin Phase 3 — User Management & Verification Queue

> User list & detail · Suspend/reinstate · Verification queue · Document review
> **Estimated time:** ~3 days · First phase with real admin functionality

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — Users Feature Store](#-step-1--users-feature-store)
- [Step 2 — User List & Detail Components](#-step-2--user-list--detail-components)
- [Step 3 — Suspend / Reinstate Flow](#-step-3--suspend--reinstate-flow)
- [Step 4 — Verification Queue Store](#-step-4--verification-queue-store)
- [Step 5 — Verification Detail (Document Review)](#-step-5--verification-detail-document-review)
- [API Reference](#-api-reference)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

This is the first phase where the admin dashboard does real work: browsing every user on the platform, suspending or reinstating accounts with a logged reason, and processing the verification queue that backend Phase 4 built the submission side of. By the end, a `VERIFICATION_OFFICER` can review a worker's identity documents and approve or reject them, with the decision flowing back through the same `verification.status_changed` event that updates the worker's public search visibility.

---

## 🗂️ Step 1 — Users Feature Store

```typescript
// src/app/features/users/store/users.state.ts
export interface AdminUserRecord {
  id: string;
  email: string | null;
  phone: string | null;
  role: 'CLIENT' | 'HW' | 'HS' | 'ADMIN';
  status: 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';
  createdAt: string;
}

export interface UsersState {
  items: AdminUserRecord[];
  selected: AdminUserRecord | null;
  filters: { role?: string; status?: string; search?: string };
  pagination: { page: number; total: number; limit: number };
  status: 'idle' | 'loading' | 'success' | 'error';
}

export const initialUsersState: UsersState = {
  items: [],
  selected: null,
  filters: {},
  pagination: { page: 1, total: 0, limit: 20 },
  status: 'idle',
};
```

```typescript
// src/app/features/users/store/users.actions.ts
import { createActionGroup, props, emptyProps } from '@ngrx/store';
import { AdminUserRecord, UsersState } from './users.state';

export const UsersActions = createActionGroup({
  source: 'Users',
  events: {
    'Load Users': emptyProps(),
    'Load Users Success': props<{ items: AdminUserRecord[]; total: number }>(),
    'Load Users Failure': props<{ error: string }>(),
    'Select User': props<{ id: string }>(),
    'Set Filters': props<{ filters: Partial<UsersState['filters']> }>(),
    'Set Page': props<{ page: number }>(),
    'Update Status': props<{ id: string; status: string; reason: string }>(),
    'Update Status Success': props<{ id: string; status: string }>(),
    'Update Status Failure': props<{ error: string }>(),
  },
});
```

```typescript
// src/app/features/users/store/users.effects.ts
import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, map, of, switchMap, withLatestFrom } from 'rxjs';
import { UsersActions } from './users.actions';
import { UsersService } from '../services/users.service';
import { ToastService } from '../../../core/services/toast.service';
import { selectUsersFilters, selectUsersPagination } from './users.selectors';

@Injectable()
export class UsersEffects {
  private actions$ = inject(Actions);
  private usersService = inject(UsersService);
  private store = inject(Store);
  private toast = inject(ToastService);

  loadUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.loadUsers, UsersActions.setFilters, UsersActions.setPage),
      withLatestFrom(this.store.select(selectUsersFilters), this.store.select(selectUsersPagination)),
      switchMap(([, filters, pagination]) =>
        this.usersService.list({ ...filters, page: pagination.page, limit: pagination.limit }).pipe(
          map((res) => UsersActions.loadUsersSuccess({ items: res.data, total: res.meta.total })),
          catchError((err) => of(UsersActions.loadUsersFailure({ error: err.message }))),
        ),
      ),
    ),
  );

  updateStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.updateStatus),
      switchMap(({ id, status, reason }) =>
        this.usersService.updateStatus(id, status, reason).pipe(
          map(() => UsersActions.updateStatusSuccess({ id, status })),
          catchError((err) => of(UsersActions.updateStatusFailure({ error: err.message }))),
        ),
      ),
    ),
  );

  updateStatusSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.updateStatusSuccess),
      map(() => {
        this.toast.success('User status updated');
        return UsersActions.loadUsers();
      }),
    ),
  );
}
```

> ⚠️ **`loadUsers$` listens to three action types, not one.** Filtering and pagination both need to re-trigger the same fetch logic as the initial load — rather than duplicating the fetch effect three times, one effect listens to all three trigger actions and reads the current filter/pagination state via `withLatestFrom`.

---

## 📋 Step 2 — User List & Detail Components

```typescript
// src/app/features/users/user-list/user-list.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { UsersActions } from '../store/users.actions';
import { selectUsersList, selectUsersStatus } from '../store/users.selectors';

@Component({
  selector: 'app-user-list',
  standalone: true,
  template: `
    <div class="mb-3 flex items-center justify-between">
      <h1 class="text-base font-medium">Users</h1>
      <div class="flex gap-1.5">
        <input placeholder="Search..." (input)="onSearch($event)"
               class="rounded-md border border-[--color-border-secondary] bg-[--color-background-tertiary] px-2.5 py-1 text-xs w-36" />
        <select (change)="onRoleFilter($event)"
                class="rounded-md border border-[--color-border-secondary] bg-[--color-background-tertiary] px-2.5 py-1 text-xs">
          <option value="">All roles</option>
          <option value="CLIENT">Client</option>
          <option value="HW">Worker</option>
          <option value="HS">Student</option>
        </select>
      </div>
    </div>

    <table class="w-full text-xs">
      <thead>
        <tr class="border-b border-[--color-border-tertiary] text-left text-[--color-text-secondary]">
          <th class="py-2">User</th>
          <th>Role</th>
          <th>Status</th>
          <th>Joined</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        @for (user of users(); track user.id) {
          <tr class="border-b border-[--color-border-tertiary]">
            <td class="py-2">{{ user.email ?? user.phone }}</td>
            <td><span class="rounded-full px-2 py-0.5 text-[10px]" [class]="roleClass(user.role)">{{ user.role }}</span></td>
            <td><span class="rounded-full px-2 py-0.5 text-[10px]" [class]="statusClass(user.status)">{{ user.status }}</span></td>
            <td class="text-[--color-text-secondary]">{{ user.createdAt | date: 'd MMM' }}</td>
            <td><button (click)="viewUser(user.id)" class="text-[--color-brand-600]">View</button></td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class UserListComponent implements OnInit {
  private store = inject(Store);
  private router = inject(Router);

  users = this.store.selectSignal(selectUsersList);
  status = this.store.selectSignal(selectUsersStatus);

  ngOnInit() {
    this.store.dispatch(UsersActions.loadUsers());
  }

  onSearch(event: Event) {
    const search = (event.target as HTMLInputElement).value;
    this.store.dispatch(UsersActions.setFilters({ filters: { search } }));
  }

  onRoleFilter(event: Event) {
    const role = (event.target as HTMLSelectElement).value;
    this.store.dispatch(UsersActions.setFilters({ filters: { role: role || undefined } }));
  }

  viewUser(id: string) {
    this.router.navigate(['/users', id]);
  }

  roleClass(role: string): string {
    const map: Record<string, string> = {
      CLIENT: 'bg-[--color-brand-100] text-[--color-brand-900]',
      HW: 'bg-green-900/30 text-green-400',
      HS: 'bg-purple-900/30 text-purple-400',
    };
    return map[role] ?? '';
  }

  statusClass(status: string): string {
    const map: Record<string, string> = {
      ACTIVE: 'bg-green-900/30 text-green-400',
      PENDING: 'bg-amber-900/30 text-amber-400',
      SUSPENDED: 'bg-red-900/30 text-red-400',
    };
    return map[status] ?? '';
  }
}
```

---

## ⛔ Step 3 — Suspend / Reinstate Flow

```typescript
// src/app/features/users/user-detail/user-detail.component.ts
import { Component, inject, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { ActivatedRoute } from '@angular/router';
import { UsersActions } from '../store/users.actions';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-user-detail',
  standalone: true,
  imports: [ConfirmDialogComponent],
  template: `
    <div class="rounded-[--radius-card] border border-[--color-border-tertiary] p-4">
      <!-- User detail fields rendered here -->

      <div class="mt-4 flex gap-2">
        <button (click)="confirmSuspend.set(true)"
                class="rounded-md bg-red-900/30 px-3 py-1.5 text-xs text-red-400">
          Suspend account
        </button>
      </div>
    </div>

    @if (confirmSuspend()) {
      <app-confirm-dialog
        title="Suspend this account?"
        description="The user will be immediately logged out and unable to log back in until reinstated."
        [requireReason]="true"
        (confirmed)="onSuspendConfirmed($event)"
        (cancelled)="confirmSuspend.set(false)"
      />
    }
  `,
})
export class UserDetailComponent {
  private store = inject(Store);
  private route = inject(ActivatedRoute);

  confirmSuspend = signal(false);
  userId = this.route.snapshot.params['id'];

  onSuspendConfirmed(reason: string) {
    this.store.dispatch(UsersActions.updateStatus({ id: this.userId, status: 'SUSPENDED', reason }));
    this.confirmSuspend.set(false);
  }
}
```

### Reusable confirm dialog with mandatory reason

```typescript
// src/app/shared/components/confirm-dialog/confirm-dialog.component.ts
import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div class="w-full max-w-sm rounded-[--radius-card] border border-[--color-border-tertiary] bg-[--color-background-secondary] p-5">
        <h2 class="mb-1 text-sm font-medium">{{ title }}</h2>
        <p class="mb-3 text-xs text-[--color-text-secondary]">{{ description }}</p>

        @if (requireReason) {
          <textarea [(ngModel)]="reason" placeholder="Reason (required)"
                    class="mb-3 w-full rounded-md border border-[--color-border-secondary] bg-[--color-background-tertiary] p-2 text-xs"
                    rows="2"></textarea>
        }

        <div class="flex justify-end gap-2">
          <button (click)="cancelled.emit()" class="rounded-md border border-[--color-border-secondary] px-3 py-1.5 text-xs">Cancel</button>
          <button (click)="confirm()" [disabled]="requireReason && !reason().trim()"
                  class="rounded-md bg-red-900/30 px-3 py-1.5 text-xs text-red-400 disabled:opacity-40">
            Confirm
          </button>
        </div>
      </div>
    </div>
  `,
})
export class ConfirmDialogComponent {
  @Input() title = '';
  @Input() description = '';
  @Input() requireReason = false;
  @Output() confirmed = new EventEmitter<string>();
  @Output() cancelled = new EventEmitter<void>();

  reason = signal('');

  confirm() {
    this.confirmed.emit(this.reason());
  }
}
```

> ⚠️ **Every destructive action in this admin dashboard reuses `ConfirmDialogComponent` with `requireReason="true"`.** This single component will be referenced again in Phases 4 through 8 for dispute resolution, refunds, and review removal. Build it generically here so it doesn't need rebuilding per feature.

---

## 🗂️ Step 4 — Verification Queue Store

```typescript
// src/app/features/verification/store/verification.state.ts
export interface VerificationSubmission {
  id: string;
  userId: string;
  workerName: string;
  workerType: 'HW' | 'HS';
  nin: string | null;
  idDocUrl: string;
  selfieUrl: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  createdAt: string;
}

export interface VerificationState {
  queue: VerificationSubmission[];
  selected: VerificationSubmission | null;
  status: 'idle' | 'loading' | 'success' | 'error';
}
```

```typescript
// src/app/features/verification/store/verification.actions.ts
import { createActionGroup, props, emptyProps } from '@ngrx/store';
import { VerificationSubmission } from './verification.state';

export const VerificationActions = createActionGroup({
  source: 'Verification',
  events: {
    'Load Queue': emptyProps(),
    'Load Queue Success': props<{ items: VerificationSubmission[] }>(),
    'Load Queue Failure': props<{ error: string }>(),
    'Select Submission': props<{ id: string }>(),
    'Review': props<{ id: string; decision: 'approve' | 'reject' | 'request_docs'; note?: string }>(),
    'Review Success': props<{ id: string }>(),
    'Review Failure': props<{ error: string }>(),
  },
});
```

```typescript
// src/app/features/verification/store/verification.effects.ts
import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { VerificationActions } from './verification.actions';
import { VerificationService } from '../services/verification.service';
import { ToastService } from '../../../core/services/toast.service';

@Injectable()
export class VerificationEffects {
  private actions$ = inject(Actions);
  private verificationService = inject(VerificationService);
  private toast = inject(ToastService);

  loadQueue$ = createEffect(() =>
    this.actions$.pipe(
      ofType(VerificationActions.loadQueue),
      switchMap(() =>
        this.verificationService.getQueue().pipe(
          map((res) => VerificationActions.loadQueueSuccess({ items: res.data })),
          catchError((err) => of(VerificationActions.loadQueueFailure({ error: err.message }))),
        ),
      ),
    ),
  );

  review$ = createEffect(() =>
    this.actions$.pipe(
      ofType(VerificationActions.review),
      switchMap(({ id, decision, note }) =>
        this.verificationService.review(id, decision, note).pipe(
          map(() => VerificationActions.reviewSuccess({ id })),
          catchError((err) => of(VerificationActions.reviewFailure({ error: err.message }))),
        ),
      ),
    ),
  );

  reviewSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(VerificationActions.reviewSuccess),
      tap(() => this.toast.success('Decision recorded')),
      map(() => VerificationActions.loadQueue()),
    ),
  );
}
```

---

## 🪪 Step 5 — Verification Detail (Document Review)

```typescript
// src/app/features/verification/verification-detail/verification-detail.component.ts
import { Component, inject, input, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { VerificationActions } from '../store/verification.actions';

@Component({
  selector: 'app-verification-detail',
  standalone: true,
  template: `
    <div class="rounded-[--radius-card] border border-[--color-border-tertiary] p-4">
      <div class="mb-4 grid grid-cols-2 gap-2">
        <div class="rounded-md border border-[--color-border-tertiary] bg-[--color-background-tertiary] p-5 text-center">
          <img [src]="submission().idDocUrl" alt="Submitted government ID document" class="mx-auto max-h-40" />
          <p class="mt-2 text-[10px] text-[--color-text-secondary]">National ID</p>
        </div>
        <div class="rounded-md border border-[--color-border-tertiary] bg-[--color-background-tertiary] p-5 text-center">
          <img [src]="submission().selfieUrl" alt="Submitted live selfie photo" class="mx-auto max-h-40" />
          <p class="mt-2 text-[10px] text-[--color-text-secondary]">Live selfie</p>
        </div>
      </div>

      <textarea [(ngModel)]="note" placeholder="Admin note (optional)"
                class="mb-3 w-full rounded-md border border-[--color-border-secondary] bg-[--color-background-tertiary] p-2 text-xs"
                rows="2"></textarea>

      <div class="grid grid-cols-3 gap-1.5">
        <button (click)="decide('approve')" class="rounded-md bg-green-900/30 py-1.5 text-xs text-green-400">Approve</button>
        <button (click)="decide('reject')" class="rounded-md bg-red-900/30 py-1.5 text-xs text-red-400">Reject</button>
        <button (click)="decide('request_docs')" class="rounded-md border border-[--color-border-secondary] py-1.5 text-xs">Request docs</button>
      </div>
    </div>
  `,
})
export class VerificationDetailComponent {
  private store = inject(Store);

  submission = input.required<{ idDocUrl: string; selfieUrl: string; id: string }>();
  note = signal('');

  decide(decision: 'approve' | 'reject' | 'request_docs') {
    this.store.dispatch(VerificationActions.review({ id: this.submission().id, decision, note: this.note() }));
  }
}
```

> ⚠️ **Document image URLs come back as 7-day presigned S3 URLs from `StorageService.getPresignedDownloadUrl`** (built in backend Phase 3). If an admin opens a verification detail page on a submission older than 7 days, the image `src` will 403. The verification service should request a fresh presigned URL on each detail fetch rather than caching the URL long-term — this is worth flagging now even though most submissions will be reviewed well within the 48-hour SLA target from the backend roadmap.

---

## 📡 API Reference

This phase consumes endpoints built in backend Phase 8 (admin) and backend Phase 4 (verification submission, read-only here).

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/admin/users` | List all users with filters |
| PATCH | `/admin/users/:id/status` | Suspend / deactivate / reinstate |
| GET | `/admin/verifications` | Verification queue |
| PATCH | `/admin/verifications/:id` | Approve / reject / request docs |

---

## ✅ Verification Checklist

- [ ] User list loads and respects role and search filters
- [ ] Pagination correctly fetches the next page without losing active filters
- [ ] Suspending a user requires a non-empty reason — the confirm button stays disabled until text is entered
- [ ] A suspended user appears with the correct red status badge after the list refetches
- [ ] Verification queue shows only `PENDING` submissions by default, oldest first
- [ ] Approving a verification updates the queue (the item disappears) and the corresponding worker's `verificationStatus` becomes `VERIFIED` in Neon
- [ ] Document images render correctly in the detail view
- [ ] A `SUPPORT_AGENT` admin (not `VERIFICATION_OFFICER` or `SUPER_ADMIN`) attempting to call the review endpoint directly receives a 403 from the backend, confirming the frontend isn't the only thing standing between them and the action

---

## ⚠️ Common Pitfalls

> **Pitfall: refetching the entire queue after every single decision feels wasteful but is the right call here.**
> It's tempting to optimistically remove the reviewed item from the local NgRx state instead of refetching. Resist this for the verification queue specifically — the queue is low-volume and the cost of a subtle state desync (e.g. another admin reviewed the same item moments earlier) is worse than the network cost of a refetch.

> **Pitfall: forgetting `note` is optional for approve but should be required for reject in your own product judgment.**
> The backend DTO from Phase 4/8 doesn't enforce a non-empty note on rejection, but a rejected worker deserves to know why. Consider adding a frontend-only validation that requires a note when `decision === 'reject'`, even though the backend will technically accept an empty one.

---

## ➡️ Next Phase

Move to **Admin Phase 4 — Bookings & Disputes**, which builds the booking oversight and dispute resolution screens on top of the booking data established here for the worker and client relationship.

## References

- @context/coding-standards.md
- @context/overall-project-structure.md
- @context/project-overview.md
- @context/features/screenshot/user-management-setup.png