import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { DisputesActions } from '../store/disputes.actions';
import { selectDisputesError, selectDisputesList, selectDisputesStatus } from '../store/disputes.selectors';
import { HasRoleDirective } from '../../../shared/directives/has-role.directive';
import { StateMessageComponent } from '../../../shared/components/state-message/state-message.component';

const SLA_HOURS = 72;

@Component({
  selector: 'app-dispute-queue',
  standalone: true,
  imports: [DecimalPipe, HasRoleDirective, StateMessageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fade-in space-y-4">
      @if (status() === 'loading') {
        <p class="text-xs text-[var(--muted-foreground)]">Loading...</p>
      } @else if (status() === 'error') {
        <app-state-message
          variant="error"
          title="Couldn't load disputes"
          message="The request failed unexpectedly. Check your connection and try again."
          [detail]="error()"
          (retry)="reload()"
        />
      } @else if (disputes().length === 0) {
        <app-state-message variant="empty" title="No open disputes" message="Nothing needs your attention right now." />
      } @else {
        <div class="grid grid-cols-1 gap-3">
          @for (dispute of disputes(); track dispute.id) {
            <div
              class="surface-card rounded-xl p-4 transition-colors hover:bg-[var(--content)]/40"
              [style.border-color]="isOverdue(dispute.raisedAt) ? 'color-mix(in srgb, var(--error) 55%, transparent)' : null"
            >
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="text-sm text-[var(--foreground)]">
                  <span class="font-semibold">{{ dispute.clientName }}</span>
                  <span class="mx-1.5 text-[var(--muted-foreground)]">vs</span>
                  <span class="font-semibold">{{ dispute.workerName }}</span>
                </div>
                @if (isOverdue(dispute.raisedAt)) {
                  <span class="badge badge-error tabular-nums">Overdue — {{ hoursOpen(dispute.raisedAt) }}hrs</span>
                } @else {
                  <span class="badge badge-warning tabular-nums">{{ hoursOpen(dispute.raisedAt) }}hrs open</span>
                }
              </div>
              <div class="mt-2.5 flex items-center justify-between text-xs text-[var(--muted-foreground)]">
                <span class="font-medium tabular-nums text-[var(--foreground)]">
                  ₦{{ +dispute.amountKobo / 100 | number }} held in escrow
                </span>
                <ng-container *hasRole="['SUPER_ADMIN', 'SUPPORT_AGENT']">
                  <button
                    type="button"
                    (click)="resolve(dispute.bookingId)"
                    class="btn-primary focus-ring rounded-md px-3 py-1.5 text-xs font-semibold"
                  >
                    Resolve
                  </button>
                </ng-container>
              </div>
            </div>
          }
        </div>
      }
    </div>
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

  reload(): void {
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
