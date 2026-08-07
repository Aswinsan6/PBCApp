import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { PlayerList } from '../../models/models';

@Component({
  selector: 'app-player-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, MatCardModule, MatTableModule,
    MatButtonModule, MatIconModule, MatInputModule, MatFormFieldModule,
    MatChipsModule, MatProgressSpinnerModule, MatTooltipModule],
  template: `
    <div class="space-y-4">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 class="text-2xl font-bold text-gray-800">Players</h1>
          <p class="text-gray-500 text-sm">{{filtered.length}} of {{players.length}} players</p>
        </div>
        @if (auth.isCoach()) {
          <a mat-flat-button color="primary" routerLink="/players/new">
            <mat-icon>person_add</mat-icon> Add Player
          </a>
        }
      </div>

      <!-- Search & Filter -->
      <mat-card class="p-3">
        <div class="flex flex-col sm:flex-row gap-3">
          <mat-form-field appearance="outline" class="flex-1">
            <mat-label>Search players</mat-label>
            <input matInput [(ngModel)]="searchText" (ngModelChange)="filter()" placeholder="Name, jersey #, position…">
            <mat-icon matSuffix>search</mat-icon>
          </mat-form-field>
          <div class="flex gap-2 flex-wrap">
            @for (s of statusFilters; track s) {
              <mat-chip-option [selected]="activeStatus===s" (click)="setStatus(s)"
                class="cursor-pointer">{{s}}</mat-chip-option>
            }
          </div>
        </div>
      </mat-card>

      <!-- Grid -->
      @if (loading) {
        <div class="flex justify-center py-20"><mat-spinner /></div>
      } @else {
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          @for (p of filtered; track p.id) {
            <mat-card class="hover:shadow-lg transition-shadow cursor-pointer group">
              <a [routerLink]="['/players', p.id]" class="block">
                <!-- Photo -->
                <div class="h-32 bg-gradient-to-br from-gray-700 to-gray-900 relative overflow-hidden">
                  @if (p.photoUrl) {
                    <img [src]="apiBase + p.photoUrl" class="w-full h-full object-cover">
                  } @else {
                    <div class="w-full h-full flex items-center justify-center text-5xl text-gray-600">👤</div>
                  }
                  <div class="absolute top-2 right-2 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full">#{{p.jerseyNumber}}</div>
                  <div class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                    <mat-chip class="text-xs" [ngClass]="statusClass(p.status)">{{p.status}}</mat-chip>
                  </div>
                </div>
                <mat-card-content class="p-3">
                  <p class="font-semibold text-gray-800 truncate">{{p.fullName}}</p>
                  <p class="text-gray-500 text-xs">{{p.position}} · Age {{p.age}}</p>
                </mat-card-content>
              </a>
            </mat-card>
          }
          @if (filtered.length === 0) {
            <div class="col-span-full text-center py-16 text-gray-400">
              <mat-icon class="text-6xl">people_outline</mat-icon>
              <p class="mt-2">No players found</p>
            </div>
          }
        </div>
      }
    </div>
  `
})
export class PlayerListComponent implements OnInit {
  players: PlayerList[] = [];
  filtered: PlayerList[] = [];
  loading = true;
  searchText = '';
  activeStatus = 'All';
  statusFilters = ['All', 'Active', 'Inactive', 'Injured'];
  apiBase = '';

  constructor(private api: ApiService, public auth: AuthService, private cdr: ChangeDetectorRef) {}

  ngOnInit() { this.api.getPlayers().subscribe({ next: p => { this.players = p; this.filter(); this.loading = false; this.cdr.detectChanges(); }, error: () => { this.loading = false; this.cdr.detectChanges(); } }); }

  filter() {
    const q = this.searchText.toLowerCase();
    this.filtered = this.players.filter(p =>
      (this.activeStatus === 'All' || p.status === this.activeStatus) &&
      (!q || p.fullName.toLowerCase().includes(q) || String(p.jerseyNumber).includes(q) || p.position.toLowerCase().includes(q))
    );
  }

  setStatus(s: string) { this.activeStatus = s; this.filter(); }
  statusClass(s: string) { return { 'bg-green-100 text-green-800': s==='Active', 'bg-red-100 text-red-800': s==='Injured', 'bg-gray-100 text-gray-700': s==='Inactive' }; }
}
