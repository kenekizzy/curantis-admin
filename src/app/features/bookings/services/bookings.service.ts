import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { BookingDetailResponse, ForceCancelRequest, ListBookingsQuery, ListBookingsResponse } from './bookings.models';

// HTTP calls for admin booking oversight (list/detail/force-cancel).
@Injectable({ providedIn: 'root' })
export class BookingsService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/admin/bookings`;

  list(query: ListBookingsQuery): Observable<ListBookingsResponse> {
    let params = new HttpParams().set('page', query.page).set('limit', query.limit);
    if (query.status) params = params.set('status', query.status);
    if (query.dateFrom) params = params.set('dateFrom', query.dateFrom);
    if (query.dateTo) params = params.set('dateTo', query.dateTo);

    return this.http.get<ListBookingsResponse>(this.base, { params });
  }

  getDetail(id: string): Observable<BookingDetailResponse> {
    return this.http.get<BookingDetailResponse>(`${this.base}/${id}`);
  }

  forceCancel(id: string, reason: string): Observable<void> {
    const body: ForceCancelRequest = { reason };
    return this.http.patch<void>(`${this.base}/${id}/cancel`, body);
  }
}
