import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { AdminUser } from './auth.state';
import { LoginResponse, RefreshResponse } from './auth.models';

interface DummyAdminAccount {
  email: string;
  password: string;
  user: AdminUser;
}

/**
 * TODO(Phase 2 API wiring): replace with real HttpClient calls to
 * POST /auth/login, /auth/refresh, /auth/logout once the backend is reachable.
 * Dummy accounts below cover one login per admin sub-role for manual/QA testing.
 */
export const DUMMY_ADMIN_ACCOUNTS: readonly DummyAdminAccount[] = [
  { email: 'admin@caregiverng.com', password: 'Admin123!', user: { id: 'admin-1', email: 'admin@caregiverng.com', adminRole: 'SUPER_ADMIN' } },
  { email: 'verification@caregiverng.com', password: 'Verify123!', user: { id: 'admin-2', email: 'verification@caregiverng.com', adminRole: 'VERIFICATION_OFFICER' } },
  { email: 'support@caregiverng.com', password: 'Support123!', user: { id: 'admin-3', email: 'support@caregiverng.com', adminRole: 'SUPPORT_AGENT' } },
  { email: 'finance@caregiverng.com', password: 'Finance123!', user: { id: 'admin-4', email: 'finance@caregiverng.com', adminRole: 'FINANCE_OFFICER' } },
];

@Injectable({ providedIn: 'root' })
export class AuthService {
  login(email: string, password: string): Observable<LoginResponse> {
    const account = DUMMY_ADMIN_ACCOUNTS.find((a) => a.email === email && a.password === password);

    if (!account) {
      return throwError(() => ({ error: { error: { message: 'Invalid email or password' } } })).pipe(delay(400));
    }

    return of({ user: account.user, accessToken: `dummy-token.${account.user.id}` }).pipe(delay(400));
  }

  refresh(): Observable<RefreshResponse> {
    return of({ accessToken: `dummy-token.refreshed.${Date.now()}` }).pipe(delay(200));
  }

  logout(): Observable<void> {
    return of(undefined).pipe(delay(200));
  }
}
