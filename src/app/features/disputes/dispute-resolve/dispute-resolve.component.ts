import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { ActivatedRoute } from '@angular/router';
import { DisputesActions } from '../store/disputes.actions';
import { selectDisputesList } from '../store/disputes.selectors';
import { ResolutionDecision } from '../services/disputes.models';

@Component({
  selector: 'app-dispute-resolve',
  standalone: true,
  imports: [DecimalPipe, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fade-in max-w-xl space-y-5">
      @if (dispute(); as d) {
        <div class="surface-card rounded-xl p-5">
          <h2 class="mb-4 border-b border-[var(--card-border)] pb-3 text-sm font-semibold text-[var(--foreground)]">
            Dispute details
          </h2>
          <dl class="grid grid-cols-2 gap-y-2.5 text-xs">
            <dt class="text-[var(--muted-foreground)]">Booking</dt>
            <dd class="font-mono font-medium text-[var(--foreground)]">{{ d.bookingId }}</dd>
            <dt class="text-[var(--muted-foreground)]">Client</dt>
            <dd class="font-medium text-[var(--foreground)]">{{ d.clientName }}</dd>
            <dt class="text-[var(--muted-foreground)]">Worker</dt>
            <dd class="font-medium text-[var(--foreground)]">{{ d.workerName }}</dd>
            <dt class="text-[var(--muted-foreground)]">Amount held</dt>
            <dd class="font-semibold tabular-nums text-[var(--foreground)]">₦{{ +d.amountKobo / 100 | number }}</dd>
          </dl>

          @if (d.clientStatement || d.workerStatement) {
            <div class="mt-4 space-y-2.5 border-t border-[var(--card-border)] pt-4">
              <h3 class="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Statements</h3>
              @if (d.clientStatement) {
                <div class="surface-subtle rounded-lg p-3 text-xs text-[var(--muted-foreground)]">
                  <span class="font-semibold text-[var(--foreground)]">Client:</span> {{ d.clientStatement }}
                </div>
              }
              @if (d.workerStatement) {
                <div class="surface-subtle rounded-lg p-3 text-xs text-[var(--muted-foreground)]">
                  <span class="font-semibold text-[var(--foreground)]">Worker:</span> {{ d.workerStatement }}
                </div>
              }
            </div>
          }
        </div>

        <div class="surface-card rounded-xl p-5">
          <h2 class="mb-4 border-b border-[var(--card-border)] pb-3 text-sm font-semibold text-[var(--foreground)]">
            Escrow resolution
          </h2>

          <label class="mb-1.5 block text-xs font-medium text-[var(--muted-foreground)]">Decision</label>
          <select
            [(ngModel)]="decision"
            class="input-field mb-4 w-full rounded-lg px-3 py-2 text-xs"
          >
            <option value="refund_client">Full refund to client</option>
            <option value="partial_refund">Partial refund (specify amount)</option>
            <option value="release_to_worker">Release full payment to worker</option>
            <option value="escalate">Escalate to Super Admin</option>
          </select>

          @if (decision() === 'partial_refund') {
            <label class="mb-1.5 block text-xs font-medium text-[var(--muted-foreground)]">Refund amount (₦)</label>
            <input
              [(ngModel)]="refundAmount"
              type="number"
              class="input-field mb-4 w-full rounded-lg px-3 py-2 text-xs tabular-nums"
            />
          }

          <label class="mb-1.5 block text-xs font-medium text-[var(--muted-foreground)]">Written outcome (required)</label>
          <textarea
            [(ngModel)]="outcome"
            rows="3"
            placeholder="Explain the decision to both parties…"
            class="input-field mb-4 w-full rounded-lg p-2.5 text-xs"
          ></textarea>

          <button
            type="button"
            (click)="resolve(d.bookingId)"
            [disabled]="!outcome().trim()"
            class="btn-primary focus-ring w-full rounded-lg py-2 text-xs font-semibold"
          >
            Resolve dispute
          </button>
        </div>
      } @else {
        <p class="text-xs text-[var(--muted-foreground)]">Dispute not found.</p>
      }
    </div>
  `,
})
export class DisputeResolveComponent implements OnInit {
  private store = inject(Store);
  private route = inject(ActivatedRoute);

  private bookingId = this.route.snapshot.paramMap.get('bookingId') ?? '';
  private disputes = this.store.selectSignal(selectDisputesList);
  dispute = computed(() => this.disputes().find((d) => d.bookingId === this.bookingId));

  decision = signal<ResolutionDecision>('refund_client');
  refundAmount = signal<number | null>(null);
  outcome = signal('');

  ngOnInit(): void {
    if (this.disputes().length === 0) {
      this.store.dispatch(DisputesActions.loadDisputes());
    }
  }

  resolve(bookingId: string): void {
    this.store.dispatch(
      DisputesActions.resolve({
        bookingId,
        decision: this.decision(),
        outcome: this.outcome().trim(),
        refundAmountKobo:
          this.decision() === 'partial_refund' && this.refundAmount() ? String(this.refundAmount()! * 100) : undefined,
      }),
    );
  }
}
