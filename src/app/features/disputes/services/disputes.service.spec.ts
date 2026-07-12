import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { DisputesService } from './disputes.service';
import { ListDisputesResponse } from './disputes.models';

describe('DisputesService', () => {
  let service: DisputesService;
  let httpMock: HttpTestingController;
  const base = `${environment.apiUrl}/admin/disputes`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(DisputesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('requests the open disputes queue', () => {
    const response: ListDisputesResponse = { data: [] };

    service.list().subscribe((res) => expect(res).toEqual(response));

    const req = httpMock.expectOne(base);
    expect(req.request.method).toBe('GET');
    req.flush(response);
  });

  it('sends a PATCH with the decision, outcome, and refund amount on resolve', () => {
    service
      .resolve('BK-441', { decision: 'partial_refund', outcome: 'Split responsibility', refundAmountKobo: '900000' })
      .subscribe();

    const req = httpMock.expectOne(`${base}/BK-441/resolve`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({
      decision: 'partial_refund',
      outcome: 'Split responsibility',
      refundAmountKobo: '900000',
    });
    req.flush(null);
  });
});
