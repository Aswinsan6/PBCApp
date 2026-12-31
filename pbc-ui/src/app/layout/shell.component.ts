import { Component, signal, HostListener, OnInit, OnDestroy, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationStart, NavigationEnd, NavigationCancel, NavigationError } from '@angular/router';
import { LoaderService } from '../core/loader.service';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { AuthService } from '../core/auth.service';

interface NavItem { label: string; icon: string; route: string; roles?: string[]; }

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule,
    MatIconModule, MatButtonModule, MatMenuModule, MatBadgeModule],
  styles: [`
    :host { display: flex; height: 100vh; height: 100dvh; overflow: hidden; }
    .sidebar {
      width: 240px; min-width: 240px; background: #111827;
      color: white; display: flex; flex-direction: column;
      overflow-y: auto; transition: transform 0.3s ease; z-index: 100;
    }
    .sidebar.hidden-mobile { transform: translateX(-100%); position: fixed; height: 100vh; }
    .main-wrap { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
    .topbar {
      background: white; border-bottom: 1px solid #e5e7eb;
      padding: 0 16px; height: 56px; display: flex; align-items: center;
      box-shadow: 0 1px 3px rgba(0,0,0,.1); flex-shrink: 0;
    }
    .page-content { flex: 1; overflow-y: auto; background: #f3f4f6; padding: 20px; }
    .notif { width: 340px; max-width: 86vw; max-height: 70vh; overflow-y: auto; }
    .notif-head { padding: 12px 16px; font-weight: 700; color: #1f2937; border-bottom: 1px solid #e5e7eb; }
    .notif-item { display: flex; gap: 12px; align-items: flex-start; padding: 12px 16px; text-decoration: none; color: #374151; font-size: 13px; border-bottom: 1px solid #f3f4f6; }
    .notif-item:hover { background: #fff7ed; } .notif-item small { display: block; color: #6b7280; font-size: 11px; margin-top: 2px; }
    .notif-item .dot { width: 8px; height: 8px; border-radius: 50%; background: #ea580c; margin: 6px 0 0 auto; flex: none; }
    .notif-empty { padding: 24px 16px; text-align: center; color: #9ca3af; font-size: 13px; }
    .notif-foot { display: block; text-align: center; padding: 10px; font-size: 13px; font-weight: 600; color: #ea580c; text-decoration: none; }
    .content-wrap { position: relative; flex: 1; display: flex; flex-direction: column; min-height: 0; }
    .ball-overlay { position: absolute; inset: 0; z-index: 50; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px;
      background: rgba(243,244,246,.82); backdrop-filter: blur(2px); animation: fadein .15s ease; }
    .ball-overlay span { font-size: 13px; font-weight: 600; letter-spacing: .15em; color: #c2410c; text-transform: uppercase; }
    .ball-wrap { position: relative; width: 64px; height: 92px; }
    .ball { position: absolute; left: 8px; bottom: 0; width: 48px; height: 48px; border-radius: 50%; animation: bounce .62s cubic-bezier(.3,0,.5,1) infinite alternate;
      background: radial-gradient(circle at 32% 28%, #fb923c, #ea580c 60%, #9a3412); box-shadow: inset -4px -5px 8px rgba(0,0,0,.25); }
    .ball::before, .ball::after { content: ''; position: absolute; background: #3b1d0a; opacity: .75; }
    .ball::before { left: 50%; top: 0; bottom: 0; width: 2px; transform: translateX(-50%); }
    .ball::after { top: 50%; left: 0; right: 0; height: 2px; transform: translateY(-50%); }
    .ball i { position: absolute; inset: 0; border-radius: 50%; border: 2px solid rgba(59,29,10,.7); clip-path: inset(0 0 0 0); }
    .ball i::before, .ball i::after { content: ''; position: absolute; top: -2px; bottom: -2px; width: 60%; border: 2px solid rgba(59,29,10,.7); border-radius: 50%; }
    .ball i::before { left: -42%; } .ball i::after { right: -42%; }
    .shadow { position: absolute; left: 10px; bottom: -6px; width: 44px; height: 8px; border-radius: 50%; background: rgba(0,0,0,.28); animation: shadow .62s cubic-bezier(.3,0,.5,1) infinite alternate; }
    @keyframes bounce { from { transform: translateY(-44px) rotate(0); } to { transform: translateY(0) rotate(200deg); } }
    @keyframes shadow { from { transform: scale(.55); opacity: .3; } to { transform: scale(1); opacity: .9; } }
    @keyframes fadein { from { opacity: 0; } to { opacity: 1; } }
    .nav-item {
      display: flex; align-items: center; gap: 12px;
      padding: 10px 16px; margin: 2px 8px; border-radius: 8px;
      color: #d1d5db; text-decoration: none; font-size: 14px;
      cursor: pointer; transition: background 0.2s;
    }
    .nav-item:hover { background: #374151; color: white; }
    .nav-item.active { background: #f97316; color: white; }
    .nav-item mat-icon { font-size: 20px; width: 20px; height: 20px; }
    .overlay { position: fixed; inset: 0; background: rgba(0,0,0,.5); z-index: 99; }
    @media (max-width: 767px) {
      .sidebar { position: fixed; height: 100vh; height: 100dvh; }
      .sidebar.hidden-mobile { height: 100dvh; }
      .topbar-name { display: none; }
    }
  `],
  template: `
    <!-- Session timeout warning -->
    @if (auth.sessionWarning() !== null) {
      <div style="position:fixed;inset:0;z-index:300;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px">
        <div style="background:#fff;border-radius:16px;padding:26px 24px;max-width:380px;width:100%;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.4)">
          <mat-icon style="font-size:44px;width:44px;height:44px;color:#f97316">timer</mat-icon>
          <h2 style="margin:8px 0 6px;font-size:20px;font-weight:700;color:#111827">Still there?</h2>
          <p style="margin:0 0 18px;color:#6b7280;font-size:14px">For your security you'll be signed out in
            <b style="color:#dc2626">{{auth.sessionWarning()}}s</b> because of inactivity.</p>
          <div style="display:flex;gap:10px;justify-content:center">
            <button mat-flat-button color="primary" (click)="auth.extendSession()">Stay signed in</button>
            <button mat-stroked-button (click)="auth.logout()">Sign out</button>
          </div>
        </div>
      </div>
    }

    <!-- Mobile overlay -->
    @if (isMobile() && sidebarOpen()) {
      <div class="overlay" (click)="sidebarOpen.set(false)"></div>
    }

    <!-- Sidebar -->
    <nav class="sidebar" [class.hidden-mobile]="isMobile() && !sidebarOpen()">
      <!-- Logo -->
      <div style="display:flex;align-items:center;gap:12px;padding:14px 16px;border-bottom:1px solid #374151;flex-shrink:0">
        <img src="assets/images/Logopbc-sm.jpg" alt="PBC" style="width:42px;height:42px;flex-shrink:0;object-fit:contain;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.5))">
        <div>
          <div style="font-weight:700;font-size:15px;color:white">PBC</div>
          <div style="color:#f5c842;font-size:10px;font-weight:600;letter-spacing:1px">PLAY · UNITE · RISE</div>
        </div>
      </div>

      <!-- User badge -->
      <div style="padding:12px 16px;border-bottom:1px solid #374151;flex-shrink:0">
        <div style="font-size:12px;color:#9ca3af">Logged in as</div>
        <div style="font-size:13px;font-weight:600;color:#f97316">{{auth.user()?.fullName}}</div>
        <div style="font-size:11px;color:#6b7280">{{auth.user()?.role}}</div>
      </div>

      <!-- Nav items -->
      <div style="padding:8px 0;flex:1">
        @for (item of navItems; track item.route) {
          <a class="nav-item" [routerLink]="item.route" routerLinkActive="active"
             (click)="isMobile() && sidebarOpen.set(false)">
            <mat-icon style="flex-shrink:0">{{item.icon}}</mat-icon>
            <span>{{item.label}}</span>
          </a>
        }
      </div>

      <!-- Logout -->
      <div style="padding:8px;border-top:1px solid #374151;flex-shrink:0">
        <a class="nav-item" (click)="goToWebsite()" style="cursor:pointer">
          <mat-icon style="flex-shrink:0">language</mat-icon>
          <span>Go to Website</span>
        </a>
        <a class="nav-item" (click)="auth.logout()" style="cursor:pointer">
          <mat-icon style="flex-shrink:0">logout</mat-icon>
          <span>Logout</span>
        </a>
      </div>
    </nav>

    <!-- Main area -->
    <div class="main-wrap">
      <!-- Top bar -->
      <div class="topbar">
        <button mat-icon-button (click)="sidebarOpen.set(!sidebarOpen())" style="margin-right:8px">
          <mat-icon>menu</mat-icon>
        </button>
        <span style="font-weight:600;color:#374151;flex:1;font-size:15px;display:flex;align-items:center;gap:8px">
          <img src="assets/images/Logopbc-sm.jpg" alt="PBC" style="width:28px;height:28px;object-fit:contain">
          PBC Management System
        </span>
        @if (auth.isAdmin()) {
          <button mat-icon-button [matMenuTriggerFor]="bell" (menuOpened)="markSeen()" aria-label="Notifications" style="margin-right:2px">
            <mat-icon [matBadge]="unread()" [matBadgeHidden]="unread() === 0" matBadgeColor="warn" matBadgeSize="small">notifications</mat-icon>
          </button>
          <mat-menu #bell="matMenu" xPosition="before">
            <div class="notif" (click)="$event.stopPropagation()">
              <div class="notif-head">Notifications</div>
              @for (n of notifs(); track n.id) {
                <a class="notif-item" routerLink="/users">
                  <mat-icon [style.color]="n.isNew ? '#ea580c' : '#9ca3af'">person_add</mat-icon>
                  <div><b>{{n.fullName}}</b> joined as {{n.role}}<small>{{n.email}} &middot; {{n.createdAt | date:'dd MMM, h:mm a'}}</small></div>
                  @if (n.isNew) { <span class="dot"></span> }
                </a>
              } @empty { <div class="notif-empty">No new users in the last 30 days</div> }
              <a class="notif-foot" routerLink="/users">Manage users</a>
            </div>
          </mat-menu>
        }
        <span class="topbar-name" style="font-size:13px;color:#6b7280">{{auth.user()?.fullName}}</span>
        <button mat-icon-button (click)="goToWebsite()" title="Go to website" aria-label="Go to website" style="margin-left:4px">
          <mat-icon>language</mat-icon>
        </button>
        <button mat-icon-button (click)="auth.logout()" title="Logout" aria-label="Logout" style="margin-left:4px">
          <mat-icon>logout</mat-icon>
        </button>
      </div>

      <!-- Page content -->
      <div class="content-wrap">
        <div class="page-content">
          <router-outlet />
        </div>
        @if (loader.visible()) {
          <div class="ball-overlay" role="status" aria-label="Loading">
            <div class="ball-wrap"><div class="shadow"></div><div class="ball"><i></i></div></div>
            <span>Loading…</span>
          </div>
        }
      </div>
    </div>
  `
})
export class ShellComponent implements OnInit, OnDestroy {
  loader = inject(LoaderService);
  private http = inject(HttpClient);
  notifs = signal<any[]>([]);
  unread = signal(0);
  private notifTimer: any;
  private seenKey = 'pbc_notif_seen';
  private lastSeen() { try { return Number(localStorage.getItem(this.seenKey)) || 0; } catch { return 0; } }
  markSeen() {
    try { localStorage.setItem(this.seenKey, String(Date.now())); } catch {}
    this.unread.set(0);
  }
  private pollNotifs() {
    if (!this.auth.isAdmin()) return;
    const params = new HttpParams().set('_silent', '1');
    this.http.get<any>(`${environment.apiUrl}/users`, { params }).subscribe({
      next: res => {
        const list: any[] = res?.data ?? res?.Data ?? [];
        const me = this.auth.user()?.email?.toLowerCase();
        const since = Date.now() - 30 * 86_400_000, seen = this.lastSeen();
        const items = list.filter(u => (u.email ?? '').toLowerCase() !== me && new Date(u.createdAt + (String(u.createdAt).endsWith('Z') ? '' : 'Z')).getTime() > since)
          .map(u => { const t = new Date(u.createdAt + (String(u.createdAt).endsWith('Z') ? '' : 'Z')).getTime(); return { ...u, t, isNew: t > seen }; })
          .sort((a, b) => b.t - a.t).slice(0, 15);
        if (!seen) { try { localStorage.setItem(this.seenKey, String(Date.now() - 1)); } catch {} items.forEach(i => i.isNew = false); }
        this.notifs.set(items);
        this.unread.set(items.filter(i => i.isNew).length);
      },
      error: () => {}
    });
  }
  goToWebsite() {
    if (confirm('Are you sure you want to log out and go to the website?')) this.auth.logout('/');
  }
  private router = inject(Router);
  private navSub = this.router.events.subscribe(e => {
    if (e instanceof NavigationStart) this.loader.navStart();
    else if (e instanceof NavigationEnd || e instanceof NavigationCancel || e instanceof NavigationError) this.loader.navEnd();
  });
  isMobile = signal(window.innerWidth < 768);
  sidebarOpen = signal(window.innerWidth >= 768);

