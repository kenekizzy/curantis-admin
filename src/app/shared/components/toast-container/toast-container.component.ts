import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="surface-card fade-in pointer-events-auto flex items-center gap-2.5 rounded-lg px-4 py-2.5 text-xs font-medium text-[var(--foreground)] shadow-lg"
        >
          <span
            class="badge uppercase"
            [class]="toast.variant === 'success' ? 'badge-success' : 'badge-error'"
          >
            {{ toast.variant }}
          </span>
          <span>{{ toast.message }}</span>
        </div>
      }
    </div>
  `,
})
export class ToastContainerComponent {
  protected toastService = inject(ToastService);
}
