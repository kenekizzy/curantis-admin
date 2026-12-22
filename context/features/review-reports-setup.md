# Admin Phase 6 — Reviews & Reports

> Review moderation queue · Remove review · Incident report queue · Safeguarding escalation
> **Estimated time:** ~2 days

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — Reviews Feature Store](#-step-1--reviews-feature-store)
- [Step 2 — Review Moderation Queue](#-step-2--review-moderation-queue)
- [Step 3 — Reports Feature Store](#-step-3--reports-feature-store)
- [Step 4 — Report Detail & Safeguarding Flag](#-step-4--report-detail--safeguarding-flag)
- [API Reference](#-api-reference)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

This phase handles the trust-and-safety side of admin work: moderating flagged reviews and processing incident reports, including the safeguarding escalation path that auto-routes safety and misconduct reports to Super Admin attention, established on the backend in Phase 7.

---

## 🗂️ Step 1 — Reviews Feature Store

```typescript
// src/app/features/reviews/store/reviews.state.ts
export interface AdminReview {
  id: string;
  bookingId: string;
  clientName: string;
  workerName: string;
  rating: number;
  body: string | null;
  status: 'PUBLISHED' | 'FLAGGED' | 'REMOVED';
  createdAt: string;
}
```

```typescript
// src/app/features/reviews/store/reviews.actions.ts
import { createActionGroup, props, emptyProps } from '@ngrx/store';
import { AdminReview } from './reviews.state';

export const ReviewsActions = createActionGroup({
  source: 'AdminReviews',
  events: {
    'Load Reviews': props<{ statusFilter?: string }>(),
    'Load Reviews Success': props<{ items: AdminReview[] }>(),
    'Remove Review': props<{ id: string; reason: string }>(),
    'Remove Review Success': props<{ id: string }>(),
    'Remove Review Failure': props<{ error: string }>(),
  },
});
```

```typescript
// src/app/features/reviews/store/reviews.effects.ts
import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { ReviewsActions } from './reviews.actions';
import { ReviewsService } from '../services/reviews.service';
import { ToastService } from '../../../core/services/toast.service';

@Injectable()
export class ReviewsEffects {
  private actions$ = inject(Actions);
  private reviewsService = inject(ReviewsService);
  private toast = inject(ToastService);

  loadReviews$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReviewsActions.loadReviews),
      switchMap(({ statusFilter }) =>
        this.reviewsService.list(statusFilter).pipe(
          map((res) => ReviewsActions.loadReviewsSuccess({ items: res.data })),
        ),
      ),
    ),
  );

  removeReview$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReviewsActions.removeReview),
      switchMap(({ id, reason }) =>
        this.reviewsService.remove(id, reason).pipe(
          map(() => ReviewsActions.removeReviewSuccess({ id })),
          catchError((err) => of(ReviewsActions.removeReviewFailure({ error: err.message }))),
        ),
      ),
    ),
  );

  removeSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReviewsActions.removeReviewSuccess),
      tap(() => this.toast.success('Review removed')),
      map(() => ReviewsActions.loadReviews({})),
    ),
  );
}
```

---

## ⭐ Step 2 — Review Moderation Queue

```typescript
// src/app/features/reviews/review-queue/review-queue.component.ts
import { Component, inject, OnInit, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { ReviewsActions } from '../store/reviews.actions';
import { selectReviewsList } from '../store/reviews.selectors';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-review-queue',
  standalone: true,
  imports: [ConfirmDialogComponent],
  template: `
    <div class="mb-3 flex items-center justify-between">
      <h1 class="text-base font-medium">Review moderation</h1>
      <div class="flex gap-1.5">
        <button (click)="filterTab.set('FLAGGED')"
                class="rounded-md px-2.5 py-1 text-xs"
                [class]="filterTab() === 'FLAGGED' ? 'bg-[--color-brand-600] text-white' : 'border border-[--color-border-secondary]'">
          Flagged
        </button>
        <button (click)="filterTab.set('')"
                class="rounded-md px-2.5 py-1 text-xs"
                [class]="filterTab() === '' ? 'bg-[--color-brand-600] text-white' : 'border border-[--color-border-secondary]'">
          All
        </button>
      </div>
    </div>

    <div class="space-y-2">
      @for (review of reviews(); track review.id) {
        <div class="rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
          <div class="flex items-center justify-between text-xs">
            <span>{{ review.clientName }} → {{ review.workerName }}</span>
            <span class="text-[--color-pending]">{{ stars(review.rating) }}</span>
          </div>
          @if (review.body) {
            <p class="mt-1 text-[11px] text-[--color-text-secondary]">{{ review.body }}</p>
          }
          <div class="mt-2 flex items-center justify-between">
            <span class="text-[10px] text-[--color-text-tertiary]">{{ review.createdAt | date: 'd MMM' }}</span>
            @if (review.status !== 'REMOVED') {
              <button (click)="removeTarget.set(review.id)" class="text-[10px] text-red-400">Remove</button>
            }
          </div>
        </div>
      }
    </div>

    @if (removeTarget()) {
      <app-confirm-dialog
        title="Remove this review?"
        description="The review will be archived, not permanently deleted, and the worker's rating average will be recalculated."
        [requireReason]="true"
        (confirmed)="onRemoveConfirmed($event)"
        (cancelled)="removeTarget.set(null)"
      />
    }
  `,
})
export class ReviewQueueComponent implements OnInit {
  private store = inject(Store);

  reviews = this.store.selectSignal(selectReviewsList);
  filterTab = signal('FLAGGED');
  removeTarget = signal<string | null>(null);

  ngOnInit() {
    this.store.dispatch(ReviewsActions.loadReviews({ statusFilter: this.filterTab() }));
  }

  stars(rating: number): string {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  }

  onRemoveConfirmed(reason: string) {
    this.store.dispatch(ReviewsActions.removeReview({ id: this.removeTarget()!, reason }));
    this.removeTarget.set(null);
  }
}
```

> ⚠️ **The queue defaults to the `FLAGGED` filter, not "all reviews".** With potentially thousands of published reviews over time, defaulting to showing everything would bury the items that actually need admin attention. Flagged is the working queue; "All" is for ad-hoc lookup, not the default landing state.

---

## 🗂️ Step 3 — Reports Feature Store

```typescript
// src/app/features/reports/store/reports.state.ts
export interface AdminReport {
  id: string;
  reporterId: string;
  reporterName: string;
  accusedId: string;
  accusedName: string;
  category: string;
  description: string;
  imageUrls: string[];
  status: 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'ESCALATED';
  isSafeguarding: boolean;
  createdAt: string;
}
```

```typescript
// src/app/features/reports/store/reports.actions.ts
import { createActionGroup, props, emptyProps } from '@ngrx/store';
import { AdminReport } from './reports.state';

export const ReportsActions = createActionGroup({
  source: 'AdminReports',
  events: {
    'Load Reports': emptyProps(),
    'Load Reports Success': props<{ items: AdminReport[] }>(),
    'Update Report': props<{ id: string; status: string; outcome?: string }>(),
    'Update Report Success': props<{ id: string }>(),
  },
});
```

```typescript
// src/app/features/reports/store/reports.effects.ts
import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap, tap } from 'rxjs';
import { ReportsActions } from './reports.actions';
import { ReportsService } from '../services/reports.service';
import { ToastService } from '../../../core/services/toast.service';

@Injectable()
export class ReportsEffects {
  private actions$ = inject(Actions);
  private reportsService = inject(ReportsService);
  private toast = inject(ToastService);

  loadReports$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReportsActions.loadReports),
      switchMap(() =>
        this.reportsService.list().pipe(
          map((res) => ReportsActions.loadReportsSuccess({ items: res.data })),
        ),
      ),
    ),
  );

  updateReport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReportsActions.updateReport),
      switchMap(({ id, status, outcome }) =>
        this.reportsService.update(id, status, outcome).pipe(
          map(() => ReportsActions.updateReportSuccess({ id })),
        ),
      ),
    ),
  );

  updateSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReportsActions.updateReportSuccess),
      tap(() => this.toast.success('Report updated')),
      map(() => ReportsActions.loadReports()),
    ),
  );
}
```

---

## 🚨 Step 4 — Report Detail & Safeguarding Flag

```typescript
// src/app/features/reports/report-detail/report-detail.component.ts
import { Component, inject, input, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { ReportsActions } from '../store/reports.actions';
import { AdminReport } from '../store/reports.state';

@Component({
  selector: 'app-report-detail',
  standalone: true,
  template: `
    <div class="rounded-[--radius-card] border p-4"
         [class]="report().isSafeguarding ? 'border-red-700' : 'border-[--color-border-tertiary]'">

      @if (report().isSafeguarding) {
        <div class="mb-3 rounded-md bg-red-900/30 px-3 py-2 text-xs text-red-400">
          Safeguarding category — requires Super Admin review
        </div>
      }

      <div class="mb-3 text-xs">
        <p><span class="text-[--color-text-secondary]">Reporter:</span> {{ report().reporterName }}</p>
        <p><span class="text-[--color-text-secondary]">Accused:</span> {{ report().accusedName }}</p>
        <p><span class="text-[--color-text-secondary]">Category:</span> {{ report().category }}</p>
      </div>

      <p class="mb-3 text-xs">{{ report().description }}</p>

      @if (report().imageUrls.length) {
        <div class="mb-3 flex gap-1.5">
          @for (url of report().imageUrls; track url) {
            <img [src]="url" alt="Evidence image submitted with the report" class="h-16 w-16 rounded-md object-cover" />
          }
        </div>
      }

      <textarea [(ngModel)]="outcome" placeholder="Outcome notes"
                class="mb-2 w-full rounded-md border border-[--color-border-secondary] bg-[--color-background-tertiary] p-2 text-xs"
                rows="2"></textarea>

      <select [(ngModel)]="status" class="mb-3 w-full rounded-md border border-[--color-border-secondary] bg-[--color-background-tertiary] px-2.5 py-1.5 text-xs">
        <option value="UNDER_REVIEW">Under review</option>
        <option value="RESOLVED">Resolved</option>
        <option value="ESCALATED">Escalated</option>
      </select>

      <button (click)="submit()" class="w-full rounded-md bg-[--color-brand-600] py-1.5 text-xs font-medium text-white">
        Update report
      </button>
    </div>
  `,
})
export class ReportDetailComponent {
  private store = inject(Store);

  report = input.required<AdminReport>();
  outcome = signal('');
  status = signal('UNDER_REVIEW');

  submit() {
    this.store.dispatch(ReportsActions.updateReport({
      id: this.report().id,
      status: this.status(),
      outcome: this.outcome(),
    }));
  }
}
```

> ⚠️ **The red border and safeguarding banner are purely visual emphasis — they don't change who can act on the report.** Any admin role can view and update a report, including safeguarding ones, matching the backend's design from Phase 7 where `report.escalated` notifies Super Admin but doesn't lock other admins out entirely. If your product requirements later call for restricting safeguarding report access to Super Admin only, that's an `AdminRolesGuard` addition on the backend route plus a corresponding `adminRoleGuard` on this Angular route — not solved by frontend styling alone.

---

## 📡 API Reference

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/admin/reviews` | Review moderation queue |
| DELETE | `/admin/reviews/:id` | Remove a review |
| GET | `/admin/reports` | All incident reports |
| PATCH | `/admin/reports/:id` | Update report status / outcome |

---

## ✅ Verification Checklist

- [ ] Review queue defaults to showing only `FLAGGED` reviews
- [ ] Removing a review requires a reason and the worker's `avgRating` recalculates correctly afterward (cross-check against backend Phase 7's recalculation logic)
- [ ] Reports flagged as safeguarding categories (`safety_concern`, `misconduct`) display the red banner
- [ ] Updating a report's status to `RESOLVED` with empty outcome notes is still technically possible from this form — confirm this matches your intended product behaviour, or add a frontend validation requiring outcome notes for resolution specifically
- [ ] Report evidence images render correctly from their S3 URLs

---

## ⚠️ Common Pitfalls

> **Pitfall: conflating "flagged for moderation" with "safeguarding category".**
> These are two entirely separate concepts from backend Phase 7 — a review can be `FLAGGED` for any reason (spam, abuse, irrelevance), while a report's `isSafeguarding` flag is specifically about the `safety_concern` and `misconduct` categories. Don't merge these into a single visual treatment; keep the review queue and report queue UI patterns distinct even though they're built in the same phase.

> **Pitfall: removing a review without considering the rating recalculation.**
> A removed review must trigger the same `recalculateWorkerRating` logic from backend Phase 7's `ReviewsService`. If your `DELETE /admin/reviews/:id` backend route doesn't already call this, it's a backend gap to fix before this frontend feature is actually correct — a removed review still counted in the average is a silent bug.

---

## ➡️ Next Phase

Move to **Admin Phase 7 — Admin Chat**, the support conversation interface that lets admins step directly into client and worker conversations to resolve cases surfaced in this phase's report queue.

---

## References

- @context/coding-standards.md
- @context/overall-project-structure.md
- @context/project-overview.md
- @context/features/screenshot/dispute-setup.png