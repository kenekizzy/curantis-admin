# Curantis Admin Dashboard — Claude & AI Assistant Guide

This is the internal administrative dashboard for the **Curantis** healthcare marketplace platform. It allows Curantis administrative staff (Super Admin, Verification Officer, Support Agent, Finance Officer) to verify healthcare workers and students, arbitrate disputes, oversee escrow payments, handle incident reports, and monitor platform analytics.

---

## 🧭 Context Files

Read these files in `context/` for architecture and feature specifications:

- `@context/project-overview.md` — Admin dashboard architecture, tech stack, and module designs
- `@context/coding-standards.md` — Angular 18 standalone component rules, signals, and NgRx patterns
- `@context/overall-project-structure.md` — Monorepo-wide domain models, user journeys, and data schemas
- `@context/current-feature.md` — Completed features and recent updates
- `ARCHITECTURE.md` — Detailed architectural layers, state separation, and request flow

---

## ⚙️ Development Commands

```bash
# Start development server (serves on http://localhost:4200 with auto-reload)
npm start
# Or using Angular CLI directly:
ng serve

# Build production bundle to dist/
npm run build

# Build with watch mode for development
npm run watch

# Run unit tests via Karma
npm test
```

> **Note**: This application runs on port **4200** by default (`http://localhost:4200`), communicating with the NestJS backend at `http://localhost:5000/api/v1`.

---

## 🏛️ Core Architecture & Conventions

1. **Angular 18 Standalone Components**:
   - No `NgModules`. All components, pipes, and directives must be `standalone: true`.
   - Use `ChangeDetectionStrategy.OnPush` on all components.
   - Inject dependencies via `inject(ServiceName)` rather than constructor injection.
2. **State Management Division**:
   - **Angular Signals (`signal()`, `computed()`)**: For component-local ephemeral state (form inputs, dropdown open states, active tabs).
   - **NgRx Feature Stores**: For server data fetched from the API and shared across the application (`auth`, `users`, `verification`, `bookings`, `disputes`, `payments`, `analytics`).
3. **Role-Based UI Rendering**:
   - Use the `*hasRole="['SUPER_ADMIN', 'FINANCE_OFFICER']"` structural directive to conditionally render administrative controls based on the logged-in admin's privileges.
4. **Styling with Tailwind CSS v4**:
   - All styling uses Tailwind CSS v4 configured via `@theme` in `src/styles.css`.
   - Do NOT introduce a `tailwind.config.js` or `tailwind.config.ts`.
5. **Real-Time Support Chat**:
   - `SocketService` connects to the `/chat` namespace at `${environment.wsUrl}/chat` (port 5000 in development).