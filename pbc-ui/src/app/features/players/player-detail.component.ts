import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Player } from '../../models/models';

@Component({
  selector: 'app-player-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatIconModule,
    MatTabsModule, MatChipsModule, MatProgressSpinnerModule, MatProgressBarModule, MatSnackBarModule],
  template: `
    <div class="space-y-4">
      @if (loading) { <div class="flex justify-center py-20"><mat-spinner /></div> }
      @else if (player) {
        <!-- Profile Header -->
        <mat-card class="overflow-hidden">
          <div class="h-32 bg-gradient-to-r from-gray-800 to-orange-800"></div>
          <mat-card-content class="px-6 pb-6">
            <div class="flex flex-col sm:flex-row gap-4 -mt-12">
              <!-- Avatar -->
              <div class="relative">
                <div class="w-24 h-24 rounded-full border-4 border-white shadow-lg overflow-hidden bg-gray-200">
                  @if (player.photoUrl) { <img [src]="player.photoUrl" class="w-full h-full object-cover"> }
                  @else { <div class="w-full h-full flex items-center justify-center text-4xl">👤</div> }
                </div>
                @if (auth.isCoach()) {
                  <label class="absolute bottom-0 right-0 w-7 h-7 bg-orange-500 rounded-full flex items-center justify-center cursor-pointer shadow">
                    <mat-icon class="text-white text-sm">camera_alt</mat-icon>
                    <input type="file" class="hidden" accept="image/*" (change)="uploadPhoto($event)">
                  </label>
                }
              </div>
              <div class="flex-1 mt-14 sm:mt-4">
                <div class="flex flex-col sm:flex-row justify-between">
                  <div>
                    <h1 class="text-2xl font-bold text-gray-900">{{player.fullName}}</h1>
                    <p class="text-gray-500">{{player.position}} · Jersey #{{player.jerseyNumber}}</p>
                    <mat-chip class="mt-1" [ngClass]="statusClass(player.status)">{{player.status}}</mat-chip>
                  </div>
                  @if (auth.isCoach()) {
                    <a mat-stroked-button [routerLink]="['/players', player.id, 'edit']" class="mt-2 sm:mt-0">
                      <mat-icon>edit</mat-icon> Edit
                    </a>
                  }
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Tabs -->
        <mat-tab-group>
          <!-- Info Tab -->
          <mat-tab label="Profile">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <mat-card><mat-card-header><mat-card-title class="text-base">Personal Info</mat-card-title></mat-card-header>
                <mat-card-content class="px-4 pb-4 space-y-2 text-sm">
                  <div class="flex justify-between"><span class="text-gray-500">Age</span><span class="font-medium">{{player.age}}</span></div>
                  <div class="flex justify-between"><span class="text-gray-500">DOB</span><span class="font-medium">{{player.dateOfBirth | date}}</span></div>
                  <div class="flex justify-between"><span class="text-gray-500">Blood Group</span><span class="font-medium">{{player.bloodGroup}}</span></div>
                  <div class="flex justify-between"><span class="text-gray-500">Height</span><span class="font-medium">{{player.height || '—'}}</span></div>
                  <div class="flex justify-between"><span class="text-gray-500">Weight</span><span class="font-medium">{{player.weight || '—'}}</span></div>
                  <div class="flex justify-between"><span class="text-gray-500">Jersey Size</span><span class="font-medium">{{player.jerseySize || '—'}}</span></div>
                </mat-card-content>
              </mat-card>
              <mat-card><mat-card-header><mat-card-title class="text-base">Contact</mat-card-title></mat-card-header>
                <mat-card-content class="px-4 pb-4 space-y-2 text-sm">
                  <div class="flex justify-between"><span class="text-gray-500">Mobile</span><span class="font-medium">{{player.mobile}}</span></div>
                  <div class="flex justify-between"><span class="text-gray-500">Parent</span><span class="font-medium">{{player.parentContact || '—'}}</span></div>
                  <div class="flex justify-between"><span class="text-gray-500">Emergency</span><span class="font-medium">{{player.emergencyContact || '—'}}</span></div>
                  <div class="flex justify-between"><span class="text-gray-500">Joining</span><span class="font-medium">{{player.joiningDate | date}}</span></div>
                </mat-card-content>
              </mat-card>
            </div>
          </mat-tab>

          <!-- Stats Tab -->
          <mat-tab label="Statistics">
            @if (player.statistics) {
              <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
                @for (s of statCards(player.statistics); track s.label) {
                  <mat-card class="text-center p-3">
                    <div class="text-2xl font-bold text-orange-500">{{s.value}}</div>
                    <div class="text-xs text-gray-500 mt-1">{{s.label}}</div>
                  </mat-card>
                }
              </div>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
                <mat-card class="p-3">
                  <p class="text-xs text-gray-500 mb-1">Field Goal %</p>
                  <mat-progress-bar mode="determinate" [value]="player.statistics.fieldGoalPercentage" />
                  <p class="text-right text-sm font-bold mt-1">{{player.statistics.fieldGoalPercentage}}%</p>
                </mat-card>
                <mat-card class="p-3">
                  <p class="text-xs text-gray-500 mb-1">3-Point %</p>
                  <mat-progress-bar mode="determinate" [value]="player.statistics.threePointPercentage" />
                  <p class="text-right text-sm font-bold mt-1">{{player.statistics.threePointPercentage}}%</p>
                </mat-card>
                <mat-card class="p-3">
                  <p class="text-xs text-gray-500 mb-1">Free Throw %</p>
                  <mat-progress-bar mode="determinate" [value]="player.statistics.freeThrowPercentage" />
                  <p class="text-right text-sm font-bold mt-1">{{player.statistics.freeThrowPercentage}}%</p>
                </mat-card>
              </div>
            }
          </mat-tab>
        </mat-tab-group>
      }
    </div>
  `
})
export class PlayerDetailComponent implements OnInit {
  player: Player | null = null;
  loading = true;

  constructor(private api: ApiService, public auth: AuthService,
    private route: ActivatedRoute, private snack: MatSnackBar, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.api.getPlayer(id).subscribe({ next: p => { this.player = p; this.loading = false; this.cdr.detectChanges(); }, error: () => { this.loading = false; this.cdr.detectChanges(); } });
  }

  uploadPhoto(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file || !this.player) return;
    this.api.uploadPhoto(this.player.id, file).subscribe({ next: () => { this.snack.open('Photo uploaded!', '', { duration: 2000 }); window.location.reload(); }, error: () => this.snack.open('Upload failed', 'Close', { duration: 3000 }) });
  }

  statCards(s: any) {
    return [
      { label: 'Matches', value: s.totalMatches }, { label: 'Points', value: s.totalPoints },
      { label: 'Rebounds', value: s.totalRebounds }, { label: 'Assists', value: s.totalAssists },
      { label: 'Steals', value: s.totalSteals }, { label: 'Blocks', value: s.totalBlocks },
      { label: 'MVP Awards', value: s.mvpAwards }, { label: 'Minutes', value: s.totalMinutes }
    ];
  }

  statusClass(s: string) { return { 'bg-green-100 text-green-800': s==='Active', 'bg-red-100 text-red-800': s==='Injured' }; }
}
