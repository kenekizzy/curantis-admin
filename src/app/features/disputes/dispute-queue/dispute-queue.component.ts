import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { DisputesActions } from '../store/disputes.actions';
import { selectDisputesError, selectDisputesList, selectDisputesStatus } from '../store/disputes.selectors';
import { HasRoleDirective } from '../../../shared/directives/has-role.directive';

const SLA_HOURS = 72;

@Component({
  selector: 'app-dispute-queue',
  standalone: true,
  imports: [DecimalPipe, HasRoleDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="mb-3 text-base font-medium text-gray-100">Disputes</h1>

    @if (status() === 'loading') {
      <p class="text-xs text-gray-500">Loading...</p>
    } @else if (status() === 'error') {
      <p class="text-xs text-red-400">{{ error() }}</p>
    } @else if (disputes().length === 0) {
      <p class="text-xs text-gray-500">No open disputes.</p>
    } @else {
      <div class="flex flex-col gap-2">
        @for (dispute of disputes(); track dispute.id) {
          <div
            class="rounded-(--radius-card) border p-3"
            [class]="isOverdue(dispute.raisedAt) ? 'border-red-700' : 'border-(--color-surface-700)'"
          >
            <div class="flex items-center justify-between">
              <div class="text-xs text-gray-100">
                <span class="font-medium">{{ dispute.clientName }}</span> vs
                <span class="font-medium">{{ dispute.workerName }}</span>
              </div>
              @if (isOverdue(dispute.raisedAt)) {
                <span class="badge bg-red-100 text-red-700">Overdue — {{ hoursOpen(dispute.raisedAt) }}hrs</span>
              }
            </div>
            <div class="mt-1 flex items-center justify-between text-[11px] text-gray-500">
              <span>₦{{ +dispute.amountKobo / 100 | number }} held</span>
              <ng-container *hasRole="['SUPER_ADMIN', 'SUPPORT_AGENT']">
                <button (click)="resolve(dispute.bookingId)" class="text-(--color-brand-600)">Resolve</button>
              </ng-container>
            </div>
          </div>
        }
      </div>
    }
  `,
})
export class DisputeQueueComponent implements OnInit {
  private store = inject(Store);
  private router = inject(Router);

  disputes = this.store.selectSignal(selectDisputesList);
  status = this.store.selectSignal(selectDisputesStatus);
  error = this.store.selectSignal(selectDisputesError);

  ngOnInit(): void {
    this.store.dispatch(DisputesActions.loadDisputes());
  }

  resolve(bookingId: string): void {
    this.router.navigate(['/disputes', bookingId, 'resolve']);
  }

  hoursOpen(raisedAt: string): number {
    return Math.floor((Date.now() - new Date(raisedAt).getTime()) / (1000 * 60 * 60));
  }

  isOverdue(raisedAt: string): boolean {
    return this.hoursOpen(raisedAt) > SLA_HOURS;
  }
}
