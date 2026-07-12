import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div class="w-full max-w-sm rounded-(--radius-card) border border-(--color-surface-700) bg-(--color-surface-900) p-5">
        <h2 class="mb-1 text-sm font-medium text-gray-100">{{ title() }}</h2>
        <p class="mb-3 text-xs text-gray-500">{{ description() }}</p>

        @if (requireReason()) {
          <textarea
            [(ngModel)]="reason"
            placeholder="Reason (required)"
            class="mb-3 w-full rounded-md border border-(--color-surface-600) bg-(--color-surface-800) p-2 text-xs text-gray-100"
            rows="2"
          ></textarea>
        }

        <div class="flex justify-end gap-2">
          <button (click)="cancelled.emit()" class="rounded-md border border-(--color-surface-600) px-3 py-1.5 text-xs text-gray-400 hover:bg-(--color-surface-800)">
            Cancel
          </button>
          <button
            (click)="confirm()"
            [disabled]="requireReason() && !reason().trim()"
            class="rounded-md bg-red-600 px-3 py-1.5 text-xs text-white disabled:opacity-40"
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
