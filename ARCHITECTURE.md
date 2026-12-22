# Architecture

This document explains how the Curantis (CareGiverNG) Admin dashboard is put
together: the layers, where state lives, how a request flows from a click to
a rendered row, and the conventions that repeat across every feature. It's a
companion to the inline comments in the code, not a replacement for them —
start here for the shape of the system, then read the file you're changing.

## 1. What this app is

An Angular 18 standalone-component SPA used internally by CareGiverNG staff
(Super Admin, Verification Officer, Support Agent, Finance Officer) to run
the platform: verify workers, manage users, resolve disputes, process
payouts, moderate reviews, handle incident reports, chat with users, and
watch platform-wide KPIs. It talks to a NestJS backend over
`/api/v1/admin/*` and a Socket.io gateway for chat. There is no server-side
rendering — it's a pure client-side app served as static files.

## 2. The three layers: core, shared, features

```
src/app/
├── core/        — singletons: auth, HTTP interceptors, sockets, toasts
├── shared/      — reusable, presentation-only building blocks
├── layout/      — the app shell chrome (sidebar, topbar, shell)
├── features/    — one folder per business domain, lazy-loaded
├── store/       — the root AppState type (composition only, no logic)
├── app.config.ts, app.routes.ts, app.component.ts
```

**core/** holds the things that exist exactly once for the life of the app:
`AuthService`/`auth.effects.ts` (the auth NgRx slice), `SocketService` (one
socket connection for the whole session), the `auth`/`error`/`loading`
interceptors, and `ToastService`. Nothing in `core/` is lazy-loaded — it's
registered eagerly in `app.config.ts` because every feature depends on it
before it can even resolve a route guard.

**shared/** holds components, directives, and pipes that have no opinion
about *which* feature uses them: `ConfirmDialogComponent`,
`StateMessageComponent` (the error/empty-state card), `ToastContainerComponent`,
and the `*hasRole` structural directive. The rule enforced here (see
`context/coding-standards.md`) is: shared code never imports from
`features/`. If a component only makes sense for one domain, it lives in
that feature's folder, not here.

**features/** is where the actual product lives. Every feature — `users`,
`verification`, `bookings`, `disputes`, `payments`, `reviews`, `reports`,
`chat`, `analytics` — follows the same internal shape (see §4) and is
lazy-loaded via `loadChildren` in `app.routes.ts`, so a Verification Officer
who never opens Payments never downloads its code.

## 3. Where state lives: NgRx per feature, signals for everything local

The app deliberately uses **two different state tools for two different
jobs**:

- **Angular Signals** for state that is local to one component and has no
  reason to be shared: a form draft, whether a dropdown is open, the current
  tab. You'll see `signal()`/`computed()` used freely inside components.
- **NgRx Store** for state that is fetched from the server, shared across
  components, or needs to survive navigation within a feature: the users
  list, the verification queue, chat messages. Each feature owns its own
  slice of the store (`UsersState`, `VerificationState`, `BookingsState`,
  etc.) — there is no single monolithic reducer.

Critically, feature stores are **not** registered globally. Look at
`app.config.ts` and you'll only find `auth` and the router-store registered
eagerly — those are the two slices needed before any route can render (auth
for the guards, router-store for NgRx Router integration). Every other
feature calls `provideState(...)` and `provideEffects([...])` inside its own
`*.routes.ts`, as `providers` on the route config. That state is only ever
instantiated when a user actually navigates into that feature, and is torn
down when they navigate away — consistent with lazy-loading the code itself.

`src/app/store/app.state.ts` defines the `AppState` interface, but it's a
type-level composition, not a runtime reducer map — each feature's slice is
added to the type as that feature is built, and NgRx merges the runtime
state from whichever `provideState()` calls have actually executed.

## 4. The repeating feature shape

Every feature module (Users, Verification, Bookings, Disputes, Payments,
Reviews, Reports, Chat, Analytics) follows the same internal layout:

```
features/<name>/
├── store/
│   ├── <name>.state.ts       — TypeScript interfaces + initial state
│   ├── <name>.actions.ts     — createActionGroup(...) — the only way to touch this slice
│   ├── <name>.reducer.ts     — pure state transitions, one `on()` per action
│   ├── <name>.selectors.ts   — createSelector(...) — the only way to read this slice
│   └── <name>.effects.ts     — the only place HTTP calls happen for this feature
├── services/
│   ├── <name>.models.ts      — request/response DTOs for this feature's endpoints
│   └── <name>.service.ts     — thin HttpClient wrapper, no business logic
├── <name>-list/ or <name>-queue/
│   └── <name>-list.component.ts   — dispatches the load action, renders the table
├── <name>-detail/
│   └── <name>-detail.component.ts — finds one record, dispatches mutations
└── <name>.routes.ts          — provideState/provideEffects + lazy component routes
```

A component never calls `HttpClient` directly and never touches another
feature's store slice. The flow is always:

```
Component → dispatch(Actions.load())
Effect     → calls Service → Service calls HttpClient
Effect     → maps the HTTP response into loadSuccess/loadFailure
Reducer    → applies the new state
Selector   → the component reads the result back via store.selectSignal(...)
```

### Convention: refetch after mutation, don't patch optimistically

Every feature with an approve/reject/suspend/resolve-style action (Users,
Verification, Disputes, Reviews, Reports) follows the same rule after a
successful mutation: **dispatch a fresh `load` action and let the whole list
refetch**, rather than patching the mutated item into local state. This was
a deliberate choice recorded in `context/current-feature.md` — these queues
are low-volume, and a subtle client/server state desync (e.g. another admin
reviewed the same item moments earlier) is worse than the cost of a
refetch. The one exception is Chat, where messages arrive continuously over
a socket and refetching the whole thread on every message would be absurd —
see §6.

### Convention: one combined effect for load + filter + page

Where a list has both filters and pagination (Users, Bookings, Reviews), the
`load*$` effect listens for `load`, `setFilters`, **and** `setPage` together
via `ofType(...)` with multiple action types and reads the current
filter/pagination state with `withLatestFrom`, rather than three separate
effects each re-implementing the same fetch. This keeps "what does a filter
change actually do" answerable by reading one effect instead of tracing
three.

### Convention: shared confirmation for destructive actions

`ConfirmDialogComponent` (`shared/components/confirm-dialog/`) is the single
gate in front of every irreversible action: suspending a user, resolving a
dispute, removing a review. It supports a `requireReason` mode where the
confirm button stays disabled until the admin types a non-empty reason —
built once during the Users/Verification phase and reused as-is by every
later phase rather than each feature growing its own dialog.

## 5. Auth and role enforcement

`core/auth/` is a full NgRx slice (`auth.state.ts` /`.actions.ts`
/`.reducer.ts` /`.selectors.ts` /`.effects.ts`) plus:

- `auth.guard.ts` — blocks any route if there's no valid session.
- `role.guard.ts` — a **guard factory**: `roleGuard(['super_admin', 'finance_officer'])`
  returns a `CanActivateFn` that checks the current admin's role against the
  allowed list, redirecting to `/unauthorized` otherwise. Routes opt into it
  per-feature in `app.routes.ts` (e.g. Payments is gated to Super Admin +
  Finance Officer).
- `shared/directives/has-role.directive.ts` — the template-level equivalent,
  `*hasRole="['super_admin']"`, used to hide buttons/menu items a role
  shouldn't see.
- `core/interceptors/auth.interceptor.ts` — attaches the bearer token to
  every outgoing request and triggers a refresh-token retry on a 401.

**None of this is a security boundary by itself.** Every guard and
directive here is UX — it stops an admin from *seeing* a control they
shouldn't use. The NestJS backend independently re-checks the role on every
`/admin/*` endpoint; a Support Agent who crafts a raw HTTP request to a
Finance-only endpoint is stopped by the backend, not the Angular route
guard. This is called out explicitly in `context/project-overview.md` and
is why the Phase 3 verification checklist includes a backend-only check
("a SUPPORT_AGENT admin gets a 403 from the review endpoint") that can't be
exercised from this repo alone.

## 6. Real-time: Socket.io for chat

Chat is the one feature that doesn't fit the HTTP-effect pattern above.
`core/socket/socket.service.ts` owns a single `socket.io-client` connection
for the whole session — opened in `AuthEffects` on `loginSuccess`, closed on
`logoutSuccess`. Incoming server events are dispatched **directly into the
NgRx chat store from the socket callback**, not through an effect:

```
chat:message   → ChatActions.messageReceived
chat:typing    → ChatActions.typingStarted (+ auto-clear after 3s)
chat:presence  → ChatActions.presenceUpdated
```

`ChatEffects` only has one effect (`loadConversations$`, the initial HTTP
fetch of the conversation list) — everything else is socket-driven, because
an HTTP-effect round-trip model doesn't fit server-pushed events.

Sending a message uses an **optimistic-then-ack** pattern: the component
dispatches `messageSentOptimistic` with a client-generated `tempId` and
`status: 'sending'`, emits the message over the socket, then replaces that
exact entry via `messageAcked` once the server responds with the real id
and timestamp. File attachments go through a two-step upload — the backend
returns a presigned URL, the file is PUT directly to storage, and only the
resulting URL is sent over the socket (the file bytes never pass through
the chat gateway).

## 7. Analytics: the one feature without filters or mutations

`features/analytics/` is intentionally the simplest feature: a single
`loadDashboard` action, one aggregate HTTP endpoint (`AnalyticsService.getDashboard()`)
that returns KPIs and both trend series in one payload, and one chart
component (`GmvChartComponent`) that renders through `ngx-echarts`. ECharts
is registered once, modularly, in `app.config.ts` (`echarts.use([...])` with
only the chart/component/renderer types actually used) rather than importing
the full library, to keep the bundle size impact bounded.

## 8. Layout shell and routing

`layout/shell/shell.component.ts` is the persistent frame every
authenticated route renders inside: sidebar + topbar + `<router-outlet>`.
`layout/sidebar/` renders role-gated navigation grouped into sections
(Operations/Finance/Trust & Safety/Support), each item behind `*hasRole`.
`layout/topbar/` derives a breadcrumb from the current route
(`toSignal(router.events.pipe(filter(NavigationEnd), ...))`) rather than
each page setting its own title, so adding a route doesn't require touching
every page component.

`app.routes.ts` is the single top-level route table: `login` and
`unauthorized` load eagerly (needed before auth even resolves), everything
else is `loadChildren`/`loadComponent` behind the shell, each with its own
`roleGuard(...)` where the feature is role-restricted.

## 9. Styling

Tailwind CSS v4, configured entirely in `src/styles.css` via the `@theme`
directive — there is no `tailwind.config.ts`. Brand, role, and status colors
are CSS custom properties (`--color-brand-600`, `--color-verified`, etc.),
referenced in templates with v4's parenthesis syntax: `bg-(--color-brand-600)`.
The bracket syntax from Tailwind v3 (`bg-[--color-brand-600]`) compiles
without error but silently renders nothing — this bit the project once (see
Phase 1 history in `context/current-feature.md`) and is worth remembering
if a color ever "disappears" with no build error.

## 10. Testing

Jest-style specs live next to their source (`*.spec.ts`), run via
`npm test`. Coverage focuses on guards, reducers, effects, and services —
the things with real branching logic — using `HttpTestingController` for
HTTP mocking. Components are generally verified by build + manual browser
check rather than exhaustive component specs, since most of them are thin
dispatch/render wrappers around already-tested store logic.

## 11. Where to look for X

| Need to... | Look at |
|---|---|
| Add a new admin-facing list/detail screen | Copy the shape in §4 from the most similar existing feature (Users is the reference implementation) |
| Change what happens after a 401 | `core/interceptors/auth.interceptor.ts` |
| Add a new role-gated menu item | `layout/sidebar/sidebar.component.ts` + `*hasRole` |
| Add a new destructive action needing a reason | Reuse `shared/components/confirm-dialog/confirm-dialog.component.ts` with `requireReason` |
| Change chat socket event handling | `core/socket/socket.service.ts` (dispatch side) + `features/chat/store/chat.reducer.ts` (state side) |
| Add a new KPI to the dashboard | `features/analytics/services/analytics.models.ts` (`PlatformKpis`) → backend aggregate endpoint → `dashboard.component.ts` |
