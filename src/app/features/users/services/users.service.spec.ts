import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { UsersService } from './users.service';
import { ListUsersResponse } from './users.models';

describe('UsersService', () => {
  let service: UsersService;
  let httpMock: HttpTestingController;
  const base = `${environment.apiUrl}/admin/users`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(UsersService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('requests the users list with pagination params', () => {
    const response: ListUsersResponse = { data: [], meta: { total: 0, page: 1, limit: 20 } };

    service.list({ page: 1, limit: 20 }).subscribe((res) => expect(res).toEqual(response));

    const req = httpMock.expectOne((r) => r.url === base);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('page')).toBe('1');
    expect(req.request.params.get('limit')).toBe('20');
    req.flush(response);
  });

  it('includes role, status, and search params only when provided', () => {
    service.list({ page: 2, limit: 10, role: 'HW', status: 'ACTIVE', search: 'amaka' }).subscribe();

    const req = httpMock.expectOne((r) => r.url === base);
    expect(req.request.params.get('role')).toBe('HW');
    expect(req.request.params.get('status')).toBe('ACTIVE');
    expect(req.request.params.get('search')).toBe('amaka');
    req.flush({ data: [], meta: { total: 0, page: 2, limit: 10 } });
  });

  it('sends a PATCH with status and reason on updateStatus', () => {
    service.updateStatus('1', 'SUSPENDED', 'policy violation').subscribe();

    const req = httpMock.expectOne(`${base}/1/status`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'SUSPENDED', reason: 'policy violation' });
    req.flush(null);
  });
});
