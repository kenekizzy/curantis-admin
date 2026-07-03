import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { adminRoleGuard } from './role.guard';
import { selectAdminRole } from './auth.selectors';

const urlTreeStub = {} as UrlTree;

describe('adminRoleGuard', () => {
  let store: MockStore;
  let router: { createUrlTree: jasmine.Spy };

  const runGuard = (allowedRoles: Parameters<typeof adminRoleGuard>[0]) =>
    TestBed.runInInjectionContext(() =>
      adminRoleGuard(allowedRoles)({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );

  beforeEach(() => {
    router = { createUrlTree: jasmine.createSpy('createUrlTree').and.returnValue(urlTreeStub) };

    TestBed.configureTestingModule({
      providers: [
        provideMockStore({ selectors: [{ selector: selectAdminRole, value: null }] }),
        { provide: Router, useValue: router },
      ],
    });
    store = TestBed.inject(MockStore);
  });

  it('allows navigation when the admin role is in the allowed list', () => {
    store.overrideSelector(selectAdminRole, 'FINANCE_OFFICER');
    expect(runGuard(['SUPER_ADMIN', 'FINANCE_OFFICER'])).toBe(true);
  });

  it('redirects to /unauthorized when the admin role is not allowed', () => {
    store.overrideSelector(selectAdminRole, 'VERIFICATION_OFFICER');
    const result = runGuard(['SUPER_ADMIN', 'FINANCE_OFFICER']);
    expect(router.createUrlTree).toHaveBeenCalledWith(['/unauthorized']);
    expect(result).toBe(urlTreeStub);
  });

  it('redirects to /login when there is no admin role at all', () => {
    store.overrideSelector(selectAdminRole, null);
    const result = runGuard(['SUPER_ADMIN']);
    expect(router.createUrlTree).toHaveBeenCalledWith(['/login']);
    expect(result).toBe(urlTreeStub);
  });
});
