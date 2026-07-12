import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { VerificationActions } from '../store/verification.actions';
import { selectVerificationError, selectVerificationQueue, selectVerificationStatus } from '../store/verification.selectors';

@Component({
  selector: 'app-verification-queue',
  standalone: true,
  imports: [DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="mb-3 text-base font-medium text-gray-100">Verification Queue</h1>

    @if (status() === 'loading') {
      <p class="text-xs text-gray-500">Loading...</p>
    } @else if (status() === 'error') {
      <p class="text-xs text-red-400">{{ error() }}</p>
    } @else if (pendingOldestFirst().length === 0) {
      <p class="text-xs text-gray-500">No pending submissions.</p>
    } @else {
      <table class="w-full text-xs">
        <thead>
          <tr class="border-b border-(--color-surface-700) text-left text-gray-500">
            <th class="py-2 font-normal">Worker</th>
            <th class="font-normal">Type</th>
            <th class="font-normal">Submitted</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          @for (submission of pendingOldestFirst(); track submission.id) {
            <tr class="border-b border-(--color-surface-800)">
              <td class="py-2 text-gray-100">{{ submission.workerName }}</td>
              <td class="text-gray-500">{{ submission.workerType }}</td>
              <td class="text-gray-500">{{ submission.createdAt | date: 'd MMM y, HH:mm' }}</td>
              <td><button (click)="review(submission.id)" class="text-(--color-brand-600)">Review</button></td>
            </tr>
          }
        </tbody>
      </table>
    }
  `,
})
export class VerificationQueueComponent implements OnInit {
  private store = inject(Store);
  private router = inject(Router);

  private queue = this.store.selectSignal(selectVerificationQueue);
  status = this.store.selectSignal(selectVerificationStatus);
  error = this.store.selectSignal(selectVerificationError);

  pendingOldestFirst = computed(() =>
    [...this.queue()]
      .filter((s) => s.status === 'PENDING')
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
  );

  ngOnInit(): void {
    this.store.dispatch(VerificationActions.loadQueue());
  }

  review(id: string): void {
    this.router.navigate(['/verification', id]);
  }
}
