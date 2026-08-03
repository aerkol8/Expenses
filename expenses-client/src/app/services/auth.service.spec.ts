import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LoginResponse } from '../models/login-response';
import { USER_ROLES } from '../models/user';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    localStorage.clear();
    service = TestBed.inject(AuthService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
    localStorage.clear();
  });

  it('stores the token and current user after login', () => {
    const response: LoginResponse = {
      accessToken: 'test-token',
      expiresAtUtc: '2026-08-03T12:00:00Z',
      userId: 'user-1',
      userName: 'employee1',
      roles: [USER_ROLES.employee],
    };

    service.login('employee@expenses.com', 'Employee123!').subscribe();

    const request = httpTesting.expectOne('https://localhost:7297/api/Auth/login');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      email: 'employee@expenses.com',
      password: 'Employee123!',
    });
    request.flush(response);

    expect(service.getToken()).toBe('test-token');
    expect(service.getStoredCurrentUser()).toEqual({
      userId: 'user-1',
      userName: 'employee1',
      roles: [USER_ROLES.employee],
    });
  });

  it('refreshes and stores the current user', () => {
    service.getCurrentUser().subscribe();

    const request = httpTesting.expectOne('https://localhost:7297/api/Auth/me');
    request.flush({
      userId: 'manager-1',
      userName: 'manager1',
      roles: [USER_ROLES.manager],
    });

    expect(service.getStoredCurrentUser()?.userName).toBe('manager1');
  });

  it('removes an invalid stored user', () => {
    localStorage.setItem('current_user', '{invalid json');

    expect(service.getStoredCurrentUser()).toBeNull();
    expect(localStorage.getItem('current_user')).toBeNull();
  });

  it('chooses the home page from the user role', () => {
    localStorage.setItem('access_token', 'test-token');

    expect(
      service.getHomeRoute({
        userId: 'admin-1',
        userName: 'admin1',
        roles: [USER_ROLES.employee, USER_ROLES.admin],
      }),
    ).toBe('/admin');
  });

  it('clears the stored session on logout', () => {
    localStorage.setItem('access_token', 'test-token');
    localStorage.setItem('current_user', '{}');

    service.logout();

    expect(localStorage.getItem('access_token')).toBeNull();
    expect(localStorage.getItem('current_user')).toBeNull();
  });
});
