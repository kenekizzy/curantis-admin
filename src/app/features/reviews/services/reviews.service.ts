import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ListReviewsResponse, RemoveReviewRequest } from './reviews.models';

// HTTP calls for the review moderation queue.
@Injectable({ providedIn: 'root' })
export class ReviewsService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/admin/reviews`;

  // `statusFilter` omitted entirely fetches every review; passed as 'FLAGGED'
  // (the default tab) it narrows to just what needs moderation.
  list(statusFilter?: string): Observable<ListReviewsResponse> {
    let params = new HttpParams();
    if (statusFilter) params = params.set('status', statusFilter);
    return this.http.get<ListReviewsResponse>(this.base, { params });
  }

  remove(id: string, reason: string): Observable<void> {
    const body: RemoveReviewRequest = { reason };
    return this.http.delete<void>(`${this.base}/${id}`, { body });
  }
}
