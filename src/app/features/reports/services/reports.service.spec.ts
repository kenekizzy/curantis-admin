import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { ReportsService } from './reports.service';
import { ListReportsResponse } from './reports.models';

describe('ReportsService', () => {
  let service: ReportsService;
  let httpMock: HttpTestingController;
  const base = `${environment.apiUrl}/admin/reports`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ReportsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('requests all incident reports', () => {
    const response: ListReportsResponse = { data: [] };

    service.list().subscribe((res) => expect(res).toEqual(response));

    const req = httpMock.expectOne(base);
    expect(req.request.method).toBe('GET');
    req.flush(response);
  });

  it('sends a PATCH with status and outcome on update', () => {
    service.update('1', 'RESOLVED', 'Refunded and worker warned').subscribe();

    const req = httpMock.expectOne(`${base}/1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'RESOLVED', outcome: 'Refunded and worker warned' });
    req.flush(null);
  });
});
