import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ListDisputesResponse, ResolveDisputeRequest } from './disputes.models';

@Injectable({ providedIn: 'root' })
export class DisputesService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/admin/disputes`;

  list(): Observable<ListDisputesResponse> {
    return this.http.get<ListDisputesResponse>(this.base);
  }

  resolve(bookingId: string, request: ResolveDisputeRequest): Observable<void> {
    return this.http.patch<void>(`${this.base}/${bookingId}/resolve`, request);
  }
}
