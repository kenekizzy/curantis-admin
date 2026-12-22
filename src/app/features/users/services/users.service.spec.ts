import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { AdminUserDetail, AdminUserRecord } from '../store/users.state';
import { UsersService } from './users.service';

const sampleUser: AdminUserRecord = {
  id: 'usr_1',
  email: 'amaka@example.com',
  phone: '+2348012345678',
  role: 'HW',
  status: 'ACTIVE',
  emailVerified: true,
  phoneVerified: false,
  createdAt: '2026-12-10T09:00:00.000Z',
  quickInfo: {
    fullName: 'Amaka Johnson',
    avatarUrl: null,
    state: 'Lagos',
    lga: 'Eti-Osa',
    workerType: 'HW',
    verificationStatus: 'PENDING',
    hourlyRateKobo: '500000',
    avgRating: '4.85',
    reviewCount: 12,
    isAvailable: true,
    hasProfile: true,
  },
  pendingDocuments: {
    totalCount: 1,
    verifications: [
      {
        id: 'ver_1',
        nin: '12345678901',
        idDocUrl: 'https://cdn.example.com/id.jpg',
        selfieUrl: 'https://cdn.example.com/selfie.jpg',
        status: 'PENDING',
        adminNote: null,
        createdAt: '2026-12-11T10:00:00.000Z',
      },
    ],
    credentials: [],
  },
};

const sampleUserDetail: AdminUserDetail = {
  ...sampleUser,
  clientProfile: null,
  workerProfile: {
    id: 'wp_1',
    userId: 'usr_1',
    fullName: 'Amaka Johnson',
    avatarUrl: null,
    bio: 'Registered Nurse',
    workerType: 'HW',
    yearsExperience: 5,
    institution: 'LUTH',
    gradYear: 2020,
    fieldOfStudy: 'Nursing Science',
    hourlyRateKobo: '500000',
    state: 'Lagos',
    lga: 'Eti-Osa',
    languages: ['English', 'Igbo'],
    skills: ['Elderly Care'],
    isAvailable: true,
    verificationStatus: 'PENDING',
    avgRating: '4.85',
    reviewCount: 12,
    createdAt: '2026-12-10T09:05:00.000Z',
    updatedAt: '2026-12-11T09:05:00.000Z',
    credentials: [],
  },
  verifications: sampleUser.pendingDocuments.verifications,
};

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

  it('requests GET /admin/users with no query params by default and unwraps { success, data }', () => {
    service.list().subscribe((users) => expect(users).toEqual([sampleUser]));

    const req = httpMock.expectOne((r) => r.url === base);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.keys()).toEqual([]);
    req.flush({ success: true, data: [sampleUser] });
  });

  it('handles a raw array response from GET /admin/users', () => {
    service.list().subscribe((users) => expect(users).toEqual([sampleUser]));

    const req = httpMock.expectOne((r) => r.url === base);
    expect(req.request.method).toBe('GET');
    req.flush([sampleUser]);
  });

  it('includes role, status, and pendingReview=true only when provided', () => {
    service.list({ role: 'HW', status: 'ACTIVE', pendingReview: true }).subscribe();

    const req = httpMock.expectOne((r) => r.url === base);
    expect(req.request.params.get('role')).toBe('HW');
    expect(req.request.params.get('status')).toBe('ACTIVE');
    expect(req.request.params.get('pendingReview')).toBe('true');
    expect(req.request.params.keys()).toEqual(['role', 'status', 'pendingReview']);
    req.flush({ success: true, data: [] });
  });

  it('requests GET /admin/users/:id and unwraps { success, data }', () => {
    service.getById('usr_1').subscribe((detail) => expect(detail).toEqual(sampleUserDetail));

    const req = httpMock.expectOne(`${base}/usr_1`);
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, data: sampleUserDetail });
  });

  it('handles a raw detail object from GET /admin/users/:id', () => {
    service.getById('usr_1').subscribe((detail) => expect(detail).toEqual(sampleUserDetail));

    const req = httpMock.expectOne(`${base}/usr_1`);
    expect(req.request.method).toBe('GET');
    req.flush(sampleUserDetail);
  });

  it('sends a PATCH with status and reason on updateStatus', () => {
    service.updateStatus('1', 'SUSPENDED', 'policy violation').subscribe();

    const req = httpMock.expectOne(`${base}/1/status`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'SUSPENDED', reason: 'policy violation' });
    req.flush(null);
  });
});
