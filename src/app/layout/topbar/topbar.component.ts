import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { Store } from '@ngrx/store';
import { AuthActions } from '../../core/auth/auth.actions';
import { selectCurrentAdmin } from '../../core/auth/auth.selectors';
import { ThemeService } from '../../core/services/theme.service';

interface PageMeta {
  readonly title: string;
  readonly subtitle: string;
}

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'Super Admin',
  VERIFICATION_OFFICER: 'Verification Officer',
  SUPPORT_AGENT: 'Support Agent',
  FINANCE_OFFICER: 'Finance Officer',
};

const PAGE_META: Record<string, PageMeta> = {
  dashboard: {
    title: 'Operations Overview',
    subtitle: 'Real-time escrow volume, bookings, and platform KPIs',
  },
  users: {
    title: 'Users & RBAC',
    subtitle: 'Manage platform clients, healthcare workers, students, and account status',
  },
  verification: {
    title: 'Verification Queue',
    subtitle: 'Identity documents, live selfies, and credential approvals',
  },
  bookings: {
    title: 'Bookings & Care',
    subtitle: 'Booking lifecycle monitoring, shift status, and audit trails',
  },
  disputes: {
    title: 'Dispute Arbitration',
    subtitle: 'SLA-tracked dispute queue and escrow settlement decisions',
  },
  payments: {
    title: 'Escrow & Payouts',
    subtitle: 'Transactions, commission summary, scheduled payouts, and refunds',
  },
  reviews: {
    title: 'Review Moderation',
    subtitle: 'Flagged review queue and caregiver quality oversight',
  },
  reports: {
    title: 'Incident Reports',
    subtitle: 'Safety concerns, misconduct escalations, and resolution tracking',
  },
  chat: {
    title: 'Support Chat',
    subtitle: 'Real-time support messaging across active conversations',
  },
};

// Top bar of the authenticated shell: mobile drawer trigger + route-derived
// page title/subtitle on the left; environment status pill, dark/light theme
// toggle, admin identity, and logout on the right.
@Component({
  selector: 'app-topbar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header
      class="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--background)]/95 px-4 backdrop-blur sm:px-6"
    >
      <div class="flex min-w-0 items-center gap-3">
        <button
          type="button"
          (click)="openMobileNav.emit()"
          class="focus-ring rounded-md p-2 text-[var(--muted-foreground)] hover:bg-[var(--content)] lg:hidden"
          aria-label="Open navigation"
        >
          <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div class="min-w-0">
          <h1 class="truncate text-base font-semibold tracking-tight text-[var(--foreground)] sm:text-lg">
            {{ pageMeta().title }}
          </h1>
          <p class="hidden truncate text-xs text-[var(--muted-foreground)] sm:block">
            {{ pageMeta().subtitle }}
          </p>
        </div>
      </div>

      <div class="flex shrink-0 items-center gap-2 sm:gap-2.5">
        <!-- Environment Status Pill -->
        <div
          class="hidden items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--card)] px-2.5 py-1.5 text-xs text-[var(--muted-foreground)] md:flex"
        >
          <span class="h-2 w-2 rounded-full bg-[var(--success)]"></span>
          <span class="font-mono text-[var(--foreground)]">NG-OPS</span>
          <span>·</span>
          <span>WAT (UTC+1)</span>
        </div>

        <!-- Dark / Light Theme Toggle -->
        <button
          type="button"
          (click)="themeService.toggle()"
          [title]="themeService.isDark() ? 'Switch to light mode' : 'Switch to dark mode'"
          [attr.aria-label]="themeService.isDark() ? 'Switch to light mode' : 'Switch to dark mode'"
          class="btn-secondary focus-ring flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium"
        >
          @if (themeService.isDark()) {
            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
            <span class="hidden sm:inline">Light</span>
          } @else {
            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
            </svg>
            <span class="hidden sm:inline">Dark</span>
          }
        </button>

        <span class="mx-0.5 hidden h-5 w-px bg-[var(--border)] sm:inline-block"></span>

        <span
          class="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary)] text-xs font-semibold text-[var(--primary-foreground)]"
          [title]="admin()?.email ?? ''"
        >
          {{ initials() }}
        </span>

        <button
          type="button"
          (click)="logout()"
          title="Log out"
          aria-label="Log out"
          class="btn-secondary focus-ring flex h-8 w-8 items-center justify-center rounded-md text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
        >
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" x2="9" y1="12" y2="12" />
          </svg>
        </button>
      </div>
    </header>
  `,
})
export class TopbarComponent {
  private store = inject(Store);
  private router = inject(Router);
  protected themeService = inject(ThemeService);

  readonly openMobileNav = output<void>();

  admin = this.store.selectSignal(selectCurrentAdmin);

  private currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  pageMeta = computed<PageMeta>(() => {
    const segment = this.currentUrl().split('/').filter(Boolean)[0] ?? 'dashboard';
    return PAGE_META[segment] ?? PAGE_META['dashboard'];
  });

  initials = computed(() => {
    const role = this.admin()?.adminRole;
    const label = role ? ROLE_LABELS[role] : '';
    return (
      label
        .split(' ')
        .map((word: string) => word[0])
        .join('')
        .toUpperCase() || 'AD'
    );
  });

  logout(): void {
    this.store.dispatch(AuthActions.logout());
  }
}
