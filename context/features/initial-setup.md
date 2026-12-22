# Admin Phase 1 — Scaffold & Infrastructure

> Angular 21 project setup · NgRx · Tailwind CSS v4 · API client foundation
> **Estimated time:** ~2 days · No features yet — this phase only produces infrastructure

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — Create Angular Project](#-step-1--create-angular-project)
- [Step 2 — Install & Configure NgRx](#-step-2--install--configure-ngrx)
- [Step 3 — Tailwind CSS v4 Setup](#-step-3--tailwind-css-v4-setup)
- [Step 4 — App Shell & Routing](#-step-4--app-shell--routing)
- [Step 5 — HTTP Client & Interceptor Skeleton](#-step-5--http-client--interceptor-skeleton)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

By the end of this phase, you have an Angular 21 application that boots cleanly, has NgRx Store and Effects wired and ready for feature stores, Tailwind v4 styling working with the brand `@theme`, a basic app shell with sidebar and router outlet, and an HTTP client configured to talk to the backend API. No feature logic yet — just the scaffolding every later phase builds on.

---

## 🚀 Step 1 — Create Angular Project


> ⚠️ **Standalone components only, no NgModules.** Angular 21 defaults to standalone; do not introduce `NgModule` anywhere in this codebase. Mixing the two patterns creates confusion about where providers and declarations live.

### Enable strict TypeScript

```json
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  },
  "angularCompilerOptions": {
    "strictInjectionParameters": true,
    "strictTemplates": true
  }
}
```

---

## 🗂️ Step 2 — Install & Configure NgRx

```bash
ng add @ngrx/store@latest
ng add @ngrx/effects@latest
ng add @ngrx/router-store@latest
ng add @ngrx/store-devtools@latest
```

### Root store configuration

```typescript
// src/app/app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { provideRouterStore, routerReducer } from '@ngrx/router-store';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { isDevMode } from '@angular/core';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
    provideStore({ router: routerReducer }),
    provideEffects([]),
    provideRouterStore(),
    provideStoreDevtools({ maxAge: 25, logOnly: !isDevMode() }),
  ],
};
```

> ⚠️ **`provideEffects([])` starts empty deliberately.** Each feature phase (verification, bookings, payments) registers its own effects array via `provideEffects()` calls inside that feature's lazy-loaded route config — not all crammed into the root config here. Keeping the root effects array empty is the correct pattern for a module that will eventually have 15+ feature stores.

### Root reducer placeholder

```typescript
// src/app/store/app.state.ts
import { RouterReducerState } from '@ngrx/router-store';

export interface AppState {
  router: RouterReducerState;
}
```

---

## 🎨 Step 3 — Tailwind CSS v4 Setup

```bash
npm install tailwindcss @tailwindcss/postcss postcss --force
```

```javascript
// .postcssrc.json
{
  "plugins": {
    "@tailwindcss/postcss": {}
  }
}
```

```css
/* src/styles.css */
@import "tailwindcss";

@theme {
  --color-brand-900: #1A5276;
  --color-brand-600: #2E86C1;
  --color-brand-100: #D6EAF8;

  --color-admin: #C0392B;
  --color-hw: #1A7A4A;
  --color-hs: #7D3C98;
  --color-client: #2E86C1;

  --color-verified: #10b981;
  --color-pending: #f59e0b;
  --color-rejected: #ef4444;
  --color-suspended: #6b7280;

  --font-sans: 'Inter Variable', ui-sans-serif, system-ui;
  --font-mono: 'JetBrains Mono', ui-monospace;

  --radius-card: 0.75rem;
}

:root {
  color-scheme: dark;
}

body {
  font-family: var(--font-sans);
}
```

> ⚠️ **Tailwind v4 uses CSS-first configuration.** There is no `tailwind.config.ts` with a `theme.extend` object in this setup — all design tokens live in the `@theme` block directly in `styles.css`. If you're used to v3's JS config file, this is the biggest mental shift: utility classes like `bg-brand-600` are generated from the CSS variable names automatically.

---

## 🏗️ Step 4 — App Shell & Routing

```typescript
// src/app/app.routes.ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent),
  },
  {
    path: '',
    loadComponent: () => import('./layout/shell/shell.component').then(m => m.ShellComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
      },
      // Verification, bookings, payments, reviews, reports, chat, analytics
      // routes are added in their respective phases (2-8)
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
```

### Shell component — sidebar + router outlet

```typescript
// src/app/layout/shell/shell.component.ts
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { TopbarComponent } from '../topbar/topbar.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, TopbarComponent],
  template: `
    <div class="flex h-screen bg-[--color-background-primary]">
      <app-sidebar />
      <div class="flex flex-1 flex-col overflow-hidden">
        <app-topbar />
        <main class="flex-1 overflow-y-auto p-4">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
})
export class ShellComponent {}
```

```typescript
// src/app/layout/sidebar/sidebar.component.ts
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="w-[180px] flex-shrink-0 border-r border-[--color-border-tertiary] bg-[--color-background-secondary] py-3">
      <a routerLink="/dashboard" routerLinkActive="text-[--color-brand-600] bg-[--color-brand-100]"
         class="flex items-center gap-2 px-3.5 py-1.5 text-xs text-[--color-text-secondary]">
        Dashboard
      </a>
      <!-- Verification, Bookings, Payments, Reviews, Reports, Chat, Analytics
           links added incrementally in Phases 2-8 -->
    </nav>
  `,
})
export class SidebarComponent {}
```

> ⚠️ **Every feature route uses `loadComponent` for lazy loading from day one.** Retrofitting lazy loading onto an eagerly-loaded route tree later means restructuring imports across the whole app. Standalone components make this nearly free — there's no reason not to lazy-load every feature route from the start.

---

## 🔌 Step 5 — HTTP Client & Interceptor Skeleton

```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api/v1',
  wsUrl: 'http://localhost:3000',
};

// src/environments/environment.prod.ts
export const environment = {
  production: true,
  apiUrl: 'https://api.caregiverng.com/api/v1',
  wsUrl: 'https://api.caregiverng.com',
};
```

### Interceptor skeletons (logic filled in during Phase 2 — Auth)

```typescript
// src/app/core/interceptors/auth.interceptor.ts
import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Token attachment logic added in Admin Phase 2
  return next(req);
};
```

```typescript
// src/app/core/interceptors/error.interceptor.ts
import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error) => {
      console.error('API error:', error);
      return throwError(() => error);
    }),
  );
};
```

---

## ✅ Verification Checklist

- [ ] `ng serve` boots without errors and renders an empty shell with sidebar
- [ ] Redux DevTools (browser extension) shows the NgRx store tree, even though it's nearly empty
- [ ] Tailwind utility classes apply correctly — test with a `bg-[--color-brand-600]` div and confirm the colour renders
- [ ] Navigating to `/dashboard` lazy-loads the dashboard component (check Network tab for a separate chunk request)
- [ ] Navigating to an unknown path redirects to `/dashboard`
- [ ] `environment.apiUrl` correctly points to `http://localhost:3000/api/v1` in dev mode

---

## ⚠️ Common Pitfalls

> **Pitfall: forgetting `--standalone` on `ng new`.**
> If you scaffold without this flag, Angular 21 may still default to standalone depending on your CLI version, but explicitly passing it removes any ambiguity and ensures no `AppModule` is generated.

> **Pitfall: mixing Tailwind v3 mental models into v4 config.**
> Searching for `tailwind.config.ts` and not finding meaningful content there is expected — v4's source of truth is the `@theme` block in CSS. Don't recreate a parallel JS config; it will conflict.

> **Pitfall: eagerly importing feature components in `app.routes.ts`.**
> Always use `loadComponent: () => import(...)`, never a top-level `import` statement for route components. A top-level import defeats the lazy-loading bundle splitting entirely, even if the route config looks structurally correct.

---

## ➡️ Next Phase

Move to **Admin Phase 2 — Authentication & RBAC**, which fills in the `authInterceptor` skeleton built here and establishes the route guards every subsequent admin feature depends on.

---

## Refrences

- @context/coding-standards.md
- @context/overall-project-structure.md
- @context/project-overview.md