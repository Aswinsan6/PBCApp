import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { LoaderService } from './loader.service';

/** Only page-data reads (GET) drive the loader; saves/uploads keep their own button states. */
export const loaderInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.method !== 'GET' || req.url.includes('/auth/') || req.params.has('_silent')) return next(req);
  const loader = inject(LoaderService);
  loader.reqStart();
  return next(req).pipe(finalize(() => loader.reqEnd()));
};
