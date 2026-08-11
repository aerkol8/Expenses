import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { USER_ROLES, User, UserRole } from '../../models/user';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly roles = USER_ROLES;
  currentUser: User | null = this.authService.getStoredCurrentUser();
  homeRoute = this.authService.getHomeRoute(this.currentUser);
  errorMessage = '';

  ngOnInit(): void {
    this.authService.getCurrentUser().subscribe({
      next: (user) => {
        this.currentUser = user;
        this.homeRoute = this.authService.getHomeRoute(user);
      },
      error: () => {
        if (!this.currentUser) {
          this.errorMessage = 'Unable to load user information.';
        }
      },
    });
  }

  hasRole(role: UserRole): boolean {
    return this.currentUser?.roles.includes(role) ?? false;
  }

  logout(): void {
    this.authService.logout();
    void this.router.navigate(['/login']);
  }
}
