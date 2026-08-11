import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ApiResponse, AuthResponse, LoginRequest } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'pbc_token';
  private readonly USER_KEY = 'pbc_user';

  private _user = signal<AuthResponse | null>(this.loadUser());
  user = this._user.asReadonly();
  isLoggedIn = computed(() => !!this._user());
  role = computed(() => this._user()?.role ?? '');
  isAdmin = computed(() => this.role() === 'Admin');
  isCoach = computed(() => this.role() === 'Admin' || this.role() === 'Coach');
  isManager = computed(() => this.role() === 'Admin' || this.role() === 'Manager');
  isPlayer = computed(() => this.role() === 'Player');

  constructor(private http: HttpClient, private router: Router) {}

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
      }
    }));
  }

  setUser(data: AuthResponse) {
    localStorage.setItem(this.TOKEN_KEY, data.accessToken);
    localStorage.setItem(this.USER_KEY, JSON.stringify(data));
    this._user.set(data);
  }

  logout() {
    this.http.post(`${environment.apiUrl}/auth/logout`, {}).subscribe();
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this._user.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private loadUser(): AuthResponse | null {
    try {
      const raw = localStorage.getItem(this.USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }
}
