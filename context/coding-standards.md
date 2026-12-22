# Coding Standards

## TypeScript

* Strict mode enabled (`"strict": true`)
* No `any` types - use proper typing or `unknown`
* Define interfaces or types for all API responses, models, component inputs, and outputs
* Prefer type inference where obvious, explicit typing where it improves readability
* Use `readonly` for immutable properties where applicable
* Prefer enums only when necessary; otherwise use union string literal types

---

# Angular

## General

* Use **Standalone Components** only (no NgModules unless required for third-party compatibility)
* Use **Signals** for local state management
* Prefer `input()` and `output()` APIs over `@Input()` and `@Output()` when applicable
* Use `inject()` instead of constructor injection where appropriate
* Components should have a single responsibility
* Keep business logic out of components whenever possible
* Extract reusable logic into services
* Use `ChangeDetectionStrategy.OnPush` for every component
* Avoid direct DOM manipulation; use Angular APIs or Renderer2 when necessary

---

## Component Structure

Each component should contain only:

* UI rendering
* User interaction
* Calling services
* Simple computed values

Move the following elsewhere:

* API calls → Services
* State management → Signals or dedicated Store
* Validation logic → Validators
* Utility functions → Shared utilities

---

## Routing

* Use lazy-loaded routes for all feature areas
* Use route guards for authentication and authorization
* Use route resolvers only when data must exist before navigation
* Prefer route parameters over query parameters unless filtering/searching

Example

```text
/dashboard
/dashboard/users
/dashboard/users/:id
/dashboard/settings
```

---

## State Management

Use the simplest solution possible.

Recommended order:

1. Signals
2. SignalStore (NgRx Signals)
3. NgRx Store (only for large applications)

Do not introduce NgRx unless global shared state becomes complex.

---

## Services

* Services should contain:

  * API communication
  * Business logic
  * Data transformation
  * Shared state
* Components should never communicate directly with HttpClient
* Services should return typed Observables or Signals

---

## HTTP

* Use Angular HttpClient
* All API requests must be strongly typed
* Handle errors using interceptors where possible
* Authentication tokens should be attached using HTTP Interceptors
* Never duplicate API URLs throughout the application

Example

```
services/
    auth.service.ts
    user.service.ts
    payment.service.ts
```

---

## Forms

* Use Reactive Forms for all forms
* Strongly type FormGroups where possible
* Create reusable validators
* Display validation messages consistently
* Avoid Template-driven Forms unless the form is extremely simple

---

## File Organization

Use Feature-based architecture.

```
src/

app/

    core/
        guards/
        interceptors/
        services/
        models/

    shared/
        components/
        directives/
        pipes/
        validators/
        utils/

    features/

        auth/
            components/
            pages/
            services/
            models/
            guards/
            routes.ts

        dashboard/
            components/
            pages/
            services/
            models/

        payments/
            components/
            pages/
            services/
            models/

    app.routes.ts
```

Never place feature components inside the shared folder.

The `shared` folder should contain only reusable code.

---

## Naming

Components

```
UserCardComponent
```

Files

```
user-card.component.ts

user-card.component.html

user-card.component.css
```

Services

```
auth.service.ts

payment.service.ts
```

Interfaces

```
User

Payment

ApiResponse
```

Enums

```
UserRole

PaymentStatus
```

Constants

```
API_URL

DEFAULT_PAGE_SIZE
```

Functions

```
getUser()

createPayment()

validatePhone()
```

Variables

```
camelCase
```

---

## Tailwind CSS v4

**CRITICAL**

We are using Tailwind CSS v4.

Do NOT create

```
tailwind.config.ts

tailwind.config.js
```

Configuration belongs inside

```
src/styles.css
```

Example

```css
@import "tailwindcss";

@theme {
  --color-primary: oklch(0.52 0.13 158);
}
```

Use CSS variables for

* Colors
* Typography
* Border radius
* Shadows
* Spacing

Do not use JavaScript configuration.

---

## Styling

* Tailwind CSS v4 for styling
* Use Angular CDK where applicable
* Avoid inline styles
* Prefer utility classes over custom CSS
* Keep component-specific styles minimal
* Support dark mode

---

## Database

Angular should never access the database directly.

Communicate only with backend APIs.

---

## API Models

Every endpoint should have its own request and response models.

Example

```
models/

login-request.ts

login-response.ts

user.ts
```

Never use `any` for API responses.

---

## Error Handling

* Use HTTP Interceptors for common HTTP errors
* Handle component-specific errors locally
* Display user-friendly toast notifications
* Never expose backend exception messages directly to users

---

## Authentication

* Store tokens securely
* Use Route Guards
* Use HTTP Interceptors for Authorization headers
* Handle token refresh centrally
* Redirect unauthorized users to login

---

## Performance

* Always use OnPush Change Detection
* Use `track` in Angular control flow (`@for`) instead of relying on object identity
* Lazy load feature routes
* Defer non-critical UI with `@defer` where appropriate
* Avoid unnecessary subscriptions
* Prefer the `async` pipe or Signals over manual subscriptions

---

## Control Flow

Use the new Angular template syntax.

Prefer

```
@if

@for

@switch

@defer
```

Avoid

```
*ngIf

*ngFor

*ngSwitch
```

unless maintaining legacy code.

---

## RxJS

* Prefer Signals for local component state
* Keep RxJS inside services when possible
* Unsubscribe automatically using `takeUntilDestroyed()`
* Avoid nested subscriptions
* Prefer `switchMap`, `combineLatest`, and `forkJoin` over manual subscription chains

---

## Testing

* Use Jasmine/Karma or Vitest (if configured)
* Test services
* Test utilities
* Test guards
* Mock HTTP requests using HttpTestingController
* Keep tests next to source files

Example

```
auth.service.spec.ts

user.service.spec.ts
```

---

## Code Quality

* No commented-out code
* No unused imports
* No unused variables
* Keep functions under 50 lines where possible
* Keep components focused on a single responsibility
* Prefer composition over inheritance
* Follow Angular Style Guide conventions
* Maintain consistent folder and file naming throughout the project
