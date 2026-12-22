import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ListVerificationQueueResponse, ReviewVerificationRequest } from './verification.models';

// HTTP calls for the identity/credential verification queue.
@Injectable({ providedIn: 'root' })
export class VerificationService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/admin/verifications`;

  getQueue(): Observable<ListVerificationQueueResponse> {
    return this.http.get<ListVerificationQueueResponse>(this.base);
  }

  review(id: string, decision: ReviewVerificationRequest['decision'], note?: string): Observable<void> {
    const body: ReviewVerificationRequest = { decision, note };
    return this.http.patch<void>(`${this.base}/${id}`, body);
  }
}
