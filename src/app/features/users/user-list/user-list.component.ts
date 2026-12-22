import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { UsersActions } from '../store/users.actions';
import {
  selectUsersError,
  selectUsersFilters,
  selectUsersList,
  selectUsersStatus,
} from '../store/users.selectors';
import { AdminUserRecord, UserAccountStatus, UserRole } from '../store/users.state';
import { StateMessageComponent } from '../../../shared/components/state-message/state-message.component';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [DatePipe, DecimalPipe, StateMessageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fade-in space-y-5">
      <!-- Filter & Search Bar -->
      <div class="surface-card flex flex-wrap items-center justify-between gap-3 rounded-xl p-4">
        <div class="flex flex-wrap items-center gap-2">
          <h1 class="text-sm font-semibold text-[var(--foreground)]">User Directory</h1>
          <span class="badge badge-neutral tabular-nums">{{ users().length }} loaded</span>
          @if (pendingReviewCount() > 0) {
            <span class="badge badge-warning tabular-nums">{{ pendingReviewCount() }} with pending docs</span>
          }
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <input
            type="search"
            [value]="searchQuery()"
            (input)="onSearch($event)"
            placeholder="Search name, email, phone, location..."
            class="input-field w-60 rounded-lg px-3 py-1.5 text-xs"
          />
          <select
            [value]="filters().role ?? ''"
            (change)="onRoleFilter($event)"
            aria-label="Filter by role"
            class="input-field rounded-lg px-3 py-1.5 text-xs"
          >
            <option value="">All roles</option>
            <option value="CLIENT">Client</option>
            <option value="HW">Worker (HW)</option>
            <option value="HS">Student (HS)</option>
            <option value="ADMIN">Admin</option>
          </select>
          <select
            [value]="filters().status ?? ''"
            (change)="onStatusFilter($event)"
            aria-label="Filter by status"
            class="input-field rounded-lg px-3 py-1.5 text-xs"
          >
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="PENDING">Pending</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="DEACTIVATED">Deactivated</option>
          </select>
          <button
            type="button"
            (click)="togglePendingReview()"
            [attr.aria-pressed]="!!filters().pendingReview"
            class="focus-ring inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
            [class]="filters().pendingReview ? 'btn-primary' : 'btn-secondary'"
          >
            <span
              class="h-1.5 w-1.5 rounded-full"
              [class]="filters().pendingReview ? 'bg-[var(--primary-foreground)]' : 'bg-[var(--warning)]'"
            ></span>
            Pending review
          </button>
          <button
            type="button"
            (click)="reload()"
            [disabled]="status() === 'loading'"
            class="btn-secondary focus-ring rounded-lg px-3 py-1.5 text-xs font-medium"
          >
            Refresh
          </button>
        </div>
      </div>

      @if (status() === 'loading' && users().length === 0) {
        <div class="surface-card rounded-xl p-6 text-xs text-[var(--muted-foreground)]">Loading users...</div>
      } @else if (status() === 'error') {
        <app-state-message
          variant="error"
          title="Couldn't load users"
          message="The request failed unexpectedly. Check your connection and try again."
          [detail]="error()"
          (retry)="reload()"
        />
      } @else if (filteredUsers().length === 0) {
        <app-state-message
          variant="empty"
          title="No users found"
          [message]="
            filters().pendingReview
              ? 'No users currently have pending verifications or credentials matching these filters.'
              : 'Try adjusting your search query, role, or status filter.'
          "
        />
      } @else {
        <div class="surface-card overflow-hidden rounded-xl">
          <div class="overflow-x-auto">
            <table class="w-full min-w-[920px] border-collapse text-left text-xs">
              <thead>
                <tr class="table-head-row">
                  <th class="px-5 py-3">User</th>
                  <th class="px-4 py-3">Role &amp; Location</th>
                  <th class="px-4 py-3">Status &amp; Contact</th>
                  <th class="px-4 py-3">Profile Summary</th>
                  <th class="px-4 py-3">Pending Docs</th>
                  <th class="px-4 py-3">Joined</th>
                  <th class="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                @for (user of filteredUsers(); track user.id) {
                  <tr class="table-row cursor-pointer" (click)="viewUser(user.id)">
                    <!-- User Identity -->
                    <td class="px-5 py-3.5 align-top">
                      <div class="flex items-center gap-3">
                        @if (user.quickInfo.avatarUrl) {
                          <img
                            [src]="user.quickInfo.avatarUrl"
                            [alt]="displayName(user)"
                            class="h-9 w-9 shrink-0 rounded-full border border-[var(--border)] object-cover"
                          />
                        } @else {
                          <div
                            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--content)] text-xs font-semibold text-[var(--foreground)]"
                          >
                            {{ initials(user) }}
                          </div>
                        }
                        <div class="min-w-0">
                          <div class="flex items-center gap-1.5">
                            <span class="truncate font-semibold text-[var(--foreground)]">{{ displayName(user) }}</span>
                            @if (!user.quickInfo.hasProfile) {
                              <span class="badge badge-neutral">No profile</span>
                            }
                          </div>
                          <div class="mt-0.5 truncate text-[11px] text-[var(--muted-foreground)]">
                            @if (user.email) {
                              <span>{{ user.email }}</span>
                            }
                            @if (user.email && user.phone) {
                              <span class="mx-1">·</span>
                            }
                            @if (user.phone) {
                              <span class="font-mono">{{ user.phone }}</span>
                            }
                          </div>
                        </div>
                      </div>
                    </td>

                    <!-- Role & Location -->
                    <td class="px-4 py-3.5 align-top">
                      <div class="flex items-center gap-1.5">
                        <span class="badge font-mono" [class]="roleClass(user.role)">{{ user.role }}</span>
                        @if (user.quickInfo.verificationStatus) {
                          <span class="badge" [class]="verificationClass(user.quickInfo.verificationStatus)">
                            {{ user.quickInfo.verificationStatus }}
                          </span>
                        }
                      </div>
                      <div class="mt-1 text-[11px] text-[var(--muted-foreground)]">
                        {{ locationLabel(user) }}
                      </div>
                    </td>

                    <!-- Account Status & Email/Phone Verification -->
                    <td class="px-4 py-3.5 align-top">
                      <span class="badge" [class]="statusClass(user.status)">{{ user.status }}</span>
                      <div class="mt-1.5 flex flex-wrap items-center gap-1">
                        <span class="badge" [class]="user.emailVerified ? 'badge-success' : 'badge-neutral'">
                          Email {{ user.emailVerified ? '✓' : '—' }}
                        </span>
                        <span class="badge" [class]="user.phoneVerified ? 'badge-success' : 'badge-neutral'">
                          Phone {{ user.phoneVerified ? '✓' : '—' }}
                        </span>
                      </div>
                    </td>

                    <!-- Worker / Client QuickInfo -->
                    <td class="px-4 py-3.5 align-top">
                      @if (user.quickInfo.workerType) {
                        <div class="flex items-center gap-2 font-medium tabular-nums text-[var(--foreground)]">
                          @if (user.quickInfo.hourlyRateKobo != null) {
                            <span>₦{{ toNaira(user.quickInfo.hourlyRateKobo) | number }}/hr</span>
                          }
                          @if (user.quickInfo.avgRating != null) {
                            <span class="text-[var(--warning)]">
                              ★ {{ formatRating(user.quickInfo.avgRating) }}
                            </span>
                            @if (user.quickInfo.reviewCount != null) {
                              <span class="text-[11px] font-normal text-[var(--muted-foreground)]">
                                ({{ user.quickInfo.reviewCount }})
                              </span>
                            }
                          }
                        </div>
                        <div class="mt-1 flex items-center gap-1.5 text-[11px] text-[var(--muted-foreground)]">
                          <span
                            class="h-1.5 w-1.5 rounded-full"
                            [class]="user.quickInfo.isAvailable ? 'bg-[var(--success)]' : 'bg-[var(--muted-foreground)]'"
                          ></span>
                          <span>{{ user.quickInfo.isAvailable ? 'Available' : 'Unavailable' }}</span>
                        </div>
                      } @else if (user.quickInfo.hasProfile) {
                        <span class="text-[var(--foreground)]">Profile complete</span>
                      } @else {
                        <span class="text-[var(--muted-foreground)]">—</span>
                      }
                    </td>

                    <!-- Pending Documents Summary -->
                    <td class="px-4 py-3.5 align-top">
                      @if (user.pendingDocuments.totalCount > 0) {
                        <span class="badge badge-warning tabular-nums">
                          {{ user.pendingDocuments.totalCount }} pending
                        </span>
                        <div class="mt-1 text-[11px] text-[var(--muted-foreground)] tabular-nums">
                          @if (user.pendingDocuments.verifications.length > 0) {
                            <span>{{ user.pendingDocuments.verifications.length }} ID</span>
                          }
                          @if (user.pendingDocuments.verifications.length > 0 && user.pendingDocuments.credentials.length > 0) {
                            <span class="mx-1">·</span>
                          }
                          @if (user.pendingDocuments.credentials.length > 0) {
                            <span>{{ user.pendingDocuments.credentials.length }} cred</span>
                          }
                        </div>
                      } @else {
                        <span class="text-[var(--muted-foreground)]">Clear</span>
                      }
                    </td>

                    <!-- Joined -->
                    <td class="px-4 py-3.5 align-top whitespace-nowrap text-[var(--muted-foreground)]">
                      {{ user.createdAt | date: 'd MMM y' }}
                    </td>

                    <!-- Action -->
                    <td class="px-5 py-3.5 align-top text-right">
                      <button
                        type="button"
                        (click)="$event.stopPropagation(); viewUser(user.id)"
                        class="btn-secondary focus-ring rounded-md px-2.5 py-1 text-xs font-medium"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <div
            class="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] px-5 py-3 text-xs text-[var(--muted-foreground)]"
          >
            <span class="tabular-nums">
              Showing {{ filteredUsers().length }} of {{ users().length }} users
              @if (users().length >= 100) {
                (latest 100 records)
              }
            </span>
            @if (status() === 'loading') {
              <span>Updating...</span>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class UserListComponent implements OnInit {
  private store = inject(Store);
  private router = inject(Router);

  users = this.store.selectSignal(selectUsersList);
  filters = this.store.selectSignal(selectUsersFilters);
  status = this.store.selectSignal(selectUsersStatus);
  error = this.store.selectSignal(selectUsersError);

  searchQuery = signal('');

  pendingReviewCount = computed(() =>
    this.users().filter((u) => (u.pendingDocuments?.totalCount ?? 0) > 0).length,
  );

  filteredUsers = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const list = this.users();
    if (!q) return list;
    return list.filter(
      (u) =>
        (u.quickInfo?.fullName?.toLowerCase().includes(q) ?? false) ||
        (u.email?.toLowerCase().includes(q) ?? false) ||
        (u.phone?.toLowerCase().includes(q) ?? false) ||
        (u.quickInfo?.state?.toLowerCase().includes(q) ?? false) ||
        (u.quickInfo?.lga?.toLowerCase().includes(q) ?? false) ||
        u.id.toLowerCase().includes(q),
    );
  });

  ngOnInit(): void {
    this.store.dispatch(UsersActions.loadUsers());
  }

  reload(): void {
    this.store.dispatch(UsersActions.loadUsers());
  }

  onSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  onRoleFilter(event: Event): void {
    const role = (event.target as HTMLSelectElement).value as UserRole | '';
    this.store.dispatch(UsersActions.setFilters({ filters: { role: role || undefined } }));
  }

  onStatusFilter(event: Event): void {
    const status = (event.target as HTMLSelectElement).value as UserAccountStatus | '';
    this.store.dispatch(UsersActions.setFilters({ filters: { status: status || undefined } }));
  }

  togglePendingReview(): void {
    const next = this.filters().pendingReview ? undefined : true;
    this.store.dispatch(UsersActions.setFilters({ filters: { pendingReview: next } }));
  }

  viewUser(id: string): void {
    this.router.navigate(['/users', id]);
  }

  displayName(user: AdminUserRecord): string {
    return user.quickInfo?.fullName || user.email || user.phone || 'Unnamed user';
  }

  initials(user: AdminUserRecord): string {
    const source = user.quickInfo?.fullName || user.email || user.phone || 'U';
    const parts = source.trim().split(/[\s@._-]+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return source.slice(0, 2).toUpperCase();
  }

  locationLabel(user: AdminUserRecord): string {
    const parts = [user.quickInfo?.lga, user.quickInfo?.state].filter(Boolean);
    return parts.length ? parts.join(', ') : '—';
  }

  toNaira(kobo: string | number): number {
    return Number(kobo) / 100;
  }

  formatRating(rating: string | number): string {
    const num = Number(rating);
    return Number.isFinite(num) ? num.toFixed(2) : String(rating);
  }

  roleClass(role: string): string {
    const map: Record<string, string> = {
      CLIENT: 'badge-client',
      HW: 'badge-hw',
      HS: 'badge-hs',
      ADMIN: 'badge-admin',
    };
    return map[role] ?? 'badge-neutral';
  }

  statusClass(status: string): string {
    const map: Record<string, string> = {
      ACTIVE: 'badge-success',
      PENDING: 'badge-pending',
      SUSPENDED: 'badge-suspended',
      DEACTIVATED: 'badge-neutral',
    };
    return map[status] ?? 'badge-neutral';
  }

  verificationClass(status: string): string {
    const map: Record<string, string> = {
      VERIFIED: 'badge-success',
      PENDING: 'badge-warning',
      REJECTED: 'badge-error',
      SUSPENDED: 'badge-suspended',
    };
    return map[status] ?? 'badge-neutral';
  }
}
