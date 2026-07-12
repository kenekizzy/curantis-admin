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
    @if (dispute(); as d) {
      <div class="max-w-lg rounded-(--radius-card) border border-(--color-surface-700) bg-(--color-surface-800) p-4">
        <h2 class="mb-2 text-xs font-semibold text-gray-300">Dispute details</h2>
        <dl class="grid grid-cols-2 gap-y-2 text-xs">
          <dt class="text-gray-500">Booking</dt>
          <dd class="font-mono text-gray-100">{{ d.bookingId }}</dd>
          <dt class="text-gray-500">Client</dt>
          <dd class="text-gray-100">{{ d.clientName }}</dd>
          <dt class="text-gray-500">Worker</dt>
          <dd class="text-gray-100">{{ d.workerName }}</dd>
          <dt class="text-gray-500">Amount held</dt>
          <dd class="text-gray-100">₦{{ +d.amountKobo / 100 | number }}</dd>
        </dl>

        @if (d.clientStatement || d.workerStatement) {
          <h2 class="mb-2 mt-4 text-xs font-semibold text-gray-300">Statements</h2>
          @if (d.clientStatement) {
            <p class="mb-2 text-xs text-gray-300"><span class="font-medium text-gray-100">Client:</span> {{ d.clientStatement }}</p>
          }
          @if (d.workerStatement) {
            <p class="text-xs text-gray-300"><span class="font-medium text-gray-100">Worker:</span> {{ d.workerStatement }}</p>
          }
        }
      </div>

      <div class="mt-4 max-w-lg rounded-(--radius-card) border border-(--color-surface-700) bg-(--color-surface-800) p-4">
        <h2 class="mb-2 text-xs font-semibold text-gray-300">Resolution</h2>

        <label class="mb-1 block text-xs text-gray-500">Decision</label>
        <select
          [(ngModel)]="decision"
          class="mb-3 w-full rounded-md border border-(--color-surface-600) bg-(--color-surface-900) px-2.5 py-1.5 text-xs text-gray-100"
        >
          <option value="refund_client">Full refund to client</option>
          <option value="partial_refund">Partial refund (specify amount)</option>
          <option value="release_to_worker">Release full payment to worker</option>
          <option value="escalate">Escalate to Super Admin</option>
        </select>

        @if (decision() === 'partial_refund') {
          <label class="mb-1 block text-xs text-gray-500">Refund amount (₦)</label>
          <input
            [(ngModel)]="refundAmount"
            type="number"
            class="mb-3 w-full rounded-md border border-(--color-surface-600) bg-(--color-surface-900) px-2.5 py-1.5 text-xs text-gray-100"
          />
        }

        <label class="mb-1 block text-xs text-gray-500">Written outcome (required)</label>
        <textarea
          [(ngModel)]="outcome"
          rows="3"
          placeholder="Explain the decision to both parties…"
          class="mb-3 w-full rounded-md border border-(--color-surface-600) bg-(--color-surface-900) p-2 text-xs text-gray-100"
        ></textarea>

        <button
          (click)="resolve(d.bookingId)"
          [disabled]="!outcome().trim()"
          class="w-full rounded-md bg-(--color-brand-600) py-1.5 text-xs font-medium text-white disabled:opacity-50"
        >
          Resolve dispute
        </button>
      </div>
    } @else {
      <p class="text-xs text-gray-500">Dispute not found.</p>
    }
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
