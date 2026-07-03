import { TestBed } from '@angular/core/testing';
import { AuthService, DUMMY_ADMIN_ACCOUNTS } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthService);
  });

  it('resolves with the matching dummy account on correct credentials', (done) => {
    const account = DUMMY_ADMIN_ACCOUNTS[0];
    service.login(account.email, account.password).subscribe((res) => {
      expect(res.user).toEqual(account.user);
      expect(res.accessToken).toContain(account.user.id);
      done();
    });
  });

  it('errors with an invalid-credentials message on a wrong password', (done) => {
    const account = DUMMY_ADMIN_ACCOUNTS[0];
    service.login(account.email, 'wrong-password').subscribe({
      error: (err) => {
        expect(err.error.error.message).toBe('Invalid email or password');
        done();
      },
    });
  });

  it('refresh resolves with a new access token', (done) => {
    service.refresh().subscribe((res) => {
      expect(res.accessToken).toContain('dummy-token.refreshed.');
      done();
    });
  });

  it('logout resolves', (done) => {
    service.logout().subscribe((value) => {
      expect(value).toBeUndefined();
      done();
    });
  });
});
