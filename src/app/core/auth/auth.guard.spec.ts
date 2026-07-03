import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { authGuard } from './auth.guard';
import { selectIsAuthenticated } from './auth.selectors';

const urlTreeStub = {} as UrlTree;

describe('authGuard', () => {
  let store: MockStore;
  let router: { createUrlTree: jasmine.Spy };

  const runGuard = () =>
    TestBed.runInInjectionContext(() => authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));

  beforeEach(() => {
    router = { createUrlTree: jasmine.createSpy('createUrlTree').and.returnValue(urlTreeStub) };

    TestBed.configureTestingModule({
      providers: [
        provideMockStore({ selectors: [{ selector: selectIsAuthenticated, value: false }] }),
        { provide: Router, useValue: router },
      ],
    });
    store = TestBed.inject(MockStore);
  });

  it('allows navigation when authenticated', () => {
    store.overrideSelector(selectIsAuthenticated, true);
    expect(runGuard()).toBe(true);
  });

  it('redirects to /login when not authenticated', () => {
    store.overrideSelector(selectIsAuthenticated, false);
    const result = runGuard();
    expect(router.createUrlTree).toHaveBeenCalledWith(['/login']);
    expect(result).toBe(urlTreeStub);
  });
});
