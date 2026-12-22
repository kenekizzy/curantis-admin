import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { LoginResponse, RefreshResponse } from './auth.models';

export const DUMMY_ADMIN_ACCOUNTS = [
  {
    email: 'admin@curantis.ng',
    password: 'password123',
    user: { id: 'admin-1', email: 'admin@curantis.ng', adminRole: 'SUPER_ADMIN' as const },
  },
];

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<{ success: boolean; data: { accessToken: string; adminRole: any } }>(
      `${environment.apiUrl}/admin/auth/login`,
      { identifier: email, password, role: 'ADMIN' }
    ).pipe(
      switchMap((loginRes) => {
        const { accessToken, adminRole } = loginRes.data;
        return this.http.get<{ success: boolean; data: { id: string; email: string } }>(
          `${environment.apiUrl}/users/me`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        ).pipe(
          map((userRes) => {
            const user = userRes.data;
            return {
              accessToken,
              user: {
                id: user.id,
                email: user.email,
                adminRole,
              },
            };
          })
        );
      })
    );
  }

  refresh(): Observable<RefreshResponse> {
    return this.http.post<{ success: boolean; data: { accessToken: string } }>(
      `${environment.apiUrl}/auth/refresh`,
      {},
      { withCredentials: true }
    ).pipe(
      map((res) => ({
        accessToken: res.data.accessToken,
      }))
    );
  }

  logout(): Observable<void> {
    return this.http.post<void>(
      `${environment.apiUrl}/auth/logout`,
      {},
      { withCredentials: true }
    );
  }
}
