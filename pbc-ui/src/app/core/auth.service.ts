import { Injectable, signal, computed, NgZone } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ApiResponse, AuthResponse, LoginRequest } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'pbc_token';
  private readonly USER_KEY = 'pbc_user';
  private readonly ACTIVITY_KEY = 'pbc_last_activity';

  private _user = signal<AuthResponse | null>(this.loadUser());
  user = this._user.asReadonly();
  isLoggedIn = computed(() => !!this._user());
  role = computed(() => this._user()?.role ?? '');
  isAdmin = computed(() => this.role() === 'Admin');
  isCoach = computed(() => this.role() === 'Admin' || this.role() === 'Coach');
  isManager = computed(() => this.role() === 'Admin' || this.role() === 'Manager');
  isPlayer = computed(() => this.role() === 'Player');

  /** Log out after this much inactivity. Change here to tune the portal session length. */
  static readonly IDLE_LIMIT_MIN = 30;
  /** Warn this many seconds before the idle logout. */
  static readonly WARN_SECONDS = 60;

  /** Seconds left before auto-logout, only set while the warning should be shown. */
  sessionWarning = signal<number | null>(null);

  private watchTimer?: any;
  private lastWrite = 0;
  private refreshing = false;
  private lastRefreshTry = 0;
  private listening = false;

  constructor(private http: HttpClient, private router: Router, private zone: NgZone, private snack: MatSnackBar) {}

  // ── session / idle timeout ───────────────────────────────────────────────
  startSessionWatch() {
    this.touch(true);
    if (!this.listening) {
      this.listening = true;
      for (const ev of ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'click'])
        window.addEventListener(ev, () => this.touch(), { passive: true });
    }
    this.zone.runOutsideAngular(() => {
      clearInterval(this.watchTimer);
      this.watchTimer = setInterval(() => this.zone.run(() => this.checkSession()), 1000);
    });
    this.checkSession();
  }

  stopSessionWatch() { clearInterval(this.watchTimer); this.watchTimer = undefined; this.sessionWarning.set(null); }

  /** User chose "Stay signed in". */
  extendSession() { this.touch(true); this.sessionWarning.set(null); this.refreshIfNeeded(); }

  private touch(force = false) {
    if (!this._user() || this.sessionWarning() !== null && !force) return;   // activity can't silently cancel the warning
    const now = Date.now();
    if (!force && now - this.lastWrite < 5000) return;                       // throttle storage writes
    this.lastWrite = now;
    try { localStorage.setItem(this.ACTIVITY_KEY, String(now)); } catch {}
  }

  private lastActivity(): number {
    try { return Number(localStorage.getItem(this.ACTIVITY_KEY)) || Date.now(); } catch { return Date.now(); }
  }

  private checkSession() {
    const u = this._user();
    if (!u) { this.stopSessionWatch(); return; }

    const limit = AuthService.IDLE_LIMIT_MIN * 60_000;
    const idleFor = Date.now() - this.lastActivity();
    const left = Math.ceil((limit - idleFor) / 1000);

    if (left <= 0) { this.expire('You were signed out after a period of inactivity.'); return; }
    this.sessionWarning.set(left <= AuthService.WARN_SECONDS ? left : null);

    const exp = new Date(u.expiry).getTime();
    if (!isNaN(exp) && Date.now() >= exp - 10 * 60_000) this.refreshIfNeeded();
  }

  /** Quietly renews the access token while the user is active, so a busy session never hits the 60-minute token expiry. */
  private refreshIfNeeded() {
    const u = this._user();
    if (!u || this.refreshing || Date.now() - this.lastRefreshTry < 30_000) return;
    this.refreshing = true;
    this.lastRefreshTry = Date.now();
    this.http.post<any>(`${environment.apiUrl}/auth/refresh`,
      { accessToken: u.accessToken, refreshToken: u.refreshToken }).subscribe({
      next: res => {
        this.refreshing = false;
        const data: AuthResponse | undefined = res?.data ?? res?.Data;
        if (data?.accessToken) this.storeUser(data);   // renewing the token is not user activity
      },
      error: err => {
        this.refreshing = false;
        if (err?.status === 401 || err?.status === 400) this.expire('Your session has expired. Please sign in again.');
      }
    });
  }

  /** Clears the session and sends the user to the login page with a reason. */
  expire(message: string) {
    try { sessionStorage.setItem('pbc_logout_reason', message); } catch {}
    this.logout();
    this.zone.run(() => this.snack.open(message, 'OK', { duration: 8000, panelClass: 'session-snack' }));
  }

  login(request: LoginRequest) {
    return this.http.post<any>(
      `${environment.apiUrl}/auth/login`, request
    ).pipe(tap(res => {
      const ok = res?.success ?? res?.Success ?? false;
      const data: AuthResponse = res?.data ?? res?.Data;
      if (ok && data) {
        localStorage.setItem(this.TOKEN_KEY, data.accessToken);
        localStorage.setItem(this.USER_KEY, JSON.stringify(data));
        this._user.set(data);
        this.touch(true);
      }
    }));
  }

  setUser(data: AuthResponse) {
    this.storeUser(data);
    this.touch(true);
  }

  private storeUser(data: AuthResponse) {
    localStorage.setItem(this.TOKEN_KEY, data.accessToken);
    localStorage.setItem(this.USER_KEY, JSON.stringify(data));
    this._user.set(data);
  }

  logout(to = '/login') {
    this.stopSessionWatch();
    this.http.post(`${environment.apiUrl}/auth/logout`, {}).subscribe({ error: () => {} });
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    try { localStorage.removeItem(this.ACTIVITY_KEY); } catch {}
    this._user.set(null);
    this.router.navigate([to]);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private loadUser(): AuthResponse | null {
    try {
      const raw = localStorage.getItem(this.USER_KEY);
      if (!raw) return null;
      // Returning after being away longer than the idle limit → sign out with a message.
      const last = Number(localStorage.getItem(this.ACTIVITY_KEY));
      if (last && Date.now() - last > AuthService.IDLE_LIMIT_MIN * 60_000) {
        localStorage.removeItem(this.USER_KEY); localStorage.removeItem(this.TOKEN_KEY); localStorage.removeItem(this.ACTIVITY_KEY);
        try { sessionStorage.setItem('pbc_logout_reason', 'You were signed out after a period of inactivity.'); } catch {}
        return null;
      }
      return JSON.parse(raw);
    } catch { return null; }
  }
}
