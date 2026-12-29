import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.getToken();
  if (token) {
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }
  const isAuthCall = req.url.includes('/auth/');
  return next(req).pipe(
    catchError(err => {
      // Token rejected by the server (expired / revoked) → end the session cleanly.
      if (err?.status === 401 && token && !isAuthCall && auth.isLoggedIn())
        auth.expire('Your session has expired. Please sign in again.');
      return throwError(() => err);
    })
  );
};
