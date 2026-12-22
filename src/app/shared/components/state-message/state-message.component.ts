import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-state-message',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="surface-card fade-in flex flex-col items-center gap-3 rounded-xl px-6 py-10 text-center"
      [style.border-color]="variant() === 'error' ? 'color-mix(in srgb, var(--error) 40%, transparent)' : null"
    >
      <div
        class="flex h-10 w-10 items-center justify-center rounded-full"
        [class]="variant() === 'error' ? 'badge-error' : 'surface-subtle text-[var(--muted-foreground)]'"
      >
        @if (variant() === 'error') {
          <svg viewBox="0 0 24 24" fill="none" class="h-5 w-5">
            <path d="M12 3l10 17.5H2L12 3z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
            <path d="M12 9.5v5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
            <circle cx="12" cy="17.2" r="1" fill="currentColor" />
          </svg>
        } @else {
          <svg viewBox="0 0 24 24" fill="none" class="h-5 w-5">
            <path d="M3.5 12h5l1.5 3h4l1.5-3h5" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
            <path
              d="M4.8 5.5h14.4L21 12v6.5c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2V12L4.8 5.5z"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linejoin="round"
            />
          </svg>
        }
      </div>
      <p class="m-0 text-sm font-semibold text-[var(--foreground)]">{{ title() }}</p>
      <p class="m-0 max-w-[36ch] text-xs leading-relaxed text-[var(--muted-foreground)]">{{ message() }}</p>
      @if (detail()) {
        <p class="surface-subtle m-0 rounded-md px-2.5 py-1.5 font-mono text-[11px] text-[var(--muted-foreground)]">
          {{ detail() }}
        </p>
      }
      @if (variant() === 'error') {
        <button
          type="button"
          (click)="retry.emit()"
          class="btn-primary focus-ring mt-1 rounded-lg px-4 py-1.5 text-xs font-semibold"
        >
          Try again
        </button>
      }
    </div>
  `,
})
export class StateMessageComponent {
  variant = input<'error' | 'empty'>('empty');
  title = input('');
  message = input('');
  detail = input<string | null>(null);

  retry = output<void>();
}
