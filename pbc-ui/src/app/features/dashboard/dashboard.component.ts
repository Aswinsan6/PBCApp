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
    <div class="pbcdash">
      @if (error && !loading) {
        <div class="card" style="border-color:#fca5a5;background:#fef2f2;display:flex;align-items:center;gap:12px;margin-bottom:16px">
          <mat-icon style="color:#ef4444">error</mat-icon>
          <div><b style="color:#dc2626">Failed to load dashboard</b><div style="font-size:13px;color:#6b7280">{{error}}</div></div>
          <button mat-stroked-button color="warn" (click)="load()" style="margin-left:auto">Retry</button>
        </div>
      }

      @if (data) {
        <!-- Hero -->
        <div class="hero">
          <div style="position:relative;z-index:1">
            <h1>{{greeting}}, {{firstName}} &#127936;</h1>
            <p>{{today | date:'EEEE, dd MMMM yyyy'}} &middot; Pollachi Basketball Club</p>
            <span class="chip"><mat-icon style="font-size:16px;width:16px;height:16px">verified_user</mat-icon>{{auth.role()}}</span>
          </div>
          @if (data.upcomingTournament; as t) {
            <div class="count">
              <small>NEXT TOURNAMENT</small>
              <b>{{t.daysRemaining}}</b>
              <small>days to go</small>
              <em>{{t.name}}</em>
            </div>
          }
        </div>

        <!-- KPIs -->
        <div class="kpis">
          <div class="kpi"><div class="ico" style="background:linear-gradient(135deg,#3b82f6,#1d4ed8)"><mat-icon>groups</mat-icon></div>
            <div><small>Total Players</small><b>{{data.totalPlayers}}</b><i>{{data.activePlayers}} active</i></div></div>
          <div class="kpi"><div class="ico" style="background:linear-gradient(135deg,#f97316,#c2410c)"><mat-icon>how_to_reg</mat-icon></div>
            <div><small>Today's Attendance</small><b>{{att.present}}/{{att.totalPlayers}}</b><i>{{attPct}}% present</i></div></div>
          @if (auth.isCoach()) {
            <div class="kpi"><div class="ico" style="background:linear-gradient(135deg,#22c55e,#15803d)"><mat-icon>account_balance_wallet</mat-icon></div>
              <div><small>Balance</small><b>&#8377;{{data.currentBalance | number:'1.0-0'}}</b><i>income &minus; expenses</i></div></div>
            <div class="kpi"><div class="ico" style="background:linear-gradient(135deg,#ef4444,#b91c1c)"><mat-icon>pending_actions</mat-icon></div>
              <div><small>Pending Fees</small><b>&#8377;{{data.pendingFees | number:'1.0-0'}}</b><i>needs collection</i></div></div>
            <div class="kpi"><div class="ico" style="background:linear-gradient(135deg,#10b981,#047857)"><mat-icon>trending_up</mat-icon></div>
              <div><small>Total Income</small><b>&#8377;{{data.totalIncome | number:'1.0-0'}}</b><i>recent &#8377;{{data.recentIncome | number:'1.0-0'}}</i></div></div>
            <div class="kpi"><div class="ico" style="background:linear-gradient(135deg,#f43f5e,#be123c)"><mat-icon>trending_down</mat-icon></div>
              <div><small>Total Expenses</small><b>&#8377;{{data.totalExpenses | number:'1.0-0'}}</b><i>recent &#8377;{{data.recentExpenses | number:'1.0-0'}}</i></div></div>
          }
        </div>

        <!-- Finance + attendance -->
        <div class="grid g2">
          @if (auth.isCoach()) {
            <div class="card">
              <h3><mat-icon>bar_chart</mat-icon>Monthly Finance<span>last {{months.length}} months</span></h3>
              @if (months.length) {
                <div class="bars">
                  @for (m of months; track m.month) {
                    <div class="bcol"><div class="pair">
                      <div class="inc" [style.height.%]="pct(m.income, maxFin)" [title]="'Income ₹' + m.income"></div>
                      <div class="exp" [style.height.%]="pct(m.expenses, maxFin)" [title]="'Expense ₹' + m.expenses"></div>
                    </div></div>
                  }
                </div>
                <div class="labels">@for (m of months; track m.month) { <span>{{m.monthName.slice(0,3)}}</span> }</div>
                <div class="legend"><span><i style="background:#16a34a"></i>Income</span><span><i style="background:#dc2626"></i>Expenses</span></div>
              } @else { <div class="empty">No financial data yet</div> }
            </div>
          }

          <div class="card">
            <h3><mat-icon>fact_check</mat-icon>Today's Attendance<span>{{att.totalPlayers}} players</span></h3>
            <div class="donutrow">
              <div class="donut" [style.background]="donut"><div><span><b>{{attPct}}%</b><br><small>present</small></span></div></div>
              <div class="stats">
                <div><i style="background:#16a34a"></i>Present<b>{{att.present}}</b></div>
                <div><i style="background:#dc2626"></i>Absent<b>{{att.absent}}</b></div>
                <div><i style="background:#d97706"></i>Late<b>{{att.late}}</b></div>
                <div><i style="background:#2563eb"></i>Excused<b>{{att.excused}}</b></div>
              </div>
            </div>
          </div>

          <div class="card">
            <h3><mat-icon>show_chart</mat-icon>Attendance Trend<span>monthly %</span></h3>
            @if (trend.length) {
              <div class="trend">
                @for (m of trend; track m.month) {
                  <div class="tcol"><b>{{m.attendancePercentage | number:'1.0-0'}}%</b><div [style.height.%]="Math.max(4, +m.attendancePercentage)"></div>{{m.monthName.slice(0,3)}}</div>
                }
              </div>
            } @else { <div class="empty">No attendance history yet</div> }
          </div>

          @if (data.upcomingTournament; as t) {
            <div class="card tour">
              <h3><mat-icon>emoji_events</mat-icon>Upcoming Tournament</h3>
              <b>{{t.name}}</b>
              <p><mat-icon>event</mat-icon>{{t.startDate | date:'dd MMM yyyy'}}</p>
              @if (t.venue) { <p><mat-icon>place</mat-icon>{{t.venue}}</p> }
              <p><mat-icon>hourglass_top</mat-icon>{{t.daysRemaining}} days remaining</p>
              <a mat-stroked-button routerLink="/tournaments" style="margin-top:8px">View tournaments</a>
            </div>
          }
        </div>

        <!-- Leaderboards -->
        <div class="grid g2">
          <div class="card">
            <h3><mat-icon>sports_basketball</mat-icon>Top Scorers</h3>
            @for (p of data.topScorers; track p.playerId; let i = $index) {
              <div class="rank">
                <div class="pos" [class]="'pos p' + (i+1)">{{i+1}}</div>
                <div class="av">@if (p.photoUrl) { <img [src]="p.photoUrl" alt=""> } @else { {{initials(p.playerName)}} }</div>
                <div class="who"><b>{{p.playerName}}</b><small>Jersey #{{p.jerseyNumber}}</small></div>
                <div class="val">{{p.value}} pts</div>
              </div>
            } @empty { <div class="empty">No scoring stats yet</div> }
          </div>
          <div class="card">
            <h3><mat-icon>swap_vert</mat-icon>Top Rebounders</h3>
            @for (p of data.topRebounders; track p.playerId; let i = $index) {
              <div class="rank">
                <div class="pos" [class]="'pos p' + (i+1)">{{i+1}}</div>
                <div class="av">@if (p.photoUrl) { <img [src]="p.photoUrl" alt=""> } @else { {{initials(p.playerName)}} }</div>
                <div class="who"><b>{{p.playerName}}</b><small>Jersey #{{p.jerseyNumber}}</small></div>
                <div class="val">{{p.value}} reb</div>
              </div>
            } @empty { <div class="empty">No rebound stats yet</div> }
          </div>
        </div>

        @if (auth.isCoach() && (data.totalIncome + data.pendingFees) > 0) {
          <div class="card" style="margin-bottom:18px">
            <h3><mat-icon>savings</mat-icon>Fee Collection</h3>
            <div class="mrow"><span>Collected</span><b>&#8377;{{data.totalIncome | number:'1.0-0'}}</b></div>
            <div class="meter"><div [style.width.%]="collectedPct"></div></div>
            <div class="mrow"><span>Still pending</span><b style="color:#dc2626">&#8377;{{data.pendingFees | number:'1.0-0'}}</b></div>
          </div>
        }

        <div class="sec">Quick actions</div>
        <div class="actions">
          @for (link of quickLinks; track link.route) {
            <a [routerLink]="link.route"><mat-icon>{{link.icon}}</mat-icon>{{link.label}}</a>
          }
        </div>
      }
    </div>
  `
})
export class DashboardComponent implements OnInit {
  data: Dashboard | null = null;
  loading = true;
  error: string | null = null;

  Math = Math;
  today = new Date();

  get firstName() { return (this.auth.user()?.fullName ?? '').split(' ')[0] || 'there'; }
  get greeting() { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; }
  get att() { return this.data?.todayAttendance ?? { totalPlayers: 0, present: 0, absent: 0, late: 0, excused: 0 }; }
  get attPct() { return this.att.totalPlayers ? Math.round(this.att.present * 100 / this.att.totalPlayers) : 0; }
  get donut() {
    const a = this.att, t = a.totalPlayers || 1;
    const seg = [[a.present, '#16a34a'], [a.late, '#d97706'], [a.excused, '#2563eb'], [a.absent, '#dc2626']];
    let acc = 0; const parts = seg.map(([n, c]) => { const from = acc; acc += (+n) * 100 / t; return `${c} ${from}% ${acc}%`; });
    if (acc < 100) parts.push(`#e5e7eb ${acc}% 100%`);
    return `conic-gradient(${parts.join(',')})`;
  }
  get months() { return (this.data?.monthlyFinance ?? []).slice(-6); }
  get maxFin() { return Math.max(1, ...this.months.flatMap(m => [+m.income, +m.expenses])); }
  get trend() { return (this.data?.monthlyAttendance ?? []).slice(-6); }
  get collectedPct() { const d = this.data!; const t = +d.totalIncome + +d.pendingFees; return t ? Math.round(+d.totalIncome * 100 / t) : 0; }
  pct(v: number, max: number) { return Math.max(1, Math.round(+v * 100 / max)); }
  initials(n: string) { return n.split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase(); }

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
