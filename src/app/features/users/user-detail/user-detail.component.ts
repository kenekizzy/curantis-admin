import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { ActivatedRoute } from '@angular/router';
import { UsersActions } from '../store/users.actions';
import { selectUsersList } from '../store/users.selectors';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

type StatusAction = 'suspend' | 'reinstate';

@Component({
  selector: 'app-user-detail',
  standalone: true,
  imports: [DatePipe, ConfirmDialogComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (user(); as u) {
      <div class="max-w-lg rounded-(--radius-card) border border-(--color-surface-700) bg-(--color-surface-800) p-4">
        <h2 class="mb-2 text-xs font-semibold text-gray-300">Account details</h2>
        <dl class="grid grid-cols-2 gap-y-2 text-xs">
          <dt class="text-gray-500">Email</dt>
          <dd class="text-gray-100">{{ u.email ?? '—' }}</dd>
          <dt class="text-gray-500">Phone</dt>
          <dd class="text-gray-100">{{ u.phone ?? '—' }}</dd>
          <dt class="text-gray-500">Role</dt>
          <dd class="text-gray-100">{{ u.role }}</dd>
          <dt class="text-gray-500">Status</dt>
          <dd class="text-gray-100">{{ u.status }}</dd>
          <dt class="text-gray-500">Joined</dt>
          <dd class="text-gray-100">{{ u.createdAt | date: 'd MMM y' }}</dd>
        </dl>

        <div class="mt-4 flex gap-2">
          @if (u.status !== 'SUSPENDED') {
            <button
              (click)="pendingAction.set('suspend')"
              class="rounded-md bg-red-100 px-3 py-1.5 text-xs text-red-700"
            >
              Suspend account
            </button>
          } @else {
            <button
              (click)="pendingAction.set('reinstate')"
              class="rounded-md bg-green-100 px-3 py-1.5 text-xs text-green-700"
            >
              Reinstate account
            </button>
          }
        </div>
      </div>

      @if (pendingAction(); as action) {
        <app-confirm-dialog
          [title]="action === 'suspend' ? 'Suspend this account?' : 'Reinstate this account?'"
          [description]="
            action === 'suspend'
              ? 'The user will be immediately logged out and unable to log back in until reinstated.'
              : 'The user will regain full access to the platform.'
          "
          [requireReason]="true"
          (confirmed)="onConfirmed(u.id, action, $event)"
          (cancelled)="pendingAction.set(null)"
        />
      }
    } @else {
      <p class="text-xs text-gray-500">User not found.</p>
    }
  `,
})
export class UserDetailComponent implements OnInit {
  private store = inject(Store);
  private route = inject(ActivatedRoute);

  private userId = this.route.snapshot.paramMap.get('id') ?? '';
  private users = this.store.selectSignal(selectUsersList);
  user = computed(() => this.users().find((u) => u.id === this.userId));

  pendingAction = signal<StatusAction | null>(null);

  ngOnInit(): void {
    if (this.users().length === 0) {
      this.store.dispatch(UsersActions.loadUsers());
    }
  }

  onConfirmed(id: string, action: StatusAction, reason: string): void {
    const status = action === 'suspend' ? 'SUSPENDED' : 'ACTIVE';
    this.store.dispatch(UsersActions.updateStatus({ id, status, reason }));
    this.pendingAction.set(null);
  }
}
