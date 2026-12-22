import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { TopbarComponent } from '../topbar/topbar.component';
import { ToastContainerComponent } from '../../shared/components/toast-container/toast-container.component';
import { AnalyticsActions } from '../../features/analytics/store/analytics.actions';
import { ChatActions } from '../../features/chat/store/chat.actions';
import { UsersActions } from '../../features/users/store/users.actions';

// The authenticated app frame: responsive sidebar (slide-over drawer on mobile,
// static w-64 rail on desktop) + sticky topbar + router-outlet for feature routes,
// plus the global toast stack.
@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, TopbarComponent, ToastContainerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex h-screen w-full overflow-x-clip bg-[var(--background)] text-[var(--foreground)]">
      @if (mobileNavOpen()) {
        <div
          class="fixed inset-0 z-40 bg-black/50 lg:hidden"
          (click)="mobileNavOpen.set(false)"
        ></div>
      }

      <app-sidebar [mobileOpen]="mobileNavOpen()" (closeMobile)="mobileNavOpen.set(false)" />

      <div class="flex min-w-0 flex-1 flex-col overflow-hidden">
        <app-topbar (openMobileNav)="mobileNavOpen.set(true)" />
        <main class="flex-1 overflow-y-auto p-4 sm:p-6">
          <router-outlet />
        </main>
      </div>
    </div>
    <app-toast-container />
  `,
})
export class ShellComponent implements OnInit {
  private store = inject(Store);

  protected mobileNavOpen = signal(false);

  // Fired once per authenticated session rather than per-route, since this data
  // feeds the sidebar's nav badges visible on every page. GET /api/v1/admin/users
  // is accessible to any AdminRole.
  ngOnInit(): void {
    this.store.dispatch(AnalyticsActions.loadDashboard());
    this.store.dispatch(ChatActions.loadConversations());
    this.store.dispatch(UsersActions.loadUsers());
  }
}
