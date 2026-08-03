import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { LoginResponse } from '../models/login-response';
import { USER_ROLES, User, UserRole } from '../models/user';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly accessTokenKey = 'access_token';
  private readonly currentUserKey = 'current_user';
  private readonly apiUrl = 'https://localhost:7297/api/Auth';

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, { email, password }).pipe(
      tap((response) => {
        localStorage.setItem(this.accessTokenKey, response.accessToken);
        this.storeCurrentUser(response);
      }),
    );
  }

  logout(): void {
    localStorage.removeItem(this.accessTokenKey);
    localStorage.removeItem(this.currentUserKey);
  }

  getToken(): string | null {
    return localStorage.getItem(this.accessTokenKey);
  }

  getCurrentUser(): Observable<User> {
    return this.http
      .get<User>(`${this.apiUrl}/me`)
      .pipe(tap((user) => this.storeCurrentUser(user)));
  }

  getStoredCurrentUser(): User | null {
    const storedUser = localStorage.getItem(this.currentUserKey);

    if (!storedUser) {
      return null;
    }

    try {
      return JSON.parse(storedUser) as User;
    } catch {
      localStorage.removeItem(this.currentUserKey);
      return null;
    }
  }

  isLoggedIn(): boolean {
    return this.getToken() !== null;
  }

  hasAnyRole(
    allowedRoles: readonly UserRole[],
    user: User | null = this.getStoredCurrentUser(),
  ): boolean {
    return user !== null && allowedRoles.some((role) => user.roles.includes(role));
  }

  getHomeRoute(user: User | null = this.getStoredCurrentUser()): string {
    if (!this.isLoggedIn() || !user) {
      return '/login';
    }

    const roleRoutes: ReadonlyArray<readonly [UserRole, string]> = [
      [USER_ROLES.admin, '/admin'],
      [USER_ROLES.accountant, '/accountant'],
      [USER_ROLES.manager, '/manager'],
      [USER_ROLES.employee, '/employee'],
    ];

    return roleRoutes.find(([role]) => user.roles.includes(role))?.[1] ?? '/login';
  }

  private storeCurrentUser(user: User): void {
    const currentUser: User = {
      userId: user.userId,
      userName: user.userName,
      roles: user.roles,
    };

    localStorage.setItem(this.currentUserKey, JSON.stringify(currentUser));
  }
}
