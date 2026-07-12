import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { UsersActions } from '../store/users.actions';
import {
  selectUsersError,
  selectUsersList,
  selectUsersPagination,
  selectUsersStatus,
} from '../store/users.selectors';

const SEARCH_DEBOUNCE_MS = 300;

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-3 flex items-center justify-between">
      <h1 class="text-base font-medium text-gray-100">Users</h1>
      <div class="flex gap-1.5">
        <input
          placeholder="Search..."
          (input)="onSearch($event)"
          class="w-36 rounded-md border border-(--color-surface-600) bg-(--color-surface-800) px-2.5 py-1 text-xs text-gray-100"
        />
        <select
          (change)="onRoleFilter($event)"
          class="rounded-md border border-(--color-surface-600) bg-(--color-surface-800) px-2.5 py-1 text-xs text-gray-100"
        >
          <option value="">All roles</option>
          <option value="CLIENT">Client</option>
          <option value="HW">Worker</option>
          <option value="HS">Student</option>
          <option value="ADMIN">Admin</option>
        </select>
      </div>
    </div>

    @if (status() === 'loading') {
      <p class="text-xs text-gray-500">Loading...</p>
    } @else if (status() === 'error') {
      <p class="text-xs text-red-400">{{ error() }}</p>
    } @else if (users().length === 0) {
      <p class="text-xs text-gray-500">No users found.</p>
    } @else {
      <table class="w-full text-xs">
        <thead>
          <tr class="border-b border-(--color-surface-700) text-left text-gray-500">
            <th class="py-2 font-normal">User</th>
            <th class="font-normal">Role</th>
            <th class="font-normal">Status</th>
            <th class="font-normal">Joined</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          @for (user of users(); track user.id) {
            <tr class="border-b border-(--color-surface-800)">
              <td class="py-2 text-gray-100">{{ user.email ?? user.phone }}</td>
              <td><span class="badge" [class]="roleClass(user.role)">{{ user.role }}</span></td>
              <td><span class="badge" [class]="statusClass(user.status)">{{ user.status }}</span></td>
              <td class="text-gray-500">{{ user.createdAt | date: 'd MMM y' }}</td>
              <td><button (click)="viewUser(user.id)" class="text-(--color-brand-600)">View</button></td>
            </tr>
          }
        </tbody>
      </table>

      <div class="mt-3 flex items-center justify-between text-xs text-gray-500">
        <span>Page {{ pagination().page }} of {{ totalPages() }} ({{ pagination().total }} total)</span>
        <div class="flex gap-2">
          <button
            (click)="prevPage()"
            [disabled]="pagination().page <= 1"
            class="rounded-md border border-(--color-surface-600) px-2.5 py-1 text-gray-300 disabled:opacity-40"
          >
            Prev
          </button>
          <button
            (click)="nextPage()"
            [disabled]="pagination().page >= totalPages()"
            class="rounded-md border border-(--color-surface-600) px-2.5 py-1 text-gray-300 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    }
  `,
})
export class UserListComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private router = inject(Router);
  private searchTimeout?: ReturnType<typeof setTimeout>;

  users = this.store.selectSignal(selectUsersList);
  status = this.store.selectSignal(selectUsersStatus);
  error = this.store.selectSignal(selectUsersError);
  pagination = this.store.selectSignal(selectUsersPagination);
  totalPages = computed(() => Math.max(1, Math.ceil(this.pagination().total / this.pagination().limit)));

  ngOnInit(): void {
    this.store.dispatch(UsersActions.loadUsers());
  }

  ngOnDestroy(): void {
    clearTimeout(this.searchTimeout);
  }

  onSearch(event: Event): void {
    const search = (event.target as HTMLInputElement).value;
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.store.dispatch(UsersActions.setFilters({ filters: { search: search || undefined } }));
    }, SEARCH_DEBOUNCE_MS);
  }

  onRoleFilter(event: Event): void {
    const role = (event.target as HTMLSelectElement).value;
    this.store.dispatch(UsersActions.setFilters({ filters: { role: role || undefined } }));
  }

  prevPage(): void {
    this.store.dispatch(UsersActions.setPage({ page: this.pagination().page - 1 }));
  }

  nextPage(): void {
    this.store.dispatch(UsersActions.setPage({ page: this.pagination().page + 1 }));
  }

  viewUser(id: string): void {
    this.router.navigate(['/users', id]);
  }

  roleClass(role: string): string {
    // CLIENT/HW/HS/ADMIN map 1:1 onto the --color-client/hw/hs/admin theme tokens.
    const map: Record<string, string> = {
      CLIENT: 'badge-client',
      HW: 'badge-hw',
      HS: 'badge-hs',
      ADMIN: 'badge-admin',
    };
    return map[role] ?? '';
  }

  statusClass(status: string): string {
    // PENDING/SUSPENDED map onto the --color-pending/suspended theme tokens.
    // ACTIVE/DEACTIVATED have no matching token (those were defined for verification
    // status, not account status), so they keep plain Tailwind colors rather than
    // borrowing a semantically wrong one.
    const map: Record<string, string> = {
      ACTIVE: 'bg-green-100 text-green-700',
      PENDING: 'badge-pending',
      SUSPENDED: 'badge-suspended',
      DEACTIVATED: 'bg-gray-200 text-gray-700',
    };
    return map[status] ?? '';
  }
}
