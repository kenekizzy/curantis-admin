import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { BookingsService } from './bookings.service';
import { BookingDetailResponse, ListBookingsResponse } from './bookings.models';

describe('BookingsService', () => {
  let service: BookingsService;
  let httpMock: HttpTestingController;
  const base = `${environment.apiUrl}/admin/bookings`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(BookingsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('requests the bookings list with pagination params', () => {
    const response: ListBookingsResponse = { data: [], meta: { total: 0, page: 1, limit: 20 } };

    service.list({ page: 1, limit: 20 }).subscribe((res) => expect(res).toEqual(response));

    const req = httpMock.expectOne((r) => r.url === base);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('page')).toBe('1');
    expect(req.request.params.get('limit')).toBe('20');
    req.flush(response);
  });

  it('includes status/dateFrom/dateTo params only when provided', () => {
    service.list({ page: 1, limit: 20, status: 'DISPUTED', dateFrom: '2026-07-01', dateTo: '2026-07-31' }).subscribe();

    const req = httpMock.expectOne((r) => r.url === base);
    expect(req.request.params.get('status')).toBe('DISPUTED');
    expect(req.request.params.get('dateFrom')).toBe('2026-07-01');
    expect(req.request.params.get('dateTo')).toBe('2026-07-31');
    req.flush({ data: [], meta: { total: 0, page: 1, limit: 20 } });
  });

  it('fetches a single booking with its audit logs', () => {
    const response: BookingDetailResponse = {
      data: {
        id: '1',
        clientName: 'Tunde K.',
        workerName: 'Emeka O.',
        categoryName: 'Nursing care',
        status: 'CONFIRMED',
        scheduledStart: '2026-07-12T14:00:00.000Z',
        totalAmountKobo: '6000000',
        logs: [],
      },
    };

    service.getDetail('1').subscribe((res) => expect(res).toEqual(response));

    const req = httpMock.expectOne(`${base}/1`);
    expect(req.request.method).toBe('GET');
    req.flush(response);
  });

  it('sends a PATCH with the reason on forceCancel', () => {
    service.forceCancel('1', 'policy violation').subscribe();

    const req = httpMock.expectOne(`${base}/1/cancel`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ reason: 'policy violation' });
    req.flush(null);
  });
});
