import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { AuthActions } from '../../core/auth/auth.actions';
import { selectCurrentAdmin } from '../../core/auth/auth.selectors';

@Component({
  selector: 'app-topbar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="flex h-14 flex-shrink-0 items-center justify-between border-b border-(--color-surface-700) bg-(--color-surface-900) px-5">
      <span class="text-sm font-bold text-(--color-brand-900)">CareGiverNG Admin</span>
      <div class="flex items-center gap-4">
        <span class="text-base text-gray-500" title="Notifications (coming soon)">🔔</span>
        <span class="text-base text-gray-500" title="Settings (coming soon)">⚙️</span>
        <span class="mx-1 h-5 w-px bg-(--color-surface-700)"></span>
        @if (admin(); as user) {
          <span class="text-xs text-gray-400">{{ user.email }}</span>
        }
        <span
          class="flex h-7 w-7 items-center justify-center rounded-full bg-(--color-brand-600) text-[11px] font-semibold text-white"
        >
          {{ initials() }}
        </span>
        <button
          type="button"
          (click)="logout()"
          class="rounded-md border border-(--color-surface-700) px-2.5 py-1 text-xs text-gray-400 hover:bg-(--color-surface-800)"
        >
          Log out
        </button>
      </div>
    </header>
  `,
})
export class TopbarComponent {
  private store = inject(Store);
  admin = this.store.selectSignal(selectCurrentAdmin);

  initials = computed(() => {
    const email = this.admin()?.email ?? '';
    return email.slice(0, 2).toUpperCase() || 'AD';
  });

  logout(): void {
    this.store.dispatch(AuthActions.logout());
  }
}
