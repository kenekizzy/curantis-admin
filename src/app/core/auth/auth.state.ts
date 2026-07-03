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
