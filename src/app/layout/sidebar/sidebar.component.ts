import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="w-[180px] flex-shrink-0 border-r border-gray-200 bg-gray-50 py-3 dark:border-gray-800 dark:bg-gray-950">
      <a routerLink="/dashboard" routerLinkActive="text-(--color-brand-600) bg-(--color-brand-100)"
         class="flex items-center gap-2 px-3.5 py-1.5 text-xs text-gray-600 dark:text-gray-300">
        Dashboard
      </a>
      <!-- Verification, Bookings, Payments, Reviews, Reports, Chat, Analytics
           links added incrementally in later phases -->
    </nav>
  `,
})
export class SidebarComponent {}
