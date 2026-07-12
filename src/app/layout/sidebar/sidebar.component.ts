import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { HasRoleDirective } from '../../shared/directives/has-role.directive';

interface ComingSoonNavItem {
  readonly label: string;
  readonly icon: string;
  readonly badge?: number;
}

// Visual placeholders only — real links/badges land as each phase ships its feature store.
const COMING_SOON_ITEMS: readonly ComingSoonNavItem[] = [{ label: 'Analytics', icon: '📈' }];

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, HasRoleDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="flex w-[220px] flex-shrink-0 flex-col gap-0.5 border-r border-(--color-surface-700) bg-(--color-surface-900) py-4">
      <a
        routerLink="/dashboard"
        routerLinkActive="bg-(--color-brand-100) text-(--color-brand-900)"
        [routerLinkActiveOptions]="{ exact: true }"
        class="mx-2 flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium text-gray-300 hover:bg-(--color-surface-800)"
      >
        <span>📊</span> Dashboard
      </a>
      <ng-container *hasRole="['SUPER_ADMIN']">
        <a
          routerLink="/users"
          routerLinkActive="bg-(--color-brand-100) text-(--color-brand-900)"
          class="mx-2 flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium text-gray-300 hover:bg-(--color-surface-800)"
        >
          <span>👥</span> Users
        </a>
      </ng-container>
      <ng-container *hasRole="['SUPER_ADMIN', 'VERIFICATION_OFFICER']">
        <a
          routerLink="/verification"
          routerLinkActive="bg-(--color-brand-100) text-(--color-brand-900)"
          class="mx-2 flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium text-gray-300 hover:bg-(--color-surface-800)"
        >
          <span>✅</span> Verification
        </a>
      </ng-container>
      <a
        routerLink="/bookings"
        routerLinkActive="bg-(--color-brand-100) text-(--color-brand-900)"
        class="mx-2 flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium text-gray-300 hover:bg-(--color-surface-800)"
      >
        <span>📅</span> Bookings
      </a>
      <a
        routerLink="/disputes"
        routerLinkActive="bg-(--color-brand-100) text-(--color-brand-900)"
        class="mx-2 flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium text-gray-300 hover:bg-(--color-surface-800)"
      >
        <span>⚖️</span> Disputes
      </a>
      <ng-container *hasRole="['SUPER_ADMIN', 'FINANCE_OFFICER']">
        <a
          routerLink="/payments"
          routerLinkActive="bg-(--color-brand-100) text-(--color-brand-900)"
          class="mx-2 flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium text-gray-300 hover:bg-(--color-surface-800)"
        >
          <span>💳</span> Payments
        </a>
      </ng-container>
      <a
        routerLink="/reviews"
        routerLinkActive="bg-(--color-brand-100) text-(--color-brand-900)"
        class="mx-2 flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium text-gray-300 hover:bg-(--color-surface-800)"
      >
        <span>⭐</span> Reviews
      </a>
      <a
        routerLink="/reports"
        routerLinkActive="bg-(--color-brand-100) text-(--color-brand-900)"
        class="mx-2 flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium text-gray-300 hover:bg-(--color-surface-800)"
      >
        <span>🚨</span> Reports
      </a>
      <a
        routerLink="/chat"
        routerLinkActive="bg-(--color-brand-100) text-(--color-brand-900)"
        class="mx-2 flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium text-gray-300 hover:bg-(--color-surface-800)"
      >
        <span>💬</span> Chat
      </a>

      <div class="mx-2 mt-2 flex flex-col gap-0.5 border-t border-(--color-surface-700) pt-2">
        @for (item of comingSoonItems; track item.label) {
          <div
            [title]="item.label + ' — coming in a later phase'"
            class="flex cursor-not-allowed items-center justify-between rounded-md px-3 py-2 text-xs font-medium text-gray-600"
          >
            <span class="flex items-center gap-2.5"><span>{{ item.icon }}</span> {{ item.label }}</span>
            @if (item.badge) {
              <span class="rounded-full bg-(--color-surface-700) px-1.5 py-0.5 text-[10px] font-semibold text-gray-400">
                {{ item.badge }}
              </span>
            }
          </div>
        }
      </div>
    </nav>
  `,
})
export class SidebarComponent {
  protected readonly comingSoonItems = COMING_SOON_ITEMS;
}
