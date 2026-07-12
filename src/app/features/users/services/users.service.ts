import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ListUsersQuery, ListUsersResponse, UpdateUserStatusRequest } from './users.models';

@Injectable({ providedIn: 'root' })
export class UsersService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/admin/users`;

  list(query: ListUsersQuery): Observable<ListUsersResponse> {
    let params = new HttpParams().set('page', query.page).set('limit', query.limit);
    if (query.role) params = params.set('role', query.role);
    if (query.status) params = params.set('status', query.status);
    if (query.search) params = params.set('search', query.search);

    return this.http.get<ListUsersResponse>(this.base, { params });
  }

  updateStatus(id: string, status: string, reason: string): Observable<void> {
    const body: UpdateUserStatusRequest = { status, reason };
    return this.http.patch<void>(`${this.base}/${id}/status`, body);
  }
}
