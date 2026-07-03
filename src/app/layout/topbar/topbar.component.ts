import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-topbar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="flex h-14 flex-shrink-0 items-center justify-between border-b border-gray-200 px-4 dark:border-gray-800">
      <span class="text-sm font-semibold text-(--color-brand-900)">CareGiverNG Admin</span>
      <!-- Search, notifications, and user menu added in later phases -->
    </header>
  `,
})
export class TopbarComponent {}
