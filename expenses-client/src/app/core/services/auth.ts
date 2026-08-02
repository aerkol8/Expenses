import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { tap } from 'rxjs';

export interface LoginResponse {
  accessToken: string;
  expiresAtUtc: string;
  userId: string;
  userName: string;
  roles: string[];
}
export interface CurrentUser {
  userId: string;
  userName: string;
  roles: string[];
}

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private readonly http = inject(HttpClient);
  private readonly accessTokenKey = 'access_token';
  private readonly currentUserKey = 'current_user';

  private readonly apiUrl = 'https://localhost:7297/api/Auth';

  login(email: string, password: string) {
    return this.http
      .post<LoginResponse>(`${this.apiUrl}/login`, {
        email,
        password,
      })
      .pipe(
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

  getCurrentUser() {
    return this.http
      .get<CurrentUser>(`${this.apiUrl}/me`)
      .pipe(tap((user) => this.storeCurrentUser(user)));
  }

  getStoredCurrentUser(): CurrentUser | null {
    const storedUser = localStorage.getItem(this.currentUserKey);

    if (!storedUser) {
      return null;
    }

    try {
      return JSON.parse(storedUser) as CurrentUser;
    } catch {
      localStorage.removeItem(this.currentUserKey);
      return null;
    }
  }

  isLoggedIn(): boolean {
    return this.getToken() !== null;
  }

  private storeCurrentUser(user: CurrentUser): void {
    const currentUser: CurrentUser = {
      userId: user.userId,
      userName: user.userName,
      roles: user.roles,
    };

    localStorage.setItem(this.currentUserKey, JSON.stringify(currentUser));
  }
}
