import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { selectAuthToken } from '../../../core/auth/auth.selectors';
import { HoldPayoutRequest, IssueRefundRequest, ListPayoutsResponse, ListTransactionsResponse } from './payments.models';

// HTTP calls for transactions, payouts, holds, refunds, and CSV export.
@Injectable({ providedIn: 'root' })
export class PaymentsService {
  private http = inject(HttpClient);
  private store = inject(Store);
  private paymentsBase = `${environment.apiUrl}/admin/payments`;
  private payoutsBase = `${environment.apiUrl}/admin/payouts`;

  listTransactions(): Observable<ListTransactionsResponse> {
    return this.http.get<ListTransactionsResponse>(this.paymentsBase);
  }

  listPayouts(): Observable<ListPayoutsResponse> {
    return this.http.get<ListPayoutsResponse>(this.payoutsBase);
  }

  releasePayout(bookingId: string): Observable<void> {
    return this.http.patch<void>(`${this.payoutsBase}/${bookingId}/release`, {});
  }

  holdPayout(bookingId: string, reason: string): Observable<void> {
    const body: HoldPayoutRequest = { reason };
    return this.http.patch<void>(`${this.payoutsBase}/${bookingId}/hold`, body);
  }

  issueRefund(paymentId: string, amountKobo: string, reason: string): Observable<void> {
    const body: IssueRefundRequest = { amountKobo, reason };
    return this.http.post<void>(`${this.paymentsBase}/${paymentId}/refund`, body);
  }

  // window.open can't carry an Authorization header, so the export endpoint accepts a
  // signed, short-expiry token as a query param instead — a narrow, deliberate exception
  // to the "always use the Authorization header" rule, scoped only to this download.
  exportTransactionsCsv(): void {
    const token = this.store.selectSignal(selectAuthToken)();
    const url = token
      ? `${this.paymentsBase}/export?token=${encodeURIComponent(token)}`
      : `${this.paymentsBase}/export`;
    window.open(url, '_blank');
  }
}
