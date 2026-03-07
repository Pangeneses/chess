import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../service/authService/auth.service';
import { AuthModalService } from '../service/authModalService/auth.modal.services';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const authModal = inject(AuthModalService);
  const token = auth.getToken();

  if (token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401) {
        return authModal.showLoginModal().pipe(
          switchMap(() => {
            // re-clone with new token after login
            const newToken = auth.getToken();
            const retryReq = newToken ? req.clone({
              setHeaders: { Authorization: `Bearer ${newToken}` }
            }) : req;
            return next(retryReq);
          })
        );
      }
      return throwError(() => err);
    })
  );
};