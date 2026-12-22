# Curantis — Admin Operations Dashboard

> Single Page Application built with Angular 18, NgRx 18, Tailwind CSS v4, and Apache ECharts for platform operations and clinical moderation.

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Administrative Roles](#-administrative-roles)
- [Key Features](#-key-features)
- [Tech Stack & Architecture](#-tech-stack--architecture)
- [Getting Started](#-getting-started)
- [Available Scripts](#-available-scripts)
- [State Management Architecture](#-state-management-architecture)
- [Project Structure](#-project-structure)

---

## 🎯 Overview

The **Curantis Admin Dashboard** is an internal operations hub used by Curantis staff to govern the marketplace, verify credentials of healthcare workers and students, manage users, arbitrate booking disputes, monitor financial payouts, and inspect platform analytics.

It communicates with the NestJS backend via the `/api/v1/admin/*` API surface and connects to the `/chat` Socket.io namespace for real-time customer support.

---

## 👥 Administrative Roles

Access is controlled via the `*hasRole` structural directive and route guards according to staff responsibilities:

| Admin Role | Responsibilities |
|---|---|
| **`SUPER_ADMIN`** | Full platform access: user suspension/activation, admin provisioning, role editing, and system settings |
| **`VERIFICATION_OFFICER`** | Reviews government NIN cards, hospital badges, student IDs, and verification selfies |
| **`SUPPORT_AGENT`** | Monitors active bookings, force-cancels bookings in emergencies, resolves incident reports, moderates reviews |
| **`FINANCE_OFFICER`** | Handles payment disputes, approves worker payouts, authorizes partial/full refunds |

---

## 🚀 Key Features

- **Executive Analytics**: Live KPI counters for Gross Merchandise Value (GMV), active bookings, verified workers, and overdue disputes, powered by Apache ECharts.
- **Verification Queue**: Multi-tab review system with side-by-side identity document comparisons and approval/rejection workflows.
- **Booking & Dispute Oversight**: Real-time lifecycle monitoring, event logs, and dispute arbitration.
- **User Directory**: Searchable list of all registered clients and healthcare workers with account suspension tools.
- **Financial Controls**: Payout audit log, commission calculations, and Paystack refund processing.
- **Live Support Chat**: Real-time Socket.io chat interface to communicate directly with users during active disputes.

---

## 🛠️ Tech Stack & Architecture

- **Framework**: Angular 18 (Standalone Components, `OnPush` change detection default)
- **Language**: TypeScript 5.5+
- **Styling**: Tailwind CSS v4 (CSS-first configuration via `@theme`)
- **State Management**: NgRx 18 (Feature stores for server data) + Angular Signals (for local component state)
- **Visualizations**: `ngx-echarts` + `echarts` (modular import of line and bar charts)
- **Real-time**: `socket.io-client` on `/chat` namespace
- **Icons & UI**: Custom SVG icon suite with dark-mode optimized color palette

---

## 🏁 Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Verify Configuration**:
   Ensure `src/environments/environment.ts` points to the active NestJS server:
   ```typescript
   export const environment = {
     production: false,
     apiUrl: 'http://localhost:5000/api/v1',
     wsUrl: 'http://localhost:5000',
   };
   ```

3. **Start the Development Server**:
   ```bash
   npm start
   # Or using Angular CLI:
   ng serve
   ```
   Navigate to **`http://localhost:4200`** in your browser.

---

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm start` | Runs dev server on `http://localhost:4200` with hot reloading |
| `npm run build` | Compiles application into `dist/admin` for production |
| `npm run watch` | Builds application with continuous watch mode |
| `npm test` | Executes unit tests via Karma and Jasmine |

---

## 🧠 State Management Architecture

The dashboard applies a strict separation of concerns:
1. **Angular Signals (`signal()`, `computed()`)**: Used for ephemeral component-local state (modal toggles, active tabs, filter input drafts).
2. **NgRx Store (`@ngrx/store` + `@ngrx/effects`)**: Used for server-synchronized data that spans multiple views. Each domain feature has an isolated feature slice:
   - `auth`: Access tokens, admin role, and profile
   - `verifications`: Pending queue, selected worker verification document
   - `bookings`: Active booking list and audit trail
   - `disputes`: Open dispute tickets and resolution dialogs
   - `analytics`: Cached KPI metrics and monthly GMV trends

---

## 📂 Project Structure

```
admin/
├── src/
│   ├── app/
│   │   ├── core/                  # Singleton services (Auth, Sockets, Interceptors)
│   │   ├── shared/                # Pure reusable presentation components, pipes, *hasRole
│   │   ├── layout/                # Sidebar, Topbar, and AppShell layout
│   │   ├── store/                 # Root AppState composition
│   │   └── features/              # Lazy-loaded business domains
│   │       ├── analytics/         # ECharts KPIs and revenue trends
│   │       ├── auth/              # Admin login screen and state
│   │       ├── bookings/          # Booking list and detail view
│   │       ├── chat/              # Real-time admin support chat
│   │       ├── dashboard/         # Landing dashboard overview
│   │       ├── disputes/          # Dispute arbitration and resolution
│   │       ├── payments/          # Payouts and financial records
│   │       ├── reports/           # Incident reporting queue
│   │       ├── reviews/           # Public review moderation
│   │       ├── users/             # User directory & status toggle
│   │       └── verification/      # Worker credential verification queue
│   ├── environments/              # Dev and Prod API/WebSocket URLs
│   ├── styles.css                 # Tailwind CSS v4 entry point
│   └── main.ts                    # Application bootstrap
└── context/                       # Feature specifications & design context
```
