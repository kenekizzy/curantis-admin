// The four admin sub-roles the whole app gates routes/buttons/UI on — see
// role.guard.ts (route-level) and shared/directives/has-role.directive.ts (template-level).
export interface AdminUser {
  id: string;
  email: string;
  adminRole: 'SUPER_ADMIN' | 'VERIFICATION_OFFICER' | 'SUPPORT_AGENT' | 'FINANCE_OFFICER';
}

// The NgRx 'auth' feature slice — the single source of truth for who's logged in
// and whether the app should treat the session as authenticated.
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
