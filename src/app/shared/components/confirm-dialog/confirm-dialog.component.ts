import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

// Generic modal confirmation used for destructive/status-changing actions.
// Note: tests query buttons by index ([0] = Cancel, [1] = Confirm).
@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[1px]">
      <div class="surface-card fade-in w-full max-w-sm rounded-xl p-5 shadow-xl">
        <h2 class="mb-1 text-sm font-semibold text-[var(--foreground)]">{{ title() }}</h2>
        <p class="mb-4 text-xs leading-relaxed text-[var(--muted-foreground)]">{{ description() }}</p>

        @if (requireReason()) {
          <textarea
            [(ngModel)]="reason"
            placeholder="Reason (required)"
            class="input-field mb-4 w-full rounded-lg p-2.5 text-xs"
            rows="2"
          ></textarea>
        }

        <div class="flex justify-end gap-2">
          <button
            type="button"
            (click)="cancelled.emit()"
            class="btn-secondary focus-ring rounded-lg px-3.5 py-1.5 text-xs font-medium"
          >
            Cancel
          </button>
          <button
            type="button"
            (click)="confirm()"
            [disabled]="requireReason() && !reason().trim()"
            class="btn-danger focus-ring rounded-lg px-3.5 py-1.5 text-xs font-semibold"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  `,
})
export class ConfirmDialogComponent {
  title = input('');
  description = input('');
  requireReason = input(false);

  confirmed = output<string>();
  cancelled = output<void>();

  reason = signal('');

  confirm(): void {
    this.confirmed.emit(this.reason());
  }
}
