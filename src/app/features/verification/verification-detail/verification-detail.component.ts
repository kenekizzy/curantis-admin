import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { ActivatedRoute } from '@angular/router';
import { VerificationActions } from '../store/verification.actions';
import { selectVerificationQueue } from '../store/verification.selectors';

@Component({
  selector: 'app-verification-detail',
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (submission(); as s) {
      <div class="max-w-xl rounded-(--radius-card) border border-(--color-surface-700) bg-(--color-surface-800) p-4">
        <h1 class="mb-3 text-sm font-medium text-gray-100">{{ s.workerName }} ({{ s.workerType }})</h1>

        <h2 class="mb-2 text-xs font-semibold text-gray-300">Identity documents</h2>
        <div class="mb-4 grid grid-cols-2 gap-2">
          <div class="rounded-md border border-(--color-surface-700) bg-(--color-surface-900) p-5 text-center">
            <img [src]="s.idDocUrl" alt="Submitted government ID document" class="mx-auto max-h-40" />
            <p class="mt-2 text-[10px] text-gray-500">National ID</p>
          </div>
          <div class="rounded-md border border-(--color-surface-700) bg-(--color-surface-900) p-5 text-center">
            <img [src]="s.selfieUrl" alt="Submitted live selfie photo" class="mx-auto max-h-40" />
            <p class="mt-2 text-[10px] text-gray-500">Live selfie</p>
          </div>
        </div>

        <h2 class="mb-2 text-xs font-semibold text-gray-300">Decision</h2>
        <textarea
          [(ngModel)]="note"
          placeholder="Admin note (required to reject)"
          class="mb-3 w-full rounded-md border border-(--color-surface-600) bg-(--color-surface-900) p-2 text-xs text-gray-100"
          rows="2"
        ></textarea>

        <div class="grid grid-cols-3 gap-1.5">
          <button (click)="decide(s.id, 'approve')" class="rounded-md bg-green-100 py-1.5 text-xs text-green-700">
            Approve
          </button>
          <button
            (click)="decide(s.id, 'reject')"
            [disabled]="!note().trim()"
            class="rounded-md bg-red-100 py-1.5 text-xs text-red-700 disabled:opacity-40"
          >
            Reject
          </button>
          <button
            (click)="decide(s.id, 'request_docs')"
            class="rounded-md border border-(--color-surface-600) py-1.5 text-xs text-gray-400 hover:bg-(--color-surface-700)"
          >
            Request docs
          </button>
        </div>
      </div>
    } @else {
      <p class="text-xs text-gray-500">Submission not found.</p>
    }
  `,
})
export class VerificationDetailComponent implements OnInit {
  private store = inject(Store);
  private route = inject(ActivatedRoute);

  private submissionId = this.route.snapshot.paramMap.get('id') ?? '';
  private queue = this.store.selectSignal(selectVerificationQueue);
  submission = computed(() => this.queue().find((s) => s.id === this.submissionId));

  note = signal('');

  ngOnInit(): void {
    if (this.queue().length === 0) {
      this.store.dispatch(VerificationActions.loadQueue());
    }
  }

  decide(id: string, decision: 'approve' | 'reject' | 'request_docs'): void {
    this.store.dispatch(VerificationActions.review({ id, decision, note: this.note().trim() || undefined }));
  }
}
