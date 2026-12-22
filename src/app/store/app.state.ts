import { RouterReducerState } from '@ngrx/router-store';
import { AuthState } from '../core/auth/auth.state';

// Shape of the root NgRx store's ALWAYS-present slices — 'router' (NgRx Router
// Store, wired in app.config.ts) and 'auth'. Every feature module (users,
// bookings, chat, ...) adds its own slice lazily via route-level provideState(),
// so this root type intentionally does NOT enumerate all of them — see each
// feature's own *.selectors.ts for how it types its own feature-selector.
export interface AppState {
  router: RouterReducerState;
  auth: AuthState;
}
