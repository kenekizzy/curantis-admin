import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { AuthActions } from '../../../core/auth/auth.actions';
import { selectAuthState } from '../../../core/auth/auth.selectors';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex h-screen items-center justify-center bg-(--color-surface-950)">
      <form
        [formGroup]="form"
        (ngSubmit)="submit()"
        class="w-full max-w-sm rounded-(--radius-card) border border-(--color-surface-700) bg-(--color-surface-900) p-7 shadow-sm"
      >
        <h1 class="mb-1 text-xl font-bold text-(--color-brand-900)">CareGiverNG Admin</h1>
        <p class="mb-5 text-xs text-gray-500">Sign in to the admin dashboard</p>

        <label class="mb-1 block text-xs text-gray-400" for="email">Email</label>
        <input
          id="email"
          formControlName="email"
          type="email"
          autocomplete="email"
          class="mb-3 w-full rounded-md border border-(--color-surface-600) bg-(--color-surface-800) px-2.5 py-1.5 text-xs text-gray-100"
        />

        <label class="mb-1 block text-xs text-gray-400" for="password">Password</label>
        <input
          id="password"
          formControlName="password"
          type="password"
          autocomplete="current-password"
          class="mb-4 w-full rounded-md border border-(--color-surface-600) bg-(--color-surface-800) px-2.5 py-1.5 text-xs text-gray-100"
        />

        @if (authState().error) {
          <p class="mb-3 text-xs text-red-400">{{ authState().error }}</p>
        }

        <button
          type="submit"
          [disabled]="form.invalid || authState().status === 'loading'"
          class="w-full rounded-md bg-(--color-brand-600) py-1.5 text-xs font-medium text-white disabled:opacity-50"
        >
          {{ authState().status === 'loading' ? 'Signing in...' : 'Sign in' }}
        </button>

        <p class="mt-4 text-[11px] leading-relaxed text-gray-500">
          Test accounts (dummy, until the API is wired up): admin&#64;caregiverng.com / Admin123! (Super Admin),
          verification&#64;caregiverng.com / Verify123! (Verification Officer),
          support&#64;caregiverng.com / Support123! (Support Agent),
          finance&#64;caregiverng.com / Finance123! (Finance Officer).
        </p>
      </form>
    </div>
  `,
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private store = inject(Store);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  authState = this.store.selectSignal(selectAuthState);

  submit(): void {
    if (this.form.invalid) return;
    const { email, password } = this.form.getRawValue();
    this.store.dispatch(AuthActions.login({ email, password }));
  }
}
