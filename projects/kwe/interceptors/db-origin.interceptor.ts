import { HttpInterceptorFn } from '@angular/common/http';

export const dbOriginInterceptor = (origin: string): HttpInterceptorFn => (req, next) => {
  const clone = req.clone({
    setHeaders: { 'X-DB-Origin': origin }, 
    body: req.body
  });

  return next(clone);
};