import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { VerificationActions } from '../store/verification.actions';
import { selectVerificationError, selectVerificationQueue, selectVerificationStatus } from '../store/verification.selectors';
import { StateMessageComponent } from '../../../shared/components/state-message/state-message.component';

@Component({
  selector: 'app-verification-queue',
  standalone: true,
  imports: [DatePipe, StateMessageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fade-in space-y-5">
      @if (status() === 'loading') {
        <p class="text-xs text-[var(--muted-foreground)]">Loading...</p>
      } @else if (status() === 'error') {
        <app-state-message
          variant="error"
          title="Couldn't load the verification queue"
          message="The request failed unexpectedly. Check your connection and try again."
          [detail]="error()"
          (retry)="reload()"
        />
      } @else if (pendingOldestFirst().length === 0) {
        <app-state-message variant="empty" title="Queue is clear" message="No pending submissions right now." />
      } @else {
        <div class="surface-card overflow-hidden rounded-xl">
          <div class="overflow-x-auto">
            <table class="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead>
                <tr class="table-head-row">
                  <th class="px-5 py-3">Worker</th>
                  <th class="px-5 py-3">Type</th>
                  <th class="px-5 py-3">Submitted</th>
                  <th class="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                @for (submission of pendingOldestFirst(); track submission.id) {
                  <tr class="table-row">
                    <td class="px-5 py-3.5 font-medium text-[var(--foreground)]">{{ submission.workerName }}</td>
                    <td class="px-5 py-3.5">
                      <span class="badge badge-neutral font-mono">{{ submission.workerType }}</span>
                    </td>
                    <td class="px-5 py-3.5 text-[var(--muted-foreground)]">
                      {{ submission.createdAt | date: 'd MMM y, HH:mm' }}
                    </td>
                    <td class="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        (click)="review(submission.id)"
                        class="btn-primary focus-ring rounded-md px-3 py-1 text-xs font-semibold"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>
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

  reload(): void {
    this.store.dispatch(VerificationActions.loadQueue());
  }

  review(id: string): void {
    this.router.navigate(['/verification', id]);
  }
}
