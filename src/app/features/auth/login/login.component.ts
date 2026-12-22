import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { AuthActions } from '../../../core/auth/auth.actions';
import { selectAuthState } from '../../../core/auth/auth.selectors';
import { ThemeService } from '../../../core/services/theme.service';
import { LogoComponent } from '../../../shared/components/logo/logo.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, LogoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="relative flex min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <!-- Theme toggle pinned top-right -->
      <button
        type="button"
        (click)="themeService.toggle()"
        [title]="themeService.isDark() ? 'Switch to light mode' : 'Switch to dark mode'"
        [attr.aria-label]="themeService.isDark() ? 'Switch to light mode' : 'Switch to dark mode'"
        class="btn-secondary focus-ring absolute top-5 right-5 z-10 flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium"
      >
        @if (themeService.isDark()) {
          <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
          <span>Light</span>
        } @else {
          <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
          </svg>
          <span>Dark</span>
        }
      </button>

      <!-- Branding panel -->
      <div
        class="surface-sidebar relative hidden w-[42%] flex-col justify-between overflow-hidden border-r p-10 lg:flex"
      >
        <div
          class="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[var(--primary)] opacity-15 blur-3xl"
        ></div>

        <div class="relative">
          <app-logo size="lg" />
        </div>

        <div class="relative">
          <span class="badge badge-primary mb-5 uppercase tracking-wide">
            <span class="h-1.5 w-1.5 rounded-full bg-[var(--primary)]"></span>
            Admin Portal
          </span>
          <h1 class="mb-4 text-4xl leading-tight font-bold tracking-tight text-[var(--foreground)]">
            Manage care,<br />
            <span class="text-[var(--primary)]">at scale.</span>
          </h1>
          <p class="mb-8 max-w-sm text-sm text-[var(--muted-foreground)]">
            Monitor bookings, resolve disputes, verify workers, and keep the platform running smoothly — all from
            one place.
          </p>

          <div class="grid grid-cols-3 gap-3">
            <div class="surface-subtle rounded-xl px-4 py-3">
              <p class="text-lg font-semibold tabular-nums text-[var(--foreground)]">2,840</p>
              <p class="text-[11px] text-[var(--muted-foreground)]">Active Workers</p>
            </div>
            <div class="surface-subtle rounded-xl px-4 py-3">
              <p class="text-lg font-semibold tabular-nums text-[var(--foreground)]">194</p>
              <p class="text-[11px] text-[var(--muted-foreground)]">Bookings Today</p>
            </div>
            <div class="surface-subtle rounded-xl px-4 py-3">
              <p class="text-lg font-semibold tabular-nums text-[var(--success)]">98.2%</p>
              <p class="text-[11px] text-[var(--muted-foreground)]">Avg. SLA</p>
            </div>
          </div>
        </div>

        <p class="relative text-xs text-[var(--muted-foreground)]">Curantis Admin · Restricted access</p>
      </div>

      <!-- Form panel -->
      <div class="flex flex-1 items-center justify-center p-6">
        <form [formGroup]="form" (ngSubmit)="submit()" class="fade-in w-full max-w-sm">
          <div class="mb-7 lg:hidden">
            <app-logo size="md" />
          </div>
          <h2 class="mb-1 text-2xl font-bold tracking-tight text-[var(--foreground)]">Welcome back</h2>
          <p class="mb-7 text-sm text-[var(--muted-foreground)]">Sign in to your admin account to continue</p>

          <label class="mb-1.5 block text-xs font-medium text-[var(--muted-foreground)]" for="email">Email address</label>
          <div class="relative mb-4">
            <svg
              class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]"
              viewBox="0 0 16 16"
              fill="none"
            >
              <rect x="1.5" y="3" width="13" height="10" rx="1.5" stroke="currentColor" stroke-width="1.3" />
              <path d="M2 4l6 4.5L14 4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <input
              id="email"
              formControlName="email"
              type="email"
              autocomplete="email"
              class="input-field w-full rounded-lg py-2.5 pr-3 pl-10 text-sm"
            />
          </div>

          <div class="mb-1.5 flex items-center justify-between">
            <label class="block text-xs font-medium text-[var(--muted-foreground)]" for="password">Password</label>
            <button type="button" title="Coming soon" class="text-xs font-medium text-[var(--primary)] hover:underline">
              Forgot password?
            </button>
          </div>
          <div class="relative mb-5">
            <svg
              class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]"
              viewBox="0 0 16 16"
              fill="none"
            >
              <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" stroke-width="1.3" />
              <path d="M5 7V5a3 3 0 0 1 6 0v2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
            </svg>
            <input
              id="password"
              formControlName="password"
              [type]="showPassword() ? 'text' : 'password'"
              autocomplete="current-password"
              class="input-field w-full rounded-lg py-2.5 pr-10 pl-10 text-sm"
            />
            <button
              type="button"
              (click)="showPassword.set(!showPassword())"
              [title]="showPassword() ? 'Hide password' : 'Show password'"
              class="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            >
              @if (showPassword()) {
                <svg class="h-4 w-4" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8s-2.5 4.5-6.5 4.5S1.5 8 1.5 8z"
                    stroke="currentColor"
                    stroke-width="1.3"
                    stroke-linejoin="round"
                  />
                  <circle cx="8" cy="8" r="1.8" stroke="currentColor" stroke-width="1.3" />
                </svg>
              } @else {
                <svg class="h-4 w-4" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8s-2.5 4.5-6.5 4.5S1.5 8 1.5 8z"
                    stroke="currentColor"
                    stroke-width="1.3"
                    stroke-linejoin="round"
                  />
                  <circle cx="8" cy="8" r="1.8" stroke="currentColor" stroke-width="1.3" />
                  <path d="M2 13.5L14 2.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
                </svg>
              }
            </button>
          </div>

          @if (authState().error) {
            <p class="mb-4 text-xs text-[var(--error)]">{{ authState().error }}</p>
          }

          <button
            type="submit"
            [disabled]="form.invalid || authState().status === 'loading'"
            class="btn-primary focus-ring flex w-full items-center justify-center gap-1.5 rounded-lg py-2.5 text-sm font-semibold"
          >
            {{ authState().status === 'loading' ? 'Signing in...' : 'Sign in to dashboard' }}
            @if (authState().status !== 'loading') {
              <svg class="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none">
                <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            }
          </button>

          <div class="my-5 flex items-center gap-3">
            <span class="h-px flex-1 bg-[var(--border)]"></span>
            <span class="text-[11px] text-[var(--muted-foreground)]">Authorised personnel only</span>
            <span class="h-px flex-1 bg-[var(--border)]"></span>
          </div>

          <div class="surface-subtle flex items-start gap-2.5 rounded-xl p-3.5">
            <svg class="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--primary)]" viewBox="0 0 16 16" fill="none">
              <path
                d="M8 1.5l5.5 2v3.8c0 3.4-2.3 6.2-5.5 7.2-3.2-1-5.5-3.8-5.5-7.2V3.5L8 1.5z"
                stroke="currentColor"
                stroke-width="1.3"
                stroke-linejoin="round"
              />
            </svg>
            <p class="text-xs leading-relaxed text-[var(--muted-foreground)]">
              This portal is secured and monitored. Unauthorised access attempts are logged.
            </p>
          </div>

          <p class="mt-5 text-[11px] leading-relaxed text-[var(--muted-foreground)]">
            Test accounts (dummy, until the API is wired up): admin&#64;caregiverng.com / Admin123! (Super Admin),
            verification&#64;caregiverng.com / Verify123! (Verification Officer),
            support&#64;caregiverng.com / Support123! (Support Agent),
            finance&#64;caregiverng.com / Finance123! (Finance Officer).
          </p>
        </form>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private store = inject(Store);
  protected themeService = inject(ThemeService);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  authState = this.store.selectSignal(selectAuthState);
  showPassword = signal(false);

  submit(): void {
    if (this.form.invalid) return;
    const { email, password } = this.form.getRawValue();
    this.store.dispatch(AuthActions.login({ email, password }));
  }
}
