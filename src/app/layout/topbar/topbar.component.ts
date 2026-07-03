import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { AuthActions } from '../../core/auth/auth.actions';
import { selectCurrentAdmin } from '../../core/auth/auth.selectors';

@Component({
  selector: 'app-topbar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="flex h-14 flex-shrink-0 items-center justify-between border-b border-gray-200 px-4 dark:border-gray-800">
      <span class="text-sm font-semibold text-(--color-brand-900)">CareGiverNG Admin</span>
      <div class="flex items-center gap-3 text-xs text-gray-500">
        @if (admin(); as user) {
          <span>{{ user.email }}</span>
        }
        <button
          type="button"
          (click)="logout()"
          class="rounded-md border border-gray-300 px-2.5 py-1 text-gray-600 hover:bg-gray-50"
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

  logout(): void {
    this.store.dispatch(AuthActions.logout());
  }
}
