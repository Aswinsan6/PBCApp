import { environment } from '../../environments/environment';

/** Wakes the (free-tier, sleeping) API in the background so login is fast when the user gets there. */
let done = false;
export function warmUpApi() {
  if (done) return; done = true;
  try { fetch(`${environment.apiUrl}/auth/ping`, { mode: 'no-cors', cache: 'no-store' }).catch(() => {}); } catch { /* ignore */ }
}
