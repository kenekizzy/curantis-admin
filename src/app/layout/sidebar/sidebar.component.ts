import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Store } from '@ngrx/store';
import { HasRoleDirective } from '../../shared/directives/has-role.directive';
import { LogoComponent } from '../../shared/components/logo/logo.component';
import { selectAdminRole, selectCurrentAdmin } from '../../core/auth/auth.selectors';
import { selectKpis } from '../../features/analytics/store/analytics.selectors';
import { selectUsersPagination } from '../../features/users/store/users.selectors';
import { selectConversationsList } from '../../features/chat/store/chat.selectors';

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'Super Admin',
  VERIFICATION_OFFICER: 'Verification Officer',
  SUPPORT_AGENT: 'Support Agent',
  FINANCE_OFFICER: 'Finance Officer',
};

// Primary navigation, grouped by domain (Operations / Finance / Trust & Safety /
// Support). Role-restricted links are wrapped in *hasRole (UX mirroring route
// guards + backend RBAC).
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, HasRoleDirective, LogoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside
      class="surface-sidebar fixed inset-y-0 left-0 z-50 flex h-full w-64 flex-shrink-0 flex-col border-r transition-transform duration-200 lg:static lg:translate-x-0"
      [class.translate-x-0]="mobileOpen()"
      [class.-translate-x-full]="!mobileOpen()"
    >
      <!-- Brand Header -->
      <div class="flex h-16 shrink-0 items-center justify-between border-b border-[var(--border)] px-5">
        <a
          routerLink="/dashboard"
          (click)="closeMobile.emit()"
          class="focus-ring rounded-md outline-none"
        >
          <app-logo size="sm" subtitle="Operations console" />
        </a>
        <button
          type="button"
          (click)="closeMobile.emit()"
          class="focus-ring rounded-md p-1.5 text-[var(--muted-foreground)] hover:bg-[var(--content)] lg:hidden"
          aria-label="Close navigation"
        >
          <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Navigation Groups -->
      <nav class="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Admin sections">
        <div>
          <div class="mb-2 px-3 text-[11px] font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
            Overview
          </div>
          <div class="space-y-1">
            <a
              routerLink="/dashboard"
              routerLinkActive="nav-active"
              [routerLinkActiveOptions]="{ exact: true }"
              (click)="closeMobile.emit()"
              class="nav-item focus-ring"
            >
              <span class="flex items-center gap-2.5">
                <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                  <rect x="3" y="3" width="7" height="9" rx="1.5" />
                  <rect x="14" y="3" width="7" height="5" rx="1.5" />
                  <rect x="14" y="12" width="7" height="9" rx="1.5" />
                  <rect x="3" y="16" width="7" height="5" rx="1.5" />
                </svg>
                Dashboard
              </span>
            </a>
          </div>
        </div>

        <div>
          <ng-container *hasRole="['SUPER_ADMIN', 'VERIFICATION_OFFICER', 'SUPPORT_AGENT', 'FINANCE_OFFICER']">
            <div class="mb-2 px-3 text-[11px] font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
              Operations
            </div>
          </ng-container>
          <div class="space-y-1">
            <a routerLink="/users" routerLinkActive="nav-active" (click)="closeMobile.emit()" class="nav-item focus-ring">
              <span class="flex items-center gap-2.5">
                <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                Users
              </span>
              @if (usersTotal(); as total) {
                <span class="badge badge-neutral tabular-nums">{{ total }}</span>
              }
            </a>

            <ng-container *hasRole="['SUPER_ADMIN', 'VERIFICATION_OFFICER']">
              <a
                routerLink="/verification"
                routerLinkActive="nav-active"
                (click)="closeMobile.emit()"
                class="nav-item focus-ring"
              >
                <span class="flex items-center gap-2.5">
                  <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                  Verification
                </span>
                @if (kpis(); as k) {
                  <span class="badge badge-warning tabular-nums">{{ k.pendingVerifications }}</span>
                }
              </a>
            </ng-container>

            <a routerLink="/bookings" routerLinkActive="nav-active" (click)="closeMobile.emit()" class="nav-item focus-ring">
              <span class="flex items-center gap-2.5">
                <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
                Bookings
              </span>
              @if (kpis(); as k) {
                <span class="badge badge-neutral tabular-nums">{{ k.inProgressNow }}</span>
              }
            </a>

            <a routerLink="/disputes" routerLinkActive="nav-active" (click)="closeMobile.emit()" class="nav-item focus-ring">
              <span class="flex items-center gap-2.5">
                <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                  <path d="m12 3-9 4.5 9 4.5 9-4.5L12 3z" />
                  <path d="M3 12l9 4.5 9-4.5" />
                  <path d="M3 16.5 12 21l9-4.5" />
                </svg>
                Disputes
              </span>
              @if (kpis(); as k) {
                <span class="badge badge-error tabular-nums">{{ k.openDisputes }}</span>
              }
            </a>
          </div>
        </div>

        <ng-container *hasRole="['SUPER_ADMIN', 'FINANCE_OFFICER']">
          <div>
            <div class="mb-2 px-3 text-[11px] font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
              Finance
            </div>
            <div class="space-y-1">
              <a routerLink="/payments" routerLinkActive="nav-active" (click)="closeMobile.emit()" class="nav-item focus-ring">
                <span class="flex items-center gap-2.5">
                  <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                    <rect x="2" y="5" width="20" height="14" rx="2" />
                    <path d="M2 10h20" />
                  </svg>
                  Payments
                </span>
              </a>
            </div>
          </div>
        </ng-container>

        <div>
          <div class="mb-2 px-3 text-[11px] font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
            Trust &amp; Safety
          </div>
          <div class="space-y-1">
            <a routerLink="/reviews" routerLinkActive="nav-active" (click)="closeMobile.emit()" class="nav-item focus-ring">
              <span class="flex items-center gap-2.5">
                <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
                Reviews
              </span>
            </a>
            <a routerLink="/reports" routerLinkActive="nav-active" (click)="closeMobile.emit()" class="nav-item focus-ring">
              <span class="flex items-center gap-2.5">
                <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                  <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                  <path d="M12 9v4" />
                  <path d="M12 17h.01" />
                </svg>
                Reports
              </span>
            </a>
          </div>
        </div>

        <div>
          <div class="mb-2 px-3 text-[11px] font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
            Support
          </div>
          <div class="space-y-1">
            <a routerLink="/chat" routerLinkActive="nav-active" (click)="closeMobile.emit()" class="nav-item focus-ring">
              <span class="flex items-center gap-2.5">
                <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                Chat
              </span>
              @if (chatUnread(); as unread) {
                <span class="badge badge-primary tabular-nums">{{ unread }}</span>
              }
            </a>
          </div>
        </div>
      </nav>

      <!-- Admin Profile Footer -->
      <div class="border-t border-[var(--border)] p-3">
        <div class="flex items-center gap-2.5 rounded-lg p-2">
          <div
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--content)] text-xs font-semibold text-[var(--foreground)]"
          >
            {{ initials() }}
          </div>
          <div class="min-w-0 flex-1">
            <div class="truncate text-xs font-semibold text-[var(--foreground)]">
              {{ admin()?.email ?? 'Admin user' }}
            </div>
            <div class="mt-0.5 flex items-center gap-1.5 truncate text-[11px] text-[var(--muted-foreground)]">
              <span class="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--success)]"></span>
              <span class="truncate">{{ roleLabel() }} · online</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  `,
})
export class SidebarComponent {
  private store = inject(Store);
  private role = this.store.selectSignal(selectAdminRole);

  readonly mobileOpen = input<boolean>(false);
  readonly closeMobile = output<void>();

  protected admin = this.store.selectSignal(selectCurrentAdmin);

  protected roleLabel = computed(() => {
    const role = this.role();
    return role ? ROLE_LABELS[role] : '';
  });

  protected initials = computed(() => {
    const label = this.roleLabel();
    return (
      label
        .split(' ')
        .map((word) => word[0])
        .join('')
        .toUpperCase() || 'AD'
    );
  });

  protected kpis = this.store.selectSignal(selectKpis);
  private usersPagination = this.store.selectSignal(selectUsersPagination);
  private chatConversations = this.store.selectSignal(selectConversationsList);

  protected usersTotal = computed(() => this.usersPagination().total);
  protected chatUnread = computed(() => this.chatConversations().reduce((sum, c) => sum + c.unreadCount, 0));
}
