import { inject } from '@angular/core';
import { CanActivateFn, RedirectFunction, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { UserRole } from '../models/user';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const allowedRoles = route.data['roles'] as readonly UserRole[] | undefined;

  if (!authService.isLoggedIn()) {
    return router.createUrlTree(['/login']);
  }

  if (!allowedRoles?.length) {
    return true;
  }

  const storedUser = authService.getStoredCurrentUser();

  if (storedUser) {
    return authService.hasAnyRole(allowedRoles, storedUser)
      ? true
      : router.createUrlTree([authService.getHomeRoute(storedUser)]);
  }

  return authService.getCurrentUser().pipe(
    map((user) =>
      authService.hasAnyRole(allowedRoles, user)
        ? true
        : router.createUrlTree([authService.getHomeRoute(user)]),
    ),
    catchError(() => {
      authService.logout();
      return of(router.createUrlTree(['/login']));
    }),
  );
};

export const homeRedirect: RedirectFunction = () => {
  const authService = inject(AuthService);

  if (!authService.isLoggedIn()) {
    return '/login';
  }

  const storedUser = authService.getStoredCurrentUser();

  if (storedUser) {
    return authService.getHomeRoute(storedUser);
  }

  return authService.getCurrentUser().pipe(
    map((user) => authService.getHomeRoute(user)),
    catchError(() => {
      authService.logout();
      return of('/login');
    }),
  );
};
