import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { PaymentsService } from './payments.service';
import { ListPayoutsResponse, ListTransactionsResponse } from './payments.models';

describe('PaymentsService', () => {
  let service: PaymentsService;
  let httpMock: HttpTestingController;
  const paymentsBase = `${environment.apiUrl}/admin/payments`;
  const payoutsBase = `${environment.apiUrl}/admin/payouts`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(PaymentsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('requests the transactions list with GMV summary', () => {
    const response: ListTransactionsResponse = { data: [], summary: { gmvKobo: '0', commissionKobo: '0' } };

    service.listTransactions().subscribe((res) => expect(res).toEqual(response));

    const req = httpMock.expectOne(paymentsBase);
    expect(req.request.method).toBe('GET');
    req.flush(response);
  });

  it('requests the payout queue', () => {
    const response: ListPayoutsResponse = { data: [] };

    service.listPayouts().subscribe((res) => expect(res).toEqual(response));

    const req = httpMock.expectOne(payoutsBase);
    expect(req.request.method).toBe('GET');
    req.flush(response);
  });

  it('sends a PATCH with no body on releasePayout', () => {
    service.releasePayout('BK-450').subscribe();

    const req = httpMock.expectOne(`${payoutsBase}/BK-450/release`);
    expect(req.request.method).toBe('PATCH');
    req.flush(null);
  });

  it('sends a PATCH with the reason on holdPayout', () => {
    service.holdPayout('BK-450', 'suspected fraud').subscribe();

    const req = httpMock.expectOne(`${payoutsBase}/BK-450/hold`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ reason: 'suspected fraud' });
    req.flush(null);
  });

  it('sends a POST with amount and reason on issueRefund', () => {
    service.issueRefund('payment_1', '900000', 'dispute_resolution').subscribe();

    const req = httpMock.expectOne(`${paymentsBase}/payment_1/refund`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ amountKobo: '900000', reason: 'dispute_resolution' });
    req.flush(null);
  });
});
