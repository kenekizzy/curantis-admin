# CareGiverNG — Admin Dashboard

> Angular 18 · Tailwind CSS v4 · NgRx 18 · Internal operations platform

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Tech Stack](#-tech-stack)
- [State Management](#-state-management-ngrx)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Core Modules](#-core-modules)
- [In-App Chat Flow](#-in-app-chat-flow)
- [API Integration](#-api-integration)
- [UI/UX Guidelines](#-uiux-guidelines)
- [Environment & Config](#-environment--config)
- [Development Notes](#-development-notes)

---

## 🎯 Overview

The Admin Dashboard is the internal operations platform used exclusively by Curantis (formerly CareGiverNG) staff. It is a separate Angular 18 single-page application that communicates with the NestJS backend via a secured `/api/v1/admin` API surface.

**Admin roles and their access:**

| Role                   | Access                                                                 |
| ---------------------- | ---------------------------------------------------------------------- |
| **Super Admin**        | Full platform access — user management, roles, system config           |
| **Verification Officer** | Identity & credential verification queue only                        |
| **Support Agent**      | Bookings, disputes, reports, incident management                       |
| **Finance Officer**    | Payments, payouts, refunds, commission reports                         |

---

## 🛠️ Tech Stack

| Category             | Technology                        | Notes                                               |
| -------------------- | --------------------------------- | --------------------------------------------------- |
| **Framework**        | Angular 18                        | Standalone components, signals-first                |
| **Language**         | TypeScript 5.5+                   | Strict mode enabled                                 |
| **Styling**          | Tailwind CSS v4                   | CSS-first config (`@theme` directive)               |
| **State Management** | NgRx 18 (Store + Effects + Router)| Feature stores per domain; signals integration      |
| **Data Fetching**    | NgRx Effects + Angular HttpClient | Interceptors for auth, error handling, retry        |
| **Forms**            | Angular Reactive Forms            | Typed forms throughout                              |
| **Tables**           | AG Grid Community                 | High-performance data tables for queues             |
| **Charts**           | Apache ECharts (ngx-echarts)      | Financial dashboards and booking analytics          |
| **Real-time**        | Socket.io Client                  | Live queue updates, chat, notification feed         |
| **Auth**             | JWT (access + refresh token)      | Interceptor-based token rotation                    |
| **Testing**          | Jest + Angular Testing Library    | Unit + integration tests                            |
| **Build**            | Angular CLI + esbuild             | Fast builds; standalone component tree-shaking      |

---

## 🗂️ State Management (NgRx)

The admin dashboard uses **NgRx 19** with feature stores per domain. Angular Signals are used for local component state; NgRx handles shared, async, and cross-component state.

### Store architecture

```
AppState
├── auth            → AuthState       (admin user, role, token status)
├── users           → UsersState      (user list, selected user, filters)
├── verifications   → VerificationState (queue, selected submission)
├── bookings        → BookingsState   (all bookings, filters, selected)
├── disputes        → DisputesState   (open disputes, resolution history)
├── payments        → PaymentsState   (transactions, payouts, refunds)
├── reviews         → ReviewsState    (moderation queue, flagged)
├── reports         → ReportsState    (incident queue, escalated)
├── chat            → ChatState       (conversations, messages, presence)
├── notifications   → NotificationState (in-app alerts, unread count)
└── router          → RouterState     (NgRx Router Store)
```

### Feature store pattern (Verification example)

```typescript
// features/verification/store/verification.state.ts
export interface VerificationState {
  queue:          VerificationSubmission[];
  selected:       VerificationSubmission | null;
  filters:        VerificationFilters;
  status:         'idle' | 'loading' | 'success' | 'error';
  error:          string | null;
  pagination:     PaginationMeta;
}

// features/verification/store/verification.actions.ts
export const VerificationActions = createActionGroup({
  source: 'Verification',
  events: {
    'Load Queue':        emptyProps(),
    'Load Queue Success': props<{ items: VerificationSubmission[]; meta: PaginationMeta }>(),
    'Load Queue Failure': props<{ error: string }>(),
    'Approve':           props<{ id: string; note?: string }>(),
    'Approve Success':   props<{ id: string }>(),
    'Reject':            props<{ id: string; reason: string }>(),
    'Reject Success':    props<{ id: string }>(),
    'Request Docs':      props<{ id: string; message: string }>(),
    'Select':            props<{ id: string }>(),
    'Set Filters':       props<{ filters: Partial<VerificationFilters> }>(),
  }
});

// features/verification/store/verification.effects.ts
@Injectable()
export class VerificationEffects {
  loadQueue$ = createEffect(() =>
    this.actions$.pipe(
      ofType(VerificationActions.loadQueue),
      switchMap(() =>
        this.verificationService.getQueue().pipe(
          map(res => VerificationActions.loadQueueSuccess({ items: res.data, meta: res.meta })),
          catchError(err => of(VerificationActions.loadQueueFailure({ error: err.message })))
        )
      )
    )
  );

  approve$ = createEffect(() =>
    this.actions$.pipe(
      ofType(VerificationActions.approve),
      switchMap(({ id, note }) =>
        this.verificationService.approve(id, note).pipe(
          map(() => VerificationActions.approveSuccess({ id })),
          tap(() => this.toast.success('Verification approved')),
          catchError(err => of(VerificationActions.loadQueueFailure({ error: err.message })))
        )
      )
    )
  );
}
```

### Auth interceptor (token rotation)

```typescript
// core/interceptors/auth.interceptor.ts
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authStore = inject(Store).selectSignal(selectAuthToken);
  const token = authStore();

  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        inject(AuthService).refreshToken();
      }
      return throwError(() => error);
    })
  );
};
```

---

## 🏗️ Architecture

```mermaid
flowchart TB
    subgraph AdminSPA["Angular 21 Admin SPA"]
        Shell["App Shell (NgRx Router)"]
        subgraph Features["Feature Modules (Lazy-Loaded)"]
            Auth["Auth"]
            Users["User Management"]
            Verif["Verification Queue"]
            Book["Bookings & Disputes"]
            Pay["Payments & Payouts"]
            Rev["Reviews & Reports"]
            Chat["Admin Chat"]
            Analytics["Analytics"]
        end
        subgraph Core["Core"]
            Store["NgRx Store"]
            Effects["NgRx Effects"]
            Interceptors["HTTP Interceptors"]
            Guards["Route Guards"]
        end
        subgraph Shared["Shared"]
            UILib["UI Component Library"]
            Pipes["Pipes & Directives"]
            Utils["Utilities"]
        end
    end

    subgraph Realtime["Real-time Layer"]
        Socket["Socket.io Client"]
        SocketService["SocketService (singleton)"]
    end

    subgraph Backend["NestJS Backend"]
        AdminAPI["/api/v1/admin/*"]
        WSGateway["WebSocket Gateway"]
    end

    Shell --> Features
    Features --> Store
    Store --> Effects
    Effects --> AdminAPI
    Socket --> WSGateway
    SocketService --> Store
```

---

## 📁 Project Structure

```
caregiverng-admin/
├── src/
│   ├── app/
│   │   │
│   │   ├── core/                               # Singleton services, guards, interceptors
│   │   │   ├── auth/
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── auth.guard.ts
│   │   │   │   ├── role.guard.ts
│   │   │   │   └── auth.store.ts               # NgRx auth feature store
│   │   │   │
│   │   │   ├── interceptors/
│   │   │   │   ├── auth.interceptor.ts         # JWT attachment + 401 refresh
│   │   │   │   ├── error.interceptor.ts        # Global error handling
│   │   │   │   └── loading.interceptor.ts      # Global loading state
│   │   │   │
│   │   │   ├── socket/
│   │   │   │   ├── socket.service.ts           # Socket.io singleton
│   │   │   │   └── socket.events.ts            # Typed event constants
│   │   │   │
│   │   │   └── services/
│   │   │       ├── toast.service.ts
│   │   │       └── confirmation.service.ts
│   │   │
│   │   ├── shared/                             # Reusable across features
│   │   │   ├── components/
│   │   │   │   ├── data-table/                 # AG Grid wrapper
│   │   │   │   │   └── data-table.component.ts
│   │   │   │   ├── stat-card/
│   │   │   │   │   └── stat-card.component.ts
│   │   │   │   ├── status-badge/
│   │   │   │   │   └── status-badge.component.ts
│   │   │   │   ├── confirm-dialog/
│   │   │   │   │   └── confirm-dialog.component.ts
│   │   │   │   ├── page-header/
│   │   │   │   │   └── page-header.component.ts
│   │   │   │   ├── empty-state/
│   │   │   │   │   └── empty-state.component.ts
│   │   │   │   └── avatar/
│   │   │   │       └── avatar.component.ts
│   │   │   │
│   │   │   ├── pipes/
│   │   │   │   ├── kobo-to-naira.pipe.ts       # BigInt kobo → ₦ display
│   │   │   │   ├── time-ago.pipe.ts
│   │   │   │   └── truncate.pipe.ts
│   │   │   │
│   │   │   ├── directives/
│   │   │   │   ├── has-role.directive.ts       # *hasRole="['super_admin']"
│   │   │   │   └── infinite-scroll.directive.ts
│   │   │   │
│   │   │   └── models/
│   │   │       ├── api-response.model.ts
│   │   │       ├── pagination.model.ts
│   │   │       └── admin-user.model.ts
│   │   │
│   │   ├── layout/
│   │   │   ├── shell/
│   │   │   │   └── shell.component.ts          # App shell with sidebar + router-outlet
│   │   │   ├── sidebar/
│   │   │   │   └── sidebar.component.ts
│   │   │   ├── topbar/
│   │   │   │   └── topbar.component.ts         # Search, notifications, user menu
│   │   │   └── breadcrumb/
│   │   │       └── breadcrumb.component.ts
│   │   │
│   │   ├── features/
│   │   │   │
│   │   │   ├── auth/                           # Login — no lazy load (bootstrap)
│   │   │   │   ├── login/
│   │   │   │   │   └── login.component.ts
│   │   │   │   └── auth.routes.ts
│   │   │   │
│   │   │   ├── dashboard/                      # Lazy
│   │   │   │   ├── dashboard.component.ts      # KPI cards, GMV chart, queue alerts
│   │   │   │   ├── components/
│   │   │   │   │   ├── gmv-chart.component.ts
│   │   │   │   │   ├── booking-trend.component.ts
│   │   │   │   │   └── queue-summary.component.ts
│   │   │   │   └── dashboard.routes.ts
│   │   │   │
│   │   │   ├── users/                          # Lazy
│   │   │   │   ├── user-list/
│   │   │   │   │   └── user-list.component.ts
│   │   │   │   ├── user-detail/
│   │   │   │   │   └── user-detail.component.ts
│   │   │   │   ├── store/
│   │   │   │   │   ├── users.actions.ts
│   │   │   │   │   ├── users.effects.ts
│   │   │   │   │   ├── users.reducer.ts
│   │   │   │   │   └── users.selectors.ts
│   │   │   │   ├── services/
│   │   │   │   │   └── users.service.ts
│   │   │   │   └── users.routes.ts
│   │   │   │
│   │   │   ├── verification/                   # Lazy
│   │   │   │   ├── verification-queue/
│   │   │   │   │   └── verification-queue.component.ts
│   │   │   │   ├── verification-detail/
│   │   │   │   │   └── verification-detail.component.ts  # Doc viewer + approve/reject
│   │   │   │   ├── store/
│   │   │   │   │   ├── verification.actions.ts
│   │   │   │   │   ├── verification.effects.ts
│   │   │   │   │   ├── verification.reducer.ts
│   │   │   │   │   └── verification.selectors.ts
│   │   │   │   ├── services/
│   │   │   │   │   └── verification.service.ts
│   │   │   │   └── verification.routes.ts
│   │   │   │
│   │   │   ├── bookings/                       # Lazy
│   │   │   │   ├── booking-list/
│   │   │   │   │   └── booking-list.component.ts
│   │   │   │   ├── booking-detail/
│   │   │   │   │   └── booking-detail.component.ts
│   │   │   │   ├── disputes/
│   │   │   │   │   ├── dispute-queue.component.ts
│   │   │   │   │   └── dispute-detail.component.ts
│   │   │   │   ├── store/
│   │   │   │   │   ├── bookings.actions.ts
│   │   │   │   │   ├── bookings.effects.ts
│   │   │   │   │   ├── bookings.reducer.ts
│   │   │   │   │   └── bookings.selectors.ts
│   │   │   │   ├── services/
│   │   │   │   │   └── bookings.service.ts
│   │   │   │   └── bookings.routes.ts
│   │   │   │
│   │   │   ├── payments/                       # Lazy — Finance Officer role
│   │   │   │   ├── transactions/
│   │   │   │   │   └── transactions.component.ts
│   │   │   │   ├── payouts/
│   │   │   │   │   └── payouts.component.ts
│   │   │   │   ├── refunds/
│   │   │   │   │   └── refunds.component.ts
│   │   │   │   ├── store/
│   │   │   │   │   ├── payments.actions.ts
│   │   │   │   │   ├── payments.effects.ts
│   │   │   │   │   ├── payments.reducer.ts
│   │   │   │   │   └── payments.selectors.ts
│   │   │   │   ├── services/
│   │   │   │   │   └── payments.service.ts
│   │   │   │   └── payments.routes.ts
│   │   │   │
│   │   │   ├── reviews/                        # Lazy
│   │   │   │   ├── review-queue/
│   │   │   │   │   └── review-queue.component.ts
│   │   │   │   ├── store/
│   │   │   │   │   └── reviews.store.ts
│   │   │   │   └── reviews.routes.ts
│   │   │   │
│   │   │   ├── reports/                        # Lazy
│   │   │   │   ├── report-queue/
│   │   │   │   │   └── report-queue.component.ts
│   │   │   │   ├── report-detail/
│   │   │   │   │   └── report-detail.component.ts
│   │   │   │   ├── store/
│   │   │   │   │   └── reports.store.ts
│   │   │   │   └── reports.routes.ts
│   │   │   │
│   │   │   ├── chat/                           # Lazy — admin support chat
│   │   │   │   ├── chat-list/
│   │   │   │   │   └── chat-list.component.ts
│   │   │   │   ├── chat-window/
│   │   │   │   │   └── chat-window.component.ts
│   │   │   │   ├── store/
│   │   │   │   │   ├── chat.actions.ts
│   │   │   │   │   ├── chat.effects.ts
│   │   │   │   │   ├── chat.reducer.ts
│   │   │   │   │   └── chat.selectors.ts
│   │   │   │   └── chat.routes.ts
│   │   │   │
│   │   │   └── analytics/                      # Lazy — Super Admin only
│   │   │       ├── analytics.component.ts
│   │   │       ├── components/
│   │   │       │   ├── revenue-chart.component.ts
│   │   │       │   ├── worker-quality.component.ts
│   │   │       │   └── booking-heatmap.component.ts
│   │   │       └── analytics.routes.ts
│   │   │
│   │   ├── app.config.ts                       # provideStore, provideEffects, provideRouter
│   │   ├── app.routes.ts
│   │   └── app.component.ts
│   │
│   ├── environments/
│   │   ├── environment.ts
│   │   └── environment.prod.ts
│   │
│   └── styles.css                              # @import "tailwindcss"; @theme { ... }
│
├── tailwind.config.ts                          # v4 — minimal; mostly @theme in CSS
├── angular.json
├── tsconfig.json
└── package.json
```

---

## 🧩 Core Modules

### Route guards

```typescript
// core/auth/role.guard.ts
export const roleGuard = (allowedRoles: AdminRole[]): CanActivateFn =>
  () => {
    const role = inject(Store).selectSignal(selectAdminRole)();
    return allowedRoles.includes(role)
      ? true
      : inject(Router).createUrlTree(['/unauthorized']);
  };

// app.routes.ts
{
  path: 'payments',
  loadChildren: () => import('./features/payments/payments.routes'),
  canActivate: [authGuard, roleGuard(['super_admin', 'finance_officer'])]
}
```

### Kobo → Naira pipe

```typescript
// shared/pipes/kobo-to-naira.pipe.ts
@Pipe({ name: 'koboToNaira', standalone: true })
export class KoboToNairaPipe implements PipeTransform {
  transform(kobo: bigint | number | null): string {
    if (kobo == null) return '—';
    const naira = Number(kobo) / 100;
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(naira);
  }
}

// Usage in template
{{ booking.totalAmountKobo | koboToNaira }}   // → ₦50,000
```

### Real-time queue updates via Socket.io

```typescript
// core/socket/socket.service.ts
@Injectable({ providedIn: 'root' })
export class SocketService {
  private socket!: Socket;
  private store = inject(Store);

  connect(token: string): void {
    this.socket = io(environment.wsUrl, {
      auth: { token },
      transports: ['websocket'],
    });

    // Push live events directly into NgRx store
    this.socket.on('verification.submitted', (data) =>
      this.store.dispatch(VerificationActions.queueItemAdded({ item: data }))
    );
    this.socket.on('dispute.opened', (data) =>
      this.store.dispatch(BookingActions.disputeOpened({ dispute: data }))
    );
    this.socket.on('report.escalated', (data) =>
      this.store.dispatch(ReportActions.escalated({ report: data }))
    );
  }

  disconnect(): void {
    this.socket?.disconnect();
  }
}
```

---

## 💬 In-App Chat Flow

Admin agents can communicate with clients and workers directly from the dashboard to resolve support cases.

### Chat architecture

```mermaid
sequenceDiagram
    participant Admin as Admin Agent
    participant NgRx as NgRx Chat Store
    participant Socket as Socket.io Client
    participant Server as NestJS WS Gateway
    participant DB as PostgreSQL
    participant User as Client / Worker

    Admin->>NgRx: dispatch(ChatActions.openConversation({ userId }))
    NgRx->>Server: HTTP GET /api/v1/admin/chat/:conversationId/messages
    Server->>DB: fetch message history (last 50)
    DB-->>NgRx: messages[]
    NgRx-->>Admin: render chat window

    Admin->>Socket: emit('chat:join', { conversationId })
    Server-->>Socket: emit('chat:history', { messages })

    Note over Admin,User: Admin types message
    Admin->>NgRx: dispatch(ChatActions.sendMessage({ text }))
    NgRx->>Socket: emit('chat:send', { conversationId, text, attachments? })
    Server->>DB: persist message
    Server-->>User: emit('chat:message', { message })
    Server-->>Admin: emit('chat:message:ack', { messageId, sentAt })
    NgRx-->>Admin: optimistic update → confirmed

    Note over User,Server: User is typing
    User->>Server: emit('chat:typing', { conversationId })
    Server-->>Admin: emit('chat:typing', { userId, name })
    NgRx-->>Admin: show typing indicator (auto-clear after 3s)

    Note over Admin,User: File attachment
    Admin->>Server: HTTP POST /api/v1/admin/chat/upload (multipart)
    Server->>S3: store file, return url
    Server-->>Admin: { fileUrl, fileName, fileSize }
    Admin->>Socket: emit('chat:send', { conversationId, fileUrl, fileType: 'image' })
    Server-->>User: emit('chat:message', { fileUrl, fileType })

    Note over User,Server: Read receipts
    User->>Server: emit('chat:read', { conversationId, lastReadAt })
    Server-->>Admin: emit('chat:read', { userId, lastReadAt })
    NgRx-->>Admin: update read receipt indicator
```

### NgRx chat state

```typescript
// features/chat/store/chat.reducer.ts
export interface ChatState {
  conversations:   Conversation[];
  activeId:        string | null;
  messages:        Record<string, Message[]>;   // keyed by conversationId
  typing:          Record<string, string[]>;     // conversationId → userIds typing
  presence:        Record<string, 'online' | 'offline' | 'away'>;
  unreadCounts:    Record<string, number>;
  uploadStatus:    'idle' | 'uploading' | 'error';
}

export const ChatActions = createActionGroup({
  source: 'Chat',
  events: {
    'Open Conversation':     props<{ conversationId: string }>(),
    'Messages Loaded':       props<{ conversationId: string; messages: Message[] }>(),
    'Message Received':      props<{ message: Message }>(),
    'Send Message':          props<{ conversationId: string; text: string; attachment?: FileAttachment }>(),
    'Message Sent':          props<{ message: Message }>(),
    'Typing Started':        props<{ conversationId: string; userId: string; name: string }>(),
    'Typing Stopped':        props<{ conversationId: string; userId: string }>(),
    'Presence Updated':      props<{ userId: string; status: PresenceStatus }>(),
    'Read Receipt Updated':  props<{ conversationId: string; userId: string; lastReadAt: string }>(),
    'Upload File':           props<{ conversationId: string; file: File }>(),
    'Upload File Success':   props<{ conversationId: string; attachment: FileAttachment }>(),
  }
});
```

### Socket events reference

| Direction        | Event                  | Payload                                               |
| ---------------- | ---------------------- | ----------------------------------------------------- |
| Client → Server  | `chat:join`            | `{ conversationId }`                                  |
| Client → Server  | `chat:send`            | `{ conversationId, text?, fileUrl?, fileType? }`      |
| Client → Server  | `chat:typing`          | `{ conversationId }`                                  |
| Client → Server  | `chat:read`            | `{ conversationId, lastReadAt }`                      |
| Client → Server  | `chat:leave`           | `{ conversationId }`                                  |
| Server → Client  | `chat:message`         | `{ message: Message }`                                |
| Server → Client  | `chat:message:ack`     | `{ messageId, sentAt }`                               |
| Server → Client  | `chat:typing`          | `{ userId, name, conversationId }`                    |
| Server → Client  | `chat:read`            | `{ userId, lastReadAt, conversationId }`              |
| Server → Client  | `chat:presence`        | `{ userId, status: 'online' \| 'offline' \| 'away' }` |
| Server → Client  | `chat:history`         | `{ messages: Message[] }`                             |

---

## 🔌 API Integration

All API calls go through Angular's `HttpClient` with the auth interceptor attached. Services return typed `Observable<ApiResponse<T>>`.

```typescript
// features/verification/services/verification.service.ts
@Injectable({ providedIn: 'root' })
export class VerificationService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/admin/verifications`;

  getQueue(filters?: VerificationFilters): Observable<ApiResponse<VerificationSubmission[]>> {
    return this.http.get<ApiResponse<VerificationSubmission[]>>(this.base, {
      params: { ...filters }
    });
  }

  approve(id: string, note?: string): Observable<void> {
    return this.http.patch<void>(`${this.base}/${id}/approve`, { note });
  }

  reject(id: string, reason: string): Observable<void> {
    return this.http.patch<void>(`${this.base}/${id}/reject`, { reason });
  }

  requestDocs(id: string, message: string): Observable<void> {
    return this.http.patch<void>(`${this.base}/${id}/request-docs`, { message });
  }
}
```

---

## 🎨 UI/UX Guidelines

### Design principles

- **Data density** — Admins process queues fast; tables over cards
- **Status clarity** — Every record shows its current state with a coloured badge
- **Action confirmation** — Irreversible actions (suspend, refund) require a confirm dialog
- **Role-based visibility** — Menu items and action buttons hidden if role lacks permission

### Tailwind CSS v4 setup

```css
/* src/styles.css */
@import "tailwindcss";

@theme {
  /* Brand */
  --color-brand-900: #1A5276;
  --color-brand-600: #2E86C1;
  --color-brand-100: #D6EAF8;

  /* Role accents */
  --color-admin:   #C0392B;
  --color-hw:      #1A7A4A;
  --color-hs:      #7D3C98;
  --color-client:  #2E86C1;

  /* Status */
  --color-verified:  #10b981;
  --color-pending:   #f59e0b;
  --color-rejected:  #ef4444;
  --color-suspended: #6b7280;

  /* Typography */
  --font-sans: 'Inter Variable', ui-sans-serif, system-ui;
  --font-mono: 'JetBrains Mono', ui-monospace;

  /* Radius */
  --radius-card: 0.75rem;
}
```

### Layout structure

```
┌─────────────────────────────────────────────────────────────────┐
│  CareGiverNG Admin          🔍 Search          🔔 3  ⚙️  👤 AJ  │
├──────────────────┬──────────────────────────────────────────────┤
│                  │                                              │
│  📊 Dashboard    │  Verification Queue                    [48]  │
│  👥 Users        │  ┌──────┬────────────┬──────────┬────────┐  │
│  ✅ Verifications│  │ ID   │ Worker     │ Submitted│ Action │  │
│  📅 Bookings     │  ├──────┼────────────┼──────────┼────────┤  │
│  ⚖️  Disputes    │  │ HW-1 │ Amaka J.  │ 2hr ago  │ Review │  │
│  💳 Payments     │  │ HW-2 │ Emeka O.  │ 4hr ago  │ Review │  │
│  ⭐ Reviews      │  │ HS-1 │ Fatima A. │ 6hr ago  │ Review │  │
│  🚨 Reports      │  └──────┴────────────┴──────────┴────────┘  │
│  💬 Chat         │                                              │
│  📈 Analytics    │                                              │
│                  │                                              │
└──────────────────┴──────────────────────────────────────────────┘
```

### Responsive behaviour

| Viewport            | Sidebar                     | Layout                          |
| ------------------- | --------------------------- | ------------------------------- |
| Desktop (≥1280px)   | Expanded (with labels)      | Full sidebar + content          |
| Laptop (1024–1279px)| Collapsed (icons only)      | Icon sidebar + content          |
| Tablet (<1024px)    | Hidden — hamburger trigger  | Full-width content              |

---

## ⚙️ Environment & Config

```typescript
// environments/environment.ts
export const environment = {
  production: false,
  apiUrl:     'http://localhost:3000/api/v1',
  wsUrl:      'http://localhost:3000',
};

// environments/environment.prod.ts
export const environment = {
  production: true,
  apiUrl:     'https://api.caregiverng.com/api/v1',
  wsUrl:      'https://api.caregiverng.com',
};
```

---

## 🔧 Development Notes

> ⚠️ **Standalone components only**
> Angular 21 project uses standalone components throughout. `NgModule` is not used.

> ⚠️ **Signals vs NgRx**
> Use Angular Signals for local UI state (open/close, active tab, form step).
> Use NgRx Store for anything shared, async, or that needs time-travel debugging.

> ⚠️ **Role enforcement is also enforced server-side**
> Hiding a menu item in Angular is UX — not security.
> The NestJS backend enforces role checks on every `/admin/*` endpoint independently.

> ⚠️ **AG Grid licence**
> AG Grid Community is free. AG Grid Enterprise (needed for row grouping, Excel export)
> requires a commercial licence. Confirm before adding Enterprise features.

---

## 🚀 Next Steps

1. [ ] Scaffold Angular 21 project (`ng new caregiverng-admin --standalone --style=css`)
2. [ ] Install and configure NgRx 19 (`ng add @ngrx/store @ngrx/effects @ngrx/router-store`)
3. [ ] Set up Tailwind CSS v4 with `@theme` config
4. [ ] Build app shell: sidebar, topbar, router outlet
5. [ ] Implement JWT auth with interceptor and refresh token rotation
6. [ ] Build verification queue (first production feature)
7. [ ] Add Socket.io service and wire to NgRx store
8. [ ] Build bookings and dispute management
9. [ ] Build payments and payout dashboard
10. [ ] Implement admin chat feature
11. [ ] Add analytics dashboard (ECharts)
12. [ ] Role-based routing and `*hasRole` directive
13. [ ] Unit tests for all NgRx reducers and effects
14. [ ] Deploy as static SPA (separate subdomain: `admin.caregiverng.com`)

---

*Last updated: June 2026*