import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Match } from '../../models/models';

@Component({
  selector: 'app-matches',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatTableModule, MatButtonModule,
    MatIconModule, MatSnackBarModule, MatProgressSpinnerModule, RouterLink],
  template: `
    <div class="space-y-4">
      <div class="flex justify-between items-center">
        <h1 class="text-2xl font-bold text-gray-800">Match Results</h1>
      </div>

      @if (loading) { <div class="flex justify-center py-10"><mat-spinner /></div> }
      @else {
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          @for (m of matches; track m.id) {
            <mat-card class="overflow-hidden hover:shadow-md transition-shadow">
              <div class="h-1.5" [class]="m.isWon ? 'bg-green-500' : 'bg-red-500'"></div>
              <mat-card-content class="p-4">
                <div class="flex justify-between items-center mb-2">
                  <span class="text-xs text-gray-400">{{m.matchDate | date:'EEE, dd MMM yyyy'}}</span>
                  <span class="text-xs font-bold px-2 py-0.5 rounded" [class]="m.isWon ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'">
                    {{m.isWon ? 'WIN' : 'LOSS'}}
                  </span>
                </div>
                <div class="flex justify-between items-center">
                  <div class="text-center">
                    <div class="text-sm font-medium text-gray-500">PBC</div>
                    <div class="text-4xl font-bold text-gray-800">{{m.finalScore}}</div>
                  </div>
                  <div class="text-gray-400 font-bold text-xl">VS</div>
                  <div class="text-center">
                    <div class="text-sm font-medium text-gray-500">{{m.opponent}}</div>
                    <div class="text-4xl font-bold text-gray-500">{{m.opponentFinalScore}}</div>
                  </div>
                </div>
                @if (m.mvpPlayerName) {
                  <div class="mt-2 text-xs text-center text-orange-600">🏆 MVP: {{m.mvpPlayerName}}</div>
                }
                @if (m.venue) {
                  <div class="mt-1 text-xs text-center text-gray-400">📍 {{m.venue}}</div>
                }
              </mat-card-content>
            </mat-card>
          }
        </div>
        @if (matches.length === 0) {
          <div class="text-center py-16 text-gray-400">
            <mat-icon class="text-6xl">sports_basketball</mat-icon>
            <p>No matches recorded yet</p>
          </div>
        }
      }
    </div>
  `
})
export class MatchesComponent implements OnInit {
  matches: Match[] = [];
  loading = true;

  constructor(private api: ApiService, public auth: AuthService, private snack: MatSnackBar, private cdr: ChangeDetectorRef) {}

  ngOnInit() { this.api.getMatches().subscribe({ next: m => { this.matches = m; this.loading = false; this.cdr.detectChanges(); }, error: () => { this.loading = false; this.cdr.detectChanges(); } }); }
}
