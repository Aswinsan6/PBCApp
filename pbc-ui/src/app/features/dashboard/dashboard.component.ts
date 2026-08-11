import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Dashboard } from '../../models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatIconModule,
    MatProgressSpinnerModule, MatChipsModule, MatButtonModule],
  template: `
    <div style="padding:4px">
      <h1 style="font-size:22px;font-weight:700;color:#1f2937;margin-bottom:16px">&#127936; PBC Dashboard</h1>

      <!-- Loading -->
      @if (loading) {
        <div style="display:flex;justify-content:center;padding:60px 0">
          <mat-spinner diameter="48"></mat-spinner>
        </div>
      }

      <!-- Error -->
      @if (error && !loading) {
        <div style="background:#fef2f2;border:1px solid #fca5a5;border-radius:8px;padding:16px;margin-bottom:16px;display:flex;align-items:center;gap:12px">
          <mat-icon style="color:#ef4444">error</mat-icon>
          <div>
            <div style="font-weight:600;color:#dc2626">Failed to load dashboard</div>
            <div style="font-size:13px;color:#6b7280">{{error}}</div>
          </div>
          <button mat-stroked-button color="warn" (click)="load()" style="margin-left:auto">Retry</button>
        </div>
      }

      <!-- Data -->
      @if (data && !loading) {

        <!-- Stat Cards -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:16px">
          <div style="background:linear-gradient(135deg,#3b82f6,#1d4ed8);border-radius:12px;padding:16px;color:white">
            <div style="font-size:11px;opacity:.8">Total Players</div>
            <div style="font-size:32px;font-weight:700">{{data.totalPlayers}}</div>
            <div style="font-size:11px;opacity:.7">{{data.activePlayers}} active</div>
          </div>
          @if (auth.isCoach()) {
          <div style="background:linear-gradient(135deg,#ef4444,#b91c1c);border-radius:12px;padding:16px;color:white">
            <div style="font-size:11px;opacity:.8">Pending Fees</div>
            <div style="font-size:32px;font-weight:700">&#8377;{{data.pendingFees | number:'1.0-0'}}</div>
            <div style="font-size:11px;opacity:.7">needs collection</div>
          </div>
          <div style="background:linear-gradient(135deg,#22c55e,#15803d);border-radius:12px;padding:16px;color:white">
            <div style="font-size:11px;opacity:.8">Balance</div>
            <div style="font-size:32px;font-weight:700">&#8377;{{data.currentBalance | number:'1.0-0'}}</div>
            <div style="font-size:11px;opacity:.7">income - expenses</div>
          </div>
          }
          <div style="background:linear-gradient(135deg,#f97316,#c2410c);border-radius:12px;padding:16px;color:white">
            <div style="font-size:11px;opacity:.8">Today's Attendance</div>
            <div style="font-size:32px;font-weight:700">{{data.todayAttendance?.present ?? 0}}/{{data.todayAttendance?.totalPlayers ?? 0}}</div>
            <div style="font-size:11px;opacity:.7">players present</div>
          </div>
        </div>

        <!-- Income/Expense summary (coaches/admin only) -->
        @if (auth.isCoach()) {
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:16px">
          <mat-card style="border-left:4px solid #22c55e">
            <mat-card-content style="padding:16px">
              <div style="font-size:12px;color:#6b7280">Total Income</div>
              <div style="font-size:24px;font-weight:700;color:#16a34a">&#8377;{{data.totalIncome | number:'1.0-0'}}</div>
              <div style="font-size:11px;color:#9ca3af">Recent: &#8377;{{data.recentIncome | number:'1.0-0'}}</div>
            </mat-card-content>
          </mat-card>
          <mat-card style="border-left:4px solid #ef4444">
            <mat-card-content style="padding:16px">
              <div style="font-size:12px;color:#6b7280">Total Expenses</div>
              <div style="font-size:24px;font-weight:700;color:#dc2626">&#8377;{{data.totalExpenses | number:'1.0-0'}}</div>
              <div style="font-size:11px;color:#9ca3af">Recent: &#8377;{{data.recentExpenses | number:'1.0-0'}}</div>
            </mat-card-content>
          </mat-card>

          @if (data.upcomingTournament) {
          <mat-card style="border-left:4px solid #f97316">
            <mat-card-content style="padding:16px">
              <div style="font-size:12px;color:#6b7280">Upcoming Tournament</div>
              <div style="font-size:16px;font-weight:700;color:#1f2937">{{data.upcomingTournament.name}}</div>
              <div style="font-size:12px;color:#6b7280">{{data.upcomingTournament.startDate | date:'dd MMM yyyy'}}</div>
              <div style="font-size:11px;color:#f97316;font-weight:600">{{data.upcomingTournament.daysRemaining}} days to go</div>
            </mat-card-content>
          </mat-card>
          }
        </div>
        } @else {
          <!-- Player view: show upcoming tournament only -->
          @if (data.upcomingTournament) {
          <div style="margin-bottom:16px">
          <mat-card style="border-left:4px solid #f97316">
            <mat-card-content style="padding:16px">
              <div style="font-size:12px;color:#6b7280">&#127942; Upcoming Tournament</div>
              <div style="font-size:16px;font-weight:700;color:#1f2937">{{data.upcomingTournament.name}}</div>
              <div style="font-size:12px;color:#6b7280">{{data.upcomingTournament.startDate | date:'dd MMM yyyy'}}</div>
              <div style="font-size:11px;color:#f97316;font-weight:600">{{data.upcomingTournament.daysRemaining}} days to go</div>
            </mat-card-content>
          </mat-card>
          </div>
          }
        }

        <!-- Attendance breakdown -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;margin-bottom:16px">
          <mat-card>
            <mat-card-content style="padding:16px">
              <div style="font-weight:600;margin-bottom:12px;color:#374151">&#128100; Today's Attendance</div>
              <div style="display:flex;gap:16px;flex-wrap:wrap">
                <div style="text-align:center"><div style="font-size:28px;font-weight:700;color:#16a34a">{{data.todayAttendance?.present ?? 0}}</div><div style="font-size:11px;color:#6b7280">Present</div></div>
                <div style="text-align:center"><div style="font-size:28px;font-weight:700;color:#dc2626">{{data.todayAttendance?.absent ?? 0}}</div><div style="font-size:11px;color:#6b7280">Absent</div></div>
                <div style="text-align:center"><div style="font-size:28px;font-weight:700;color:#d97706">{{data.todayAttendance?.late ?? 0}}</div><div style="font-size:11px;color:#6b7280">Late</div></div>
                <div style="text-align:center"><div style="font-size:28px;font-weight:700;color:#2563eb">{{data.todayAttendance?.excused ?? 0}}</div><div style="font-size:11px;color:#6b7280">Excused</div></div>
              </div>
            </mat-card-content>
          </mat-card>

          <!-- Monthly Finance table (coaches/admin only) -->
          @if (auth.isCoach()) {
          <mat-card>
            <mat-card-content style="padding:16px">
              <div style="font-weight:600;margin-bottom:12px;color:#374151">&#128184; Monthly Finance</div>
              @if (data.monthlyFinance?.length) {
                <table style="width:100%;font-size:13px;border-collapse:collapse">
                  <thead><tr style="color:#6b7280;border-bottom:1px solid #e5e7eb">
                    <th style="text-align:left;padding:4px 0">Month</th>
                    <th style="text-align:right;padding:4px 0">Income</th>
                    <th style="text-align:right;padding:4px 0">Expense</th>
                  </tr></thead>
                  <tbody>
                    @for (m of data.monthlyFinance.slice(-6); track m.month) {
                      <tr style="border-bottom:1px solid #f3f4f6">
                        <td style="padding:4px 0;font-weight:500">{{m.monthName}}</td>
                        <td style="padding:4px 0;text-align:right;color:#16a34a">&#8377;{{m.income | number:'1.0-0'}}</td>
                        <td style="padding:4px 0;text-align:right;color:#dc2626">&#8377;{{m.expenses | number:'1.0-0'}}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              } @else {
                <div style="color:#9ca3af;font-size:13px">No financial data yet</div>
              }
            </mat-card-content>
          </mat-card>
          }
        </div>

        <!-- Top Scorers -->
        @if (data.topScorers?.length) {
          <mat-card style="margin-bottom:16px">
            <mat-card-content style="padding:16px">
              <div style="font-weight:600;margin-bottom:12px;color:#374151">&#127951; Top Scorers</div>
              @for (p of data.topScorers; track p.playerId; let i = $index) {
                <div style="display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid #f3f4f6">
                  <div style="width:28px;height:28px;border-radius:50%;background:#f97316;color:white;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex-shrink:0">#{{i+1}}</div>
                  <div style="flex:1"><div style="font-weight:500;font-size:14px">{{p.playerName}}</div><div style="font-size:11px;color:#6b7280">Jersey #{{p.jerseyNumber}}</div></div>
                  <div style="font-weight:700;color:#f97316">{{p.value}} pts</div>
                </div>
              }
            </mat-card-content>
          </mat-card>
        }

        <!-- Quick Links (role-filtered) -->
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px">
          @for (link of quickLinks; track link.route) {
            <a [routerLink]="link.route"
              style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px 8px;background:white;border-radius:12px;box-shadow:0 1px 3px rgba(0,0,0,.1);text-decoration:none;border:1px solid #f3f4f6;cursor:pointer;transition:box-shadow .2s"
              onmouseover="this.style.boxShadow='0 4px 12px rgba(0,0,0,.15)'"
              onmouseout="this.style.boxShadow='0 1px 3px rgba(0,0,0,.1)'">
              <mat-icon style="color:#f97316;font-size:28px;width:28px;height:28px">{{link.icon}}</mat-icon>
              <span style="font-size:11px;font-weight:600;color:#374151;text-align:center">{{link.label}}</span>
            </a>
          }
        </div>

      } <!-- end if data -->
    </div>
  `
})
export class DashboardComponent implements OnInit {
  data: Dashboard | null = null;
  loading = true;
  error: string | null = null;

