import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthServices } from '../layouts/servises/services';

/** Только для вошедших пользователей */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthServices);
  return auth.isAuthenticated()
    ? true
    : inject(Router).createUrlTree(['/login'], { queryParams: { accessDenied: true, returnUrl: state.url } });
};

/** Только для администратора */
export const adminGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthServices);
  if (auth.isAdmin()) { return true; }
  return inject(Router).createUrlTree(['/login'], { queryParams: { accessDenied: true, returnUrl: state.url } });
};
