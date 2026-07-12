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

@Component({
  selector: 'app-review-queue',
  standalone: true,
  imports: [DatePipe, ConfirmDialogComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-3 flex items-center justify-between">
      <h1 class="text-base font-medium text-gray-100">Review moderation</h1>
      <div class="flex gap-1.5 text-xs">
        <button
          (click)="setFilter('FLAGGED')"
          class="rounded-md px-2.5 py-1"
          [class]="statusFilter() === 'FLAGGED' ? 'bg-(--color-brand-600) text-white' : 'border border-(--color-surface-600) text-gray-300'"
        >
          Flagged
        </button>
        <button
          (click)="setFilter('')"
          class="rounded-md px-2.5 py-1"
          [class]="statusFilter() === '' ? 'bg-(--color-brand-600) text-white' : 'border border-(--color-surface-600) text-gray-300'"
        >
          All
        </button>
      </div>
    </div>

    @if (status() === 'loading') {
      <p class="text-xs text-gray-500">Loading...</p>
    } @else if (status() === 'error') {
      <p class="text-xs text-red-400">{{ error() }}</p>
    } @else if (reviews().length === 0) {
      <p class="text-xs text-gray-500">No reviews found.</p>
    } @else {
      <div class="flex flex-col gap-2">
        @for (review of reviews(); track review.id) {
          <div class="rounded-(--radius-card) border border-(--color-surface-700) bg-(--color-surface-800) p-3">
            <div class="flex items-center justify-between text-xs">
              <span class="text-gray-100">{{ review.clientName }} → {{ review.workerName }}</span>
              <span class="text-amber-400">{{ stars(review.rating) }}</span>
            </div>
            @if (review.body) {
              <p class="mt-1 text-[11px] text-gray-400">{{ review.body }}</p>
            }
            <div class="mt-2 flex items-center justify-between">
              <span class="text-[10px] text-gray-600">{{ review.createdAt | date: 'd MMM' }}</span>
              @if (review.status !== 'REMOVED') {
                <button (click)="removeTarget.set(review.id)" class="text-[10px] text-red-400">Remove</button>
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
