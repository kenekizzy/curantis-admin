import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type LogoSize = 'sm' | 'md' | 'lg';

// Unique SVG gradient ID per mounted instance so multiple <app-logo> tags on
// the same view never collide on <linearGradient id="...">.
let nextGradientId = 0;

const ICON_SIZE_CLASS: Record<LogoSize, string> = {
  sm: 'h-8 w-8',
  md: 'h-9 w-9',
  lg: 'h-10 w-10',
};

const TITLE_SIZE_CLASS: Record<LogoSize, string> = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
};

const SUBTITLE_SIZE_CLASS: Record<LogoSize, string> = {
  sm: 'mt-0.5 text-[11px]',
  md: 'mt-0.5 text-xs',
  lg: 'mt-1 text-xs',
};

// Reusable Curantis Admin brand lockup: minimal geometric "C" arc integrated
// with a clinical heartbeat/ECG pulse mark in Clinical Blue (#2563EB) with
// emerald (#10B981) live-pulse accent, paired with theme-adaptive typography.
@Component({
  selector: 'app-logo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="inline-flex items-center gap-2.5 select-none"
      [attr.role]="showWordmark() ? null : 'img'"
      [attr.aria-label]="showWordmark() ? null : 'Curantis Admin'"
    >
      <svg
        [class]="iconClass()"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        [attr.aria-hidden]="showWordmark() ? 'true' : null"
      >
        <defs>
          <linearGradient [attr.id]="gradientId" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#3B82F6" />
            <stop offset="55%" stop-color="#2563EB" />
            <stop offset="100%" stop-color="#1D4ED8" />
          </linearGradient>
        </defs>
        <rect x="1" y="1" width="30" height="30" rx="8.5" [attr.fill]="'url(#' + gradientId + ')'" />
        <rect
          x="1.5"
          y="1.5"
          width="29"
          height="29"
          rx="8"
          stroke="#FFFFFF"
          stroke-opacity="0.18"
          stroke-width="1"
        />
        <!-- Open geometric "C" arc -->
        <path
          d="M21.2 10.2A8.4 8.4 0 1 0 21.2 21.8"
          stroke="#FFFFFF"
          stroke-width="2.6"
          stroke-linecap="round"
        />
        <!-- Heartbeat / ECG pulse flowing through the open mouth of the C -->
        <path
          d="M10.4 16H12.8L14.8 11.4L17.5 20.6L19.6 16H23.6"
          stroke="#FFFFFF"
          stroke-width="2.1"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <!-- Emerald live-care pulse node -->
        <circle cx="25.3" cy="16" r="1.5" fill="#34D399" />
      </svg>

      @if (showWordmark()) {
        <div class="min-w-0">
          <div [class]="titleClass()">
            <span class="text-[var(--foreground)]">Curantis</span>{{ ' ' }}<span class="font-semibold text-[var(--primary)]">Admin</span>
          </div>
          @if (subtitle(); as sub) {
            <div [class]="subtitleClass()">{{ sub }}</div>
          }
        </div>
      }
    </div>
  `,
})
export class LogoComponent {
  readonly size = input<LogoSize>('md');
  readonly showWordmark = input<boolean>(true);
  readonly subtitle = input<string | null>(null);

  protected readonly gradientId = `curantis-logo-grad-${++nextGradientId}`;

  protected readonly iconClass = computed(() => `${ICON_SIZE_CLASS[this.size()]} flex-none shadow-sm rounded-lg`);
  protected readonly titleClass = computed(
    () => `${TITLE_SIZE_CLASS[this.size()]} font-semibold leading-none tracking-tight`,
  );
  protected readonly subtitleClass = computed(
    () => `${SUBTITLE_SIZE_CLASS[this.size()]} leading-none text-[var(--muted-foreground)]`,
  );
}
