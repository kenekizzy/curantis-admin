import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { ReviewsActions } from '../store/reviews.actions';
import {
  selectReviewsError,
  selectReviewsList,
  selectReviewsStatus,
  selectReviewsStatusFilter,
} from '../store/reviews.selectors';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { StateMessageComponent } from '../../../shared/components/state-message/state-message.component';

@Component({
  selector: 'app-review-queue',
  standalone: true,
  imports: [DatePipe, ConfirmDialogComponent, StateMessageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fade-in space-y-5">
      <div class="surface-card flex flex-wrap items-center justify-between gap-3 rounded-xl p-4">
        <h1 class="text-sm font-semibold text-[var(--foreground)]">Moderation Queue</h1>
        <div class="flex gap-1.5 text-xs">
          <button
            type="button"
            (click)="setFilter('FLAGGED')"
            class="focus-ring rounded-lg px-3 py-1.5 font-medium"
            [class]="statusFilter() === 'FLAGGED' ? 'btn-primary' : 'btn-secondary'"
          >
            Flagged
          </button>
          <button
            type="button"
            (click)="setFilter('')"
            class="focus-ring rounded-lg px-3 py-1.5 font-medium"
            [class]="statusFilter() === '' ? 'btn-primary' : 'btn-secondary'"
          >
            All
          </button>
        </div>
      </div>

      @if (status() === 'loading') {
        <p class="text-xs text-[var(--muted-foreground)]">Loading...</p>
      } @else if (status() === 'error') {
        <app-state-message
          variant="error"
          title="Couldn't load reviews"
          message="The request failed unexpectedly. Check your connection and try again."
          [detail]="error()"
          (retry)="reload()"
        />
      } @else if (reviews().length === 0) {
        <app-state-message
          variant="empty"
          title="No reviews found"
          [message]="statusFilter() === 'FLAGGED' ? 'Nothing flagged for moderation right now.' : 'No reviews match this filter.'"
        />
      } @else {
        <div class="space-y-3">
          @for (review of reviews(); track review.id) {
            <div class="surface-card rounded-xl p-4">
              <div class="flex items-center justify-between gap-2 text-xs">
                <span class="font-semibold text-[var(--foreground)]">
                  {{ review.clientName }} → {{ review.workerName }}
                </span>
                <span class="font-medium text-[var(--warning)]">{{ stars(review.rating) }}</span>
              </div>
              @if (review.body) {
                <p class="mt-2 text-xs leading-relaxed text-[var(--muted-foreground)]">{{ review.body }}</p>
              }
              <div class="mt-3 flex items-center justify-between border-t border-[var(--card-border)] pt-2.5">
                <span class="font-mono text-[11px] text-[var(--muted-foreground)]">{{ review.createdAt | date: 'd MMM' }}</span>
                @if (review.status !== 'REMOVED') {
                  <button
                    type="button"
                    (click)="removeTarget.set(review.id)"
                    class="btn-danger focus-ring rounded-md px-2.5 py-1 text-xs font-medium"
                  >
                    Remove
                  </button>
                }
              </div>
            </div>
          }
        </div>
      }

      @if (removeTarget()) {
        <app-confirm-dialog
          title="Remove this review?"
          description="The review will be archived, not permanently deleted, and the worker's rating average will be recalculated."
          [requireReason]="true"
          (confirmed)="onRemoveConfirmed($event)"
          (cancelled)="removeTarget.set(null)"
        />
      }
    </div>
  `,
})
export class ReviewQueueComponent implements OnInit {
  private store = inject(Store);

  reviews = this.store.selectSignal(selectReviewsList);
  statusFilter = this.store.selectSignal(selectReviewsStatusFilter);
  status = this.store.selectSignal(selectReviewsStatus);
  error = this.store.selectSignal(selectReviewsError);
  removeTarget = signal<string | null>(null);

  ngOnInit(): void {
    this.store.dispatch(ReviewsActions.loadReviews());
  }

  reload(): void {
    this.store.dispatch(ReviewsActions.loadReviews());
  }

  setFilter(statusFilter: string): void {
    this.store.dispatch(ReviewsActions.setStatusFilter({ statusFilter }));
  }

  stars(rating: number): string {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  }

  onRemoveConfirmed(reason: string): void {
    this.store.dispatch(ReviewsActions.removeReview({ id: this.removeTarget()!, reason }));
    this.removeTarget.set(null);
  }
}
