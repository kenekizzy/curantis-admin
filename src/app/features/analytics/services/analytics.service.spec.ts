import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { AnalyticsService } from './analytics.service';
import { DashboardResponse } from './analytics.models';

describe('AnalyticsService', () => {
  let service: AnalyticsService;
  let httpMock: HttpTestingController;
  const base = `${environment.apiUrl}/admin/analytics`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AnalyticsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('requests the single aggregate dashboard endpoint', () => {
    const response: DashboardResponse = {
      data: {
        kpis: {
          gmvKobo: '740000000',
          gmvChangePercent: 18,
          activeBookings: 142,
          inProgressNow: 12,
          verifiedWorkers: 38,
          pendingVerifications: 48,
          openDisputes: 7,
          overdueDisputes: 3,
          bookingCompletionRate: 92,
          averageRating: 4.6,
          disputeRate: 4.7,
        },
        gmvTrend: [{ date: 'Feb', value: 5_000_000 }],
        bookingTrend: [{ date: 'Feb', value: 120 }],
      },
    };

    service.getDashboard().subscribe((res) => expect(res).toEqual(response));

    const req = httpMock.expectOne(base);
    expect(req.request.method).toBe('GET');
    req.flush(response);
  });
});
