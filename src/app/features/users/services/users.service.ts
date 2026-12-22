import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AdminUserDetail, AdminUserRecord } from '../store/users.state';
import {
  ListUsersApiResponse,
  ListUsersQuery,
  UpdateUserStatusRequest,
  UserDetailApiResponse,
} from './users.models';

// Thin HTTP wrapper around `/api/v1/admin/users`. Called exclusively from
// UsersEffects (never directly from components).
@Injectable({ providedIn: 'root' })
export class UsersService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/admin/users`;

  // GET /api/v1/admin/users?role=...&status=...&pendingReview=true
  list(query: ListUsersQuery = {}): Observable<AdminUserRecord[]> {
    let params = new HttpParams();
    if (query.role) params = params.set('role', query.role);
    if (query.status) params = params.set('status', query.status);
    if (query.pendingReview) params = params.set('pendingReview', 'true');

    return this.http
      .get<ListUsersApiResponse>(this.base, { params })
      .pipe(map((res) => (Array.isArray(res) ? res : (res?.data ?? []))));
  }

  // GET /api/v1/admin/users/:id
  getById(id: string): Observable<AdminUserDetail> {
    return this.http
      .get<UserDetailApiResponse>(`${this.base}/${id}`)
      .pipe(map((res) => ('data' in res && res.data ? res.data : (res as AdminUserDetail))));
  }

  // PATCH /api/v1/admin/users/:id/status
  updateStatus(id: string, status: string, reason: string): Observable<void> {
    const body: UpdateUserStatusRequest = { status, reason };
    return this.http.patch<void>(`${this.base}/${id}/status`, body);
  }
}
