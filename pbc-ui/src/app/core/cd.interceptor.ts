import { HttpInterceptorFn } from '@angular/common/http';
import { inject, ApplicationRef } from '@angular/core';
import { finalize } from 'rxjs/operators';

export const changeDetectionInterceptor: HttpInterceptorFn = (req, next) => {
  const appRef = inject(ApplicationRef);
  return next(req).pipe(
    finalize(() => appRef.tick())
  );
};
