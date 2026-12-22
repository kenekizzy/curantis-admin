import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { ReviewsService } from './reviews.service';
import { ListReviewsResponse } from './reviews.models';

describe('ReviewsService', () => {
  let service: ReviewsService;
  let httpMock: HttpTestingController;
  const base = `${environment.apiUrl}/admin/reviews`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ReviewsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('requests the reviews list without a status param when none is given', () => {
    const response: ListReviewsResponse = { data: [] };

    service.list().subscribe((res) => expect(res).toEqual(response));

    const req = httpMock.expectOne((r) => r.url === base);
    expect(req.request.params.has('status')).toBe(false);
    req.flush(response);
  });

  it('includes the status param when a filter is given', () => {
    service.list('FLAGGED').subscribe();

    const req = httpMock.expectOne((r) => r.url === base);
    expect(req.request.params.get('status')).toBe('FLAGGED');
    req.flush({ data: [] });
  });

  it('sends a DELETE with the reason in the body on remove', () => {
    service.remove('1', 'spam').subscribe();

    const req = httpMock.expectOne(`${base}/1`);
    expect(req.request.method).toBe('DELETE');
    expect(req.request.body).toEqual({ reason: 'spam' });
    req.flush(null);
  });
});
