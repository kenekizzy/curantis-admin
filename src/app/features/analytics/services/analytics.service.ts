import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { DashboardResponse } from './analytics.models';

// Analytics data source for the (Super Admin-only) dashboard.
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/admin/analytics`;

  // Single aggregate endpoint — not five separate calls firing in parallel, which would be
  // slower, harder to keep consistent, and add needless backend load on every dashboard view.
  getDashboard(): Observable<DashboardResponse> {
    return this.http.get<DashboardResponse>(this.base);
  }
}
