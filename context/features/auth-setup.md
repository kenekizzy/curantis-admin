# Admin Phase 2 — Authentication & RBAC

> JWT login · Token refresh interceptor · Route guards · Admin sub-role enforcement
Update the dashoard UI with  the existing UI view from the reference @context/features/screenshot/dashboard-setup.png

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — Auth State (NgRx Feature Store)](#-step-1--auth-state-ngrx-feature-store)
- [Step 2 — Login Component](#-step-2--login-component)
- [Step 3 — Auth Interceptor (Token Attachment + Refresh)](#-step-3--auth-interceptor-token-attachment--refresh)
- [Step 4 — Route Guards](#-step-4--route-guards)
- [Step 5 — Admin Sub-Role Directive](#-step-5--admin-sub-role-directive)
- [API Reference](#-api-reference)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

Admins log in against the same `/auth/login` endpoint built in backend, but every admin route additionally checks `role === 'ADMIN'` and, for sensitive actions, the specific admin sub-role (`SUPER_ADMIN`, `VERIFICATION_OFFICER`, `SUPPORT_AGENT`, `FINANCE_OFFICER`) established in backend. By the end of this phase, an unauthenticated user cannot reach any dashboard route, and a logged-in admin with the wrong sub-role cannot see UI for actions they're not permitted to perform — though the backend remains the actual enforcement boundary, never the frontend alone. For test case provide a dummy login user , password and sub-role till we can tie the api directly.

---

## 🗂️ Step 1 — Auth State (NgRx Feature Store)

```typescript
// src/app/core/auth/auth.state.ts
export interface AdminUser {
  id: string;
  email: string;
  adminRole: 'SUPER_ADMIN' | 'VERIFICATION_OFFICER' | 'SUPPORT_AGENT' | 'FINANCE_OFFICER';
}

export interface AuthState {
  user: AdminUser | null;
  accessToken: string | null;
  status: 'idle' | 'loading' | 'authenticated' | 'error';
  error: string | null;
}

export const initialAuthState: AuthState = {
  user: null,
  accessToken: null,
  status: 'idle',
  error: null,
};
```

```typescript
// src/app/core/auth/auth.actions.ts
import { createActionGroup, props, emptyProps } from '@ngrx/store';
import { AdminUser } from './auth.state';

export const AuthActions = createActionGroup({
  source: 'Auth',
  events: {
    'Login': props<{ email: string; password: string }>(),
    'Login Success': props<{ user: AdminUser; accessToken: string }>(),
    'Login Failure': props<{ error: string }>(),
    'Refresh Token': emptyProps(),
    'Refresh Token Success': props<{ accessToken: string }>(),
    'Refresh Token Failure': emptyProps(),
    'Logout': emptyProps(),
    'Logout Success': emptyProps(),
  },
});
```

```typescript
// src/app/core/auth/auth.reducer.ts
import { createReducer, on } from '@ngrx/store';
import { AuthActions } from './auth.actions';
import { initialAuthState } from './auth.state';

export const authReducer = createReducer(
  initialAuthState,
  on(AuthActions.login, (state) => ({ ...state, status: 'loading' as const, error: null })),
  on(AuthActions.loginSuccess, (state, { user, accessToken }) => ({
    ...state, user, accessToken, status: 'authenticated' as const,
  })),
  on(AuthActions.loginFailure, (state, { error }) => ({
    ...state, status: 'error' as const, error,
  })),
  on(AuthActions.refreshTokenSuccess, (state, { accessToken }) => ({
    ...state, accessToken,
  })),
  on(AuthActions.refreshTokenFailure, () => initialAuthState),
  on(AuthActions.logoutSuccess, () => initialAuthState),
);
```

```typescript
// src/app/core/auth/auth.effects.ts
import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { catchError, exhaustMap, map, of, tap } from 'rxjs';
import { AuthActions } from './auth.actions';
import { AuthService } from './auth.service';

@Injectable()
export class AuthEffects {
  private actions$ = inject(Actions);
  private authService = inject(AuthService);
  private router = inject(Router);

  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.login),
      exhaustMap(({ email, password }) =>
        this.authService.login(email, password).pipe(
          map((res) => AuthActions.loginSuccess({ user: res.user, accessToken: res.accessToken })),
          catchError((err) => of(AuthActions.loginFailure({ error: err.error?.error?.message ?? 'Login failed' }))),
        ),
      ),
    ),
  );

  loginSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.loginSuccess),
      tap(() => this.router.navigate(['/dashboard'])),
    ),
    { dispatch: false },
  );

  refreshToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.refreshToken),
      exhaustMap(() =>
        this.authService.refresh().pipe(
          map((res) => AuthActions.refreshTokenSuccess({ accessToken: res.accessToken })),
          catchError(() => of(AuthActions.refreshTokenFailure())),
        ),
      ),
    ),
  );

  refreshFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.refreshTokenFailure),
      tap(() => this.router.navigate(['/login'])),
    ),
    { dispatch: false },
  );

  logout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.logout),
      exhaustMap(() =>
        this.authService.logout().pipe(
          map(() => AuthActions.logoutSuccess()),
        ),
      ),
    ),
  );

  logoutSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.logoutSuccess),
      tap(() => this.router.navigate(['/login'])),
    ),
    { dispatch: false },
  );
}
```

```typescript
// src/app/core/auth/auth.selectors.ts
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AuthState } from './auth.state';

export const selectAuthState = createFeatureSelector<AuthState>('auth');
export const selectAuthToken = createSelector(selectAuthState, (s) => s.accessToken);
export const selectCurrentAdmin = createSelector(selectAuthState, (s) => s.user);
export const selectAdminRole = createSelector(selectAuthState, (s) => s.user?.adminRole ?? null);
export const selectIsAuthenticated = createSelector(selectAuthState, (s) => s.status === 'authenticated');
```

> ⚠️ **`exhaustMap`, not `switchMap`, on the login and refresh effects.** `exhaustMap` ignores new login attempts while one is already in flight — exactly the behaviour you want for a login button a user might double-click. `switchMap` would cancel the first request and start a new one, which can produce confusing race conditions on slow connections.

---

## 🔐 Step 2 — Login Component

```typescript
// src/app/features/auth/login/login.component.ts
import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { AuthActions } from '../../../core/auth/auth.actions';
import { selectAuthState } from '../../../core/auth/auth.selectors';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="flex h-screen items-center justify-center bg-[--color-background-primary]">
      <form [formGroup]="form" (ngSubmit)="submit()"
            class="w-full max-w-sm rounded-[--radius-card] border border-[--color-border-tertiary] bg-[--color-background-secondary] p-7">
        <h1 class="mb-1 text-xl font-medium text-[--color-brand-600]">CareGiverNG Admin</h1>
        <p class="mb-5 text-xs text-[--color-text-secondary]">Sign in to the admin dashboard</p>

        <label class="mb-1 block text-xs text-[--color-text-secondary]">Email</label>
        <input formControlName="email" type="email"
               class="mb-3 w-full rounded-md border border-[--color-border-secondary] bg-[--color-background-tertiary] px-2.5 py-1.5 text-xs" />

        <label class="mb-1 block text-xs text-[--color-text-secondary]">Password</label>
        <input formControlName="password" type="password"
               class="mb-4 w-full rounded-md border border-[--color-border-secondary] bg-[--color-background-tertiary] px-2.5 py-1.5 text-xs" />

        @if (authState().error) {
          <p class="mb-3 text-xs text-red-400">{{ authState().error }}</p>
        }

        <button type="submit" [disabled]="form.invalid || authState().status === 'loading'"
                class="w-full rounded-md bg-[--color-brand-600] py-1.5 text-xs font-medium text-white disabled:opacity-50">
          {{ authState().status === 'loading' ? 'Signing in...' : 'Sign in' }}
        </button>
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

  submit() {
    if (this.form.invalid) return;
    const { email, password } = this.form.getRawValue();
    this.store.dispatch(AuthActions.login({ email, password }));
  }
}
```

> ⚠️ **There is no admin self-registration screen.** Admin accounts are created by a Super Admin through the user management screen built in Phase 3 (or seeded directly via the backend), never through a public-facing signup flow. The login component above is the only auth entry point this app needs.

---

## 🔄 Step 3 — Auth Interceptor (Token Attachment + Refresh)

```typescript
// src/app/core/interceptors/auth.interceptor.ts
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { catchError, switchMap, throwError } from 'rxjs';
import { selectAuthToken } from '../auth/auth.selectors';
import { AuthService } from '../auth/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const store = inject(Store);
  const authService = inject(AuthService);
  const token = store.selectSignal(selectAuthToken)();

  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !req.url.includes('/auth/')) {
        return authService.refresh().pipe(
          switchMap((res) => {
            const retried = req.clone({ setHeaders: { Authorization: `Bearer ${res.accessToken}` } });
            return next(retried);
          }),
        );
      }
      return throwError(() => error);
    }),
  );
};
```

> ⚠️ **Exclude `/auth/*` routes from the 401-triggered refresh retry.** Without the `!req.url.includes('/auth/')` guard, a failed login attempt (which correctly returns 401 for bad credentials) would trigger a refresh attempt and infinite-loop, since there's no valid session to refresh in the first place.

> ⚠️ **The refresh token itself lives in an HttpOnly cookie set by the backend, never read by Angular code.** `authService.refresh()` calls `POST /auth/refresh` with `withCredentials: true` so the browser automatically attaches the cookie — there is no token to manually extract or store on the frontend side for the refresh token specifically, only the access token returned in the response body.

---

## 🛡️ Step 4 — Route Guards

```typescript
// src/app/core/auth/auth.guard.ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectIsAuthenticated } from './auth.selectors';

export const authGuard: CanActivateFn = () => {
  const store = inject(Store);
  const router = inject(Router);
  const isAuthenticated = store.selectSignal(selectIsAuthenticated)();

  return isAuthenticated ? true : router.createUrlTree(['/login']);
};
```

```typescript
// src/app/core/auth/role.guard.ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectAdminRole } from './auth.selectors';
import { AdminUser } from './auth.state';

export const adminRoleGuard = (allowedRoles: AdminUser['adminRole'][]): CanActivateFn =>
  () => {
    const store = inject(Store);
    const router = inject(Router);
    const role = store.selectSignal(selectAdminRole)();

    if (!role) return router.createUrlTree(['/login']);
    return allowedRoles.includes(role) ? true : router.createUrlTree(['/unauthorized']);
  };
```

### Applying guards to routes

```typescript
// src/app/app.routes.ts (updated)
import { authGuard } from './core/auth/auth.guard';
import { adminRoleGuard } from './core/auth/role.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent),
  },
  {
    path: 'unauthorized',
    loadComponent: () => import('./features/auth/unauthorized/unauthorized.component').then(m => m.UnauthorizedComponent),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell/shell.component').then(m => m.ShellComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
      },
      {
        path: 'payments',
        canActivate: [adminRoleGuard(['SUPER_ADMIN', 'FINANCE_OFFICER'])],
        loadChildren: () => import('./features/payments/payments.routes').then(m => m.PAYMENTS_ROUTES),
      },
      // Other feature routes added in Phases 3-8, each with its own canActivate as needed
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
```

> ⚠️ **`canActivate: [authGuard]` lives on the parent shell route, not repeated on every child.** Since all dashboard children are nested under the guarded shell route, a single guard on the parent protects everything beneath it. Only add a second, more specific guard (`adminRoleGuard`) on individual children that need sub-role restriction beyond basic authentication.

---

## 🎭 Step 5 — Admin Sub-Role Directive

For hiding UI elements (buttons, menu items) based on sub-role — a UX convenience, not a security boundary. The backend's `AdminRolesGuard` from backend Phase 8 remains the actual enforcement.

```typescript
// src/app/shared/directives/has-role.directive.ts
import { Directive, Input, TemplateRef, ViewContainerRef, inject, effect } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectAdminRole } from '../../core/auth/auth.selectors';
import { AdminUser } from '../../core/auth/auth.state';

@Directive({ selector: '[hasRole]', standalone: true })
export class HasRoleDirective {
  private templateRef = inject(TemplateRef<unknown>);
  private viewContainer = inject(ViewContainerRef);
  private store = inject(Store);
  private role = this.store.selectSignal(selectAdminRole);

  private allowedRoles: AdminUser['adminRole'][] = [];

  @Input() set hasRole(roles: AdminUser['adminRole'][]) {
    this.allowedRoles = roles;
    this.render();
  }

  constructor() {
    effect(() => this.render());
  }

  private render() {
    this.viewContainer.clear();
    if (this.allowedRoles.includes(this.role()!)) {
      this.viewContainer.createEmbeddedView(this.templateRef);
    }
  }
}
```

### Usage

```html
<!-- payment-detail.component.html -->
<button *hasRole="['SUPER_ADMIN', 'FINANCE_OFFICER']" (click)="issueRefund()">
  Issue refund
</button>
```

> ⚠️ **This directive hides a button. It does not protect anything.** A user with browser dev tools open can always re-enable a hidden element or call the underlying service method directly. The actual security boundary is the `AdminRolesGuard` on the NestJS backend — this directive exists purely so a Verification Officer doesn't see a "Refund" button they'd get a 403 from anyway, which is a UX kindness, not a security feature.

---

## 📡 API Reference

This phase consumes endpoints already built in backend Phase 2 — no new backend work required.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/login` | Admin login (same endpoint as all roles) |
| POST | `/auth/refresh` | Token refresh via HttpOnly cookie |
| POST | `/auth/logout` | Revoke current session |

---

## ✅ Verification Checklist

- [ ] Logging in with valid admin credentials redirects to `/dashboard`
- [ ] Logging in with invalid credentials shows the error message from the backend response
- [ ] Navigating directly to `/dashboard` while logged out redirects to `/login`
- [ ] After a successful login, the NgRx DevTools shows `auth.status === 'authenticated'` and a populated `user` object
- [ ] A `FINANCE_OFFICER` admin can reach `/payments`; a `VERIFICATION_OFFICER` admin attempting the same route is redirected to `/unauthorized`
- [ ] Letting the access token expire (or manually triggering a 401) causes the interceptor to silently refresh and retry the original request
- [ ] Logging out clears the NgRx auth state and redirects to `/login`
- [ ] A button wrapped in `*hasRole="['FINANCE_OFFICER']"` does not render for a `SUPPORT_AGENT` admin

---

## ⚠️ Common Pitfalls

> **Pitfall: storing the access token in `localStorage`.**
> Keep the access token only in the NgRx store (in-memory). Persisting it to `localStorage` reopens it to XSS-based theft — the entire point of the short-lived access token + HttpOnly refresh cookie pattern from backend Phase 2 is undermined if the frontend persists the access token somewhere a malicious script could read it.

> **Pitfall: forgetting `withCredentials: true` on the refresh call.**
> Without this flag, the browser will not send the HttpOnly refresh cookie along with the `POST /auth/refresh` request, and the refresh will fail with 401 even though the cookie is present and valid.

> **Pitfall: the `*hasRole` directive feeling like enough protection.**
> It's tempting to treat a hidden button as "handled." Always mentally double-check: does the backend endpoint this button calls also have an `@AdminRoles(...)` guard? If you only built the frontend hiding and forgot the backend Phase 8 guard, the action is fully accessible via direct API call regardless of what the UI shows.

---

## ➡️ Next Phase

Move to **Admin Phase 3 — User Management & Verification Queue**, the first phase that builds real admin functionality rather than infrastructure.

---

## Refrences

- @context/coding-standards.md
- @context/overall-project-structure.md
- @context/project-overview.md
- @context/features/screenshot/dashboard-setup.png
