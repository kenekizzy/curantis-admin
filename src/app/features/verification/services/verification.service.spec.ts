import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { VerificationService } from './verification.service';

describe('VerificationService', () => {
  let service: VerificationService;
  let httpMock: HttpTestingController;
  const base = `${environment.apiUrl}/admin/verifications`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(VerificationService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('requests the verification queue', () => {
    service.getQueue().subscribe((res) => expect(res).toEqual({ data: [] }));

    const req = httpMock.expectOne(base);
    expect(req.request.method).toBe('GET');
    req.flush({ data: [] });
  });

  it('sends a PATCH with decision and note on review', () => {
    service.review('1', 'reject', 'blurry ID photo').subscribe();

    const req = httpMock.expectOne(`${base}/1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ decision: 'reject', note: 'blurry ID photo' });
    req.flush(null);
  });

  it('omits note when not provided', () => {
    service.review('1', 'approve').subscribe();

    const req = httpMock.expectOne(`${base}/1`);
    expect(req.request.body).toEqual({ decision: 'approve', note: undefined });
    req.flush(null);
  });
});
