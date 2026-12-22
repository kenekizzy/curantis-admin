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
    <div class="fade-in max-w-2xl">
      @if (submission(); as s) {
        <div class="surface-card rounded-xl p-5">
          <div class="mb-4 flex items-center justify-between border-b border-[var(--card-border)] pb-3">
            <div>
              <h1 class="text-base font-semibold text-[var(--foreground)]">{{ s.workerName }}</h1>
              <p class="text-xs text-[var(--muted-foreground)]">Side-by-side identity &amp; biometric review</p>
            </div>
            <span class="badge badge-primary font-mono">{{ s.workerType }}</span>
          </div>

          <h2 class="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            Identity documents
          </h2>
          <div class="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div class="doc-canvas rounded-xl p-4 text-center">
              <img [src]="s.idDocUrl" alt="Submitted government ID document" class="mx-auto max-h-48 rounded-lg" />
              <p class="mt-2.5 text-xs font-medium text-[var(--muted-foreground)]">National ID</p>
            </div>
            <div class="doc-canvas rounded-xl p-4 text-center">
              <img [src]="s.selfieUrl" alt="Submitted live selfie photo" class="mx-auto max-h-48 rounded-lg" />
              <p class="mt-2.5 text-xs font-medium text-[var(--muted-foreground)]">Live selfie</p>
            </div>
          </div>

          <h2 class="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Decision</h2>
          <textarea
            [(ngModel)]="note"
            placeholder="Admin note (required to reject)"
            class="input-field mb-4 w-full rounded-lg p-2.5 text-xs"
            rows="2"
          ></textarea>

          <div class="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              type="button"
              (click)="decide(s.id, 'approve')"
              class="btn-primary focus-ring rounded-lg py-2 text-xs font-semibold"
            >
              Approve &amp; Verify
            </button>
            <button
              type="button"
              (click)="decide(s.id, 'reject')"
              [disabled]="!note().trim()"
              class="btn-danger focus-ring rounded-lg py-2 text-xs font-semibold"
            >
              Reject
            </button>
            <button
              type="button"
              (click)="decide(s.id, 'request_docs')"
              class="btn-secondary focus-ring rounded-lg py-2 text-xs font-medium"
            >
              Request docs
            </button>
          </div>
        </div>
      } @else {
        <p class="text-xs text-[var(--muted-foreground)]">Submission not found.</p>
      }
    </div>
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