  private allQuickLinks = [
    { label: 'Add Player',   icon: 'person_add',       route: '/players/new',   roles: ['Admin','Coach','Manager'] },
    { label: 'Attendance',   icon: 'check_circle',     route: '/attendance',    roles: ['Admin','Coach','Manager'] },
    { label: 'Record Fee',   icon: 'payments',         route: '/fees',          roles: ['Admin','Coach','Manager'] },
    { label: 'Add Expense',  icon: 'receipt_long',     route: '/expenses',      roles: ['Admin','Coach','Manager'] },
    { label: 'Tournaments',  icon: 'emoji_events',     route: '/tournaments',   roles: [] },
    { label: 'Matches',      icon: 'sports_basketball',route: '/matches',       roles: [] },
    { label: 'Reports',      icon: 'assessment',       route: '/reports',       roles: ['Admin','Coach','Manager'] },
    { label: 'Jerseys',      icon: 'checkroom',        route: '/jerseys',       roles: [] },
  ];

  get quickLinks() {
    const role = this.auth.role();
    return this.allQuickLinks.filter(l => l.roles.length === 0 || l.roles.includes(role));
  }

  constructor(
    private api: ApiService,
    public auth: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() { this.load(); }

  load() {
    this.loading = true;
    this.error = null;
    this.api.getDashboard().subscribe({
      next: d => {
        this.data = d;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: err => {
        this.error = err?.error?.message ?? err?.message ?? `Error ${err?.status}`;
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }
}
