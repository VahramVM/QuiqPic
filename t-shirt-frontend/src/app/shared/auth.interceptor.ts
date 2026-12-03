import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthServices } from './layouts/servises/services';

/** Добавляет токен входа ко всем запросам к нашему API */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthServices).getToken();
  if (token && req.url.startsWith('/api/')) {
    req = req.clone({ setHeaders: { Authorization: token } });
  }
  return next(req);
};
