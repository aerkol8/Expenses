import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Auth, CurrentUser } from '../../core/services/auth';

@Component({
  selector: 'app-dashboard',
  imports: [],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private readonly authService = inject(Auth);
  private readonly router = inject(Router);

  currentUser: CurrentUser | null = this.authService.getStoredCurrentUser();
  errorMessage = '';

  ngOnInit(): void {
    this.authService.getCurrentUser().subscribe({
      next: (user) => {
        console.log('Kullanıcı:', user);
        this.currentUser = user;
      },
      error: (error) => {
        if (this.currentUser) {
          return;
        }

        console.error('/me hatası:', error);
        this.errorMessage = 'Kullanıcı bilgileri alınamadı.';
      },
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
