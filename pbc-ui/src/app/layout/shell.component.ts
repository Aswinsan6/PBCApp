import { Component, signal, HostListener, OnInit, OnDestroy } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { AuthService } from '../core/auth.service';

interface NavItem { label: string; icon: string; route: string; roles?: string[]; }

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule,
    MatIconModule, MatButtonModule, MatMenuModule],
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
        <img src="assets/images/Logopbc.jpeg" alt="PBC" style="width:42px;height:42px;flex-shrink:0;object-fit:contain;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.5))">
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
          <img src="assets/images/Logopbc.jpeg" alt="PBC" style="width:28px;height:28px;object-fit:contain">
          PBC Management System
        </span>
        <span class="topbar-name" style="font-size:13px;color:#6b7280">{{auth.user()?.fullName}}</span>
        <button mat-icon-button (click)="auth.logout()" title="Logout" aria-label="Logout" style="margin-left:4px">
          <mat-icon>logout</mat-icon>
        </button>
      </div>

      <!-- Page content -->
      <div class="page-content">
        <router-outlet />
      </div>
    </div>
  `
})
export class ShellComponent implements OnInit, OnDestroy {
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

  ngOnInit() { this.auth.startSessionWatch(); }
  ngOnDestroy() { this.auth.stopSessionWatch(); }

  @HostListener('window:resize')
  onResize() {
    const mobile = window.innerWidth < 768;
    this.isMobile.set(mobile);
    if (!mobile) this.sidebarOpen.set(true);
    else this.sidebarOpen.set(false);
  }
}
