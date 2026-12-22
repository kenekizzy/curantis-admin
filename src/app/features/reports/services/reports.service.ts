import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ListReportsResponse, UpdateReportRequest } from './reports.models';

// HTTP calls for the incident report queue.
@Injectable({ providedIn: 'root' })
export class ReportsService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/admin/reports`;

  list(): Observable<ListReportsResponse> {
    return this.http.get<ListReportsResponse>(this.base);
  }

  update(id: string, status: string, outcome?: string): Observable<void> {
    const body: UpdateReportRequest = { status, outcome };
    return this.http.patch<void>(`${this.base}/${id}`, body);
  }
}