  private allNavItems: NavItem[] = [
    { label: 'Dashboard',   icon: 'dashboard',        route: '/dashboard' },
    { label: 'Players',     icon: 'people',            route: '/players' },
    { label: 'Attendance',  icon: 'check_circle',      route: '/attendance',  roles: ['Admin','Coach','Manager'] },
    { label: 'Fees',        icon: 'payments',          route: '/fees',        roles: ['Admin','Coach','Manager'] },
    { label: 'Expenses',    icon: 'receipt_long',      route: '/expenses',    roles: ['Admin','Coach','Manager','Player'] },
    { label: 'Tournaments', icon: 'emoji_events',      route: '/tournaments' },
    { label: 'Matches',     icon: 'sports_basketball', route: '/matches' },
    { label: 'Jerseys',     icon: 'checkroom',         route: '/jerseys' },
    { label: 'Equipment',   icon: 'sports',            route: '/equipment',   roles: ['Admin','Coach','Manager'] },
    { label: 'Sponsors',    icon: 'handshake',         route: '/sponsors',    roles: ['Admin','Coach','Manager'] },
    { label: 'Gallery',     icon: 'photo_library',     route: '/gallery' },
    { label: 'Users',       icon: 'manage_accounts',   route: '/users',       roles: ['Admin'] },
    { label: 'Documents',   icon: 'folder_open',       route: '/documents' },
    { label: 'Reports',     icon: 'assessment',        route: '/reports',     roles: ['Admin','Coach','Manager'] },
  ];

  get navItems(): NavItem[] {
    const role = this.auth.role();
    return this.allNavItems.filter(item => !item.roles || item.roles.includes(role));
  }

  constructor(public auth: AuthService) {}

  ngOnInit() {
    this.auth.startSessionWatch();
    this.pollNotifs();
    this.notifTimer = setInterval(() => this.pollNotifs(), 60_000);
  }
  ngOnDestroy() { this.auth.stopSessionWatch(); clearInterval(this.notifTimer); this.navSub.unsubscribe(); }

  @HostListener('window:resize')
  onResize() {
    const mobile = window.innerWidth < 768;
    this.isMobile.set(mobile);
    if (!mobile) this.sidebarOpen.set(true);
    else this.sidebarOpen.set(false);
  }
}
