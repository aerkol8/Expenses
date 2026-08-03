import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  PartialMatchRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { USER_ROLES, User } from '../models/user';
import { authGuard } from './auth.guard';
import { homeRedirect, roleGuard } from './role.guard';

describe('route guards', () => {
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideRouter([])],
    });

    localStorage.clear();
    router = TestBed.inject(Router);
  });

  afterEach(() => localStorage.clear());

  it('redirects unauthenticated users to login', () => {
    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );

    expect(router.serializeUrl(result as UrlTree)).toBe('/login');
  });

  it('allows a user with the required role', () => {
    storeUser({
      userId: 'employee-1',
      userName: 'employee1',
      roles: [USER_ROLES.employee],
    });

    const result = runRoleGuard([USER_ROLES.employee]);

    expect(result).toBe(true);
  });

  it('redirects a user away from a forbidden role page', () => {
    storeUser({
      userId: 'employee-1',
      userName: 'employee1',
      roles: [USER_ROLES.employee],
    });

    const result = runRoleGuard([USER_ROLES.admin]);

    expect(router.serializeUrl(result as UrlTree)).toBe('/employee');
  });

  it('redirects authenticated users to their role home', () => {
    storeUser({
      userId: 'manager-1',
      userName: 'manager1',
      roles: [USER_ROLES.manager],
    });

    const result = TestBed.runInInjectionContext(() =>
      homeRedirect({} as PartialMatchRouteSnapshot),
    );

    expect(result).toBe('/manager');
  });

  function storeUser(user: User): void {
    localStorage.setItem('access_token', 'test-token');
    localStorage.setItem('current_user', JSON.stringify(user));
  }

  function runRoleGuard(roles: string[]): unknown {
    return TestBed.runInInjectionContext(() =>
      roleGuard(
        { data: { roles } } as unknown as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
      ),
    );
  }
});
