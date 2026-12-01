import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatDialogModule } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Tournament, Fixture, PlayerList } from '../../models/models';

@Component({
  selector: 'app-tournaments',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule,
    MatCardModule, MatButtonModule, MatIconModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatSnackBarModule, MatProgressSpinnerModule,
    MatChipsModule, MatExpansionModule, MatDialogModule, MatDividerModule, MatTooltipModule
  ],
  template: `
    <div class="space-y-4">
      <!-- Header -->
      <div class="flex justify-between items-center flex-wrap gap-3">
        <h1 class="text-2xl font-bold text-gray-800">Tournaments</h1>
        @if (auth.isCoach()) {
          <button mat-flat-button color="primary" (click)="showTournamentForm=!showTournamentForm">
            <mat-icon>add</mat-icon> Add Tournament
          </button>
        }
      </div>

      <!-- Add Tournament Form -->
      @if (showTournamentForm && auth.isCoach()) {
        <mat-card class="p-4">
          <h3 class="font-semibold text-gray-700 mb-3">New Tournament</h3>
          <form [formGroup]="tournamentForm" (ngSubmit)="submitTournament()" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <mat-form-field appearance="outline" class="col-span-full">
              <mat-label>Tournament Name *</mat-label>
              <input matInput formControlName="name">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Venue</mat-label>
              <input matInput formControlName="venue">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Start Date *</mat-label>
              <input matInput type="date" formControlName="startDate">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>End Date *</mat-label>
              <input matInput type="date" formControlName="endDate">
            </mat-form-field>
            <mat-form-field appearance="outline" class="col-span-full">
              <mat-label>Description</mat-label>
              <textarea matInput formControlName="description" rows="2"></textarea>
            </mat-form-field>
            <div class="flex gap-2 col-span-full">
              <button mat-flat-button color="primary" type="submit" [disabled]="tournamentForm.invalid">Save</button>
              <button mat-stroked-button type="button" (click)="showTournamentForm=false">Cancel</button>
            </div>
          </form>
        </mat-card>
      }

      @if (loading) {
        <div class="flex justify-center py-10"><mat-spinner /></div>
      } @else {
        @for (t of tournaments; track t.id) {
          <mat-card class="overflow-hidden">
            <div class="h-1.5" [ngClass]="statusColor(t.status)"></div>
            <mat-card-content class="p-0">
              <!-- Tournament header row -->
              <div class="flex justify-between items-start p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                   (click)="toggleTournament(t.id)">
                <div class="flex-1">
                  <div class="flex items-center gap-2 flex-wrap">
                    <h3 class="font-bold text-gray-800 text-lg">{{t.name}}</h3>
                    <span class="text-xs px-2 py-0.5 rounded-full font-medium" [ngClass]="statusBadge(t.status)">{{t.status}}</span>
                  </div>
                  <p class="text-gray-500 text-sm mt-0.5">
                    @if (t.venue) { <span>📍 {{t.venue}}&nbsp;</span> }
                    📅 {{t.startDate | date:'dd MMM'}} – {{t.endDate | date:'dd MMM yyyy'}}
                  </p>
                  @if (t.description) {
                    <p class="text-gray-400 text-xs mt-1">{{t.description}}</p>
                  }
                </div>
                <div class="flex items-center gap-4">
                  <div class="flex gap-4 text-center">
                    <div><div class="text-xl font-bold text-green-600">{{t.wonCount}}</div><div class="text-xs text-gray-400">Won</div></div>
                    <div><div class="text-xl font-bold text-red-500">{{t.lostCount}}</div><div class="text-xs text-gray-400">Lost</div></div>
                    <div><div class="text-xl font-bold text-gray-500">{{t.fixturesCount}}</div><div class="text-xs text-gray-400">Games</div></div>
                  </div>
                  <mat-icon class="text-gray-400 transition-transform" [class.rotate-180]="expandedId===t.id">expand_more</mat-icon>
                </div>
              </div>

              <!-- Expanded fixtures panel -->
              @if (expandedId === t.id) {
                <div class="border-t border-gray-100 bg-gray-50 p-4 space-y-4">

                  @if (auth.isCoach()) {
                    <div class="flex justify-between items-center">
                      <h4 class="font-semibold text-gray-700 text-sm">Match Schedule</h4>
                      <button mat-stroked-button color="primary" (click)="openFixtureForm(t.id)" class="text-sm">
                        <mat-icon class="text-sm">add</mat-icon> Add Match
                      </button>
                    </div>
                  }

                  <!-- Add Fixture Form -->
                  @if (fixtureFormTournamentId === t.id) {
                    <mat-card class="p-3 bg-white">
                      <h4 class="font-medium text-gray-600 mb-2 text-sm">{{ editingFixtureId ? 'Edit Match' : 'New Match' }}</h4>
                      <form [formGroup]="fixtureForm" (ngSubmit)="submitFixture()" class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <mat-form-field appearance="outline" class="col-span-full">
                          <mat-label>Opponent Team *</mat-label>
                          <input matInput formControlName="opponent" placeholder="e.g. Chennai Tigers">
                        </mat-form-field>
                        <mat-form-field appearance="outline">
                          <mat-label>Match Date *</mat-label>
                          <input matInput type="date" formControlName="matchDate">
                        </mat-form-field>
                        <mat-form-field appearance="outline">
                          <mat-label>Match Time</mat-label>
                          <input matInput type="time" formControlName="matchTime">
                        </mat-form-field>
                        <mat-form-field appearance="outline" class="col-span-full">
                          <mat-label>Venue</mat-label>
                          <input matInput formControlName="venue">
                        </mat-form-field>
                        <div class="flex gap-2 col-span-full">
                          <button mat-flat-button color="primary" type="submit" [disabled]="fixtureForm.invalid || savingFixture">
                            {{ savingFixture ? 'Saving...' : (editingFixtureId ? 'Update Match' : 'Add Match') }}
                          </button>
                          <button mat-stroked-button type="button" (click)="cancelFixtureForm()">Cancel</button>
                        </div>
                      </form>
                    </mat-card>
                  }

                  <!-- Fixtures list -->
                  @if (fixturesLoading[t.id]) {
                    <div class="flex justify-center py-4"><mat-spinner diameter="32" /></div>
                  } @else if (fixtures[t.id]?.length) {
                    <div class="space-y-3">
                      @for (f of fixtures[t.id]; track f.id) {
                        <mat-card class="p-3 bg-white border-l-4"
                          [ngClass]="f.isWon === true ? 'border-green-500' : f.isWon === false ? 'border-red-400' : 'border-gray-300'">
                          <div class="flex flex-col sm:flex-row justify-between gap-2">
                            <div class="flex-1">
                              <div class="flex items-center gap-2 flex-wrap">
                                <span class="font-bold text-gray-800">vs {{f.opponent}}</span>
                                @if (f.isWon === true) {
                                  <span class="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">✓ WON</span>
                                } @else if (f.isWon === false) {
                                  <span class="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">✗ LOST</span>
                                } @else {
                                  <span class="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Scheduled</span>
                                }
                              </div>
                              <p class="text-gray-500 text-xs mt-0.5">
                                📅 {{f.matchDate | date:'EEE, dd MMM yyyy'}}
                                @if (f.matchTime) { · 🕐 {{f.matchTime}} }
                                @if (f.venue) { · 📍 {{f.venue}} }
                              </p>
                              @if (f.ourScore !== null && f.ourScore !== undefined) {
                                <div class="flex items-center gap-3 mt-1">
                                  <span class="text-2xl font-extrabold text-gray-800">{{f.ourScore}}</span>
                                  <span class="text-gray-400 font-bold">–</span>
                                  <span class="text-2xl font-extrabold text-gray-800">{{f.opponentScore}}</span>
                                  <span class="text-xs text-gray-400">(PBC vs {{f.opponent}})</span>
                                </div>
                              }
                              @if (f.bestPlayerName) {
                                <p class="text-xs text-yellow-600 mt-1">⭐ MVP: <strong>{{f.bestPlayerName}}</strong></p>
                              }
                              @if (f.notes) {
                                <p class="text-xs text-gray-400 mt-1 italic">{{f.notes}}</p>
                              }
                              @if (f.youTubeUrl) {
                                <div class="mt-2">
                                  <a [href]="f.youTubeUrl" target="_blank"
                                     class="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-700 font-medium">
                                    <mat-icon style="font-size:16px;height:16px;width:16px;">play_circle</mat-icon>
                                    Watch Match Video
                                  </a>
                                </div>
                              }
                            </div>
                            @if (auth.isCoach()) {
                              <div class="flex flex-col gap-1 sm:items-end">
                                <button mat-stroked-button color="accent" (click)="openScoreForm(f)" class="text-xs whitespace-nowrap">
                                  <mat-icon class="text-sm">edit</mat-icon>
                                  {{f.ourScore !== undefined && f.ourScore !== null ? 'Edit Score' : 'Enter Score'}}
                                </button>
                                <div class="flex gap-1">
                                  <button mat-stroked-button (click)="editFixture(f)" class="text-xs whitespace-nowrap">
                                    <mat-icon class="text-sm">edit_calendar</mat-icon> Edit Match
                                  </button>
                                  <button mat-stroked-button color="warn" (click)="deleteFixture(f)" class="text-xs whitespace-nowrap">
                                    <mat-icon class="text-sm">delete</mat-icon> Delete
                                  </button>
                                </div>
                              </div>
                            }
                          </div>

                          <!-- Inline score form -->
                          @if (scoreFormFixtureId === f.id) {
                            <mat-divider class="my-3"></mat-divider>
                            <form [formGroup]="scoreForm" (ngSubmit)="submitScore(f.id)" class="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                              <div class="col-span-full grid grid-cols-2 gap-2">
                                <mat-form-field appearance="outline">
                                  <mat-label>PBC Score *</mat-label>
                                  <input matInput type="number" formControlName="ourScore" min="0">
                                </mat-form-field>
                                <mat-form-field appearance="outline">
                                  <mat-label>{{f.opponent}} Score *</mat-label>
                                  <input matInput type="number" formControlName="opponentScore" min="0">
                                </mat-form-field>
                              </div>
                              <mat-form-field appearance="outline">
                                <mat-label>Best Player (MVP)</mat-label>
                                <mat-select formControlName="bestPlayerId">
                                  <mat-option [value]="null">None</mat-option>
                                  @for (p of players; track p.id) {
                                    <mat-option [value]="p.id">#{{p.jerseyNumber}} {{p.fullName}}</mat-option>
                                  }
                                </mat-select>
                              </mat-form-field>
                              <mat-form-field appearance="outline">
                                <mat-label>YouTube Link</mat-label>
                                <input matInput formControlName="youTubeUrl" placeholder="https://youtube.com/...">
                                <mat-icon matSuffix>play_circle</mat-icon>
                              </mat-form-field>
                              <mat-form-field appearance="outline" class="col-span-full">
                                <mat-label>Notes</mat-label>
                                <textarea matInput formControlName="notes" rows="2"></textarea>
                              </mat-form-field>
                              <div class="flex gap-2 col-span-full">
                                <button mat-flat-button color="primary" type="submit" [disabled]="scoreForm.invalid">Save Result</button>
                                <button mat-stroked-button type="button" (click)="scoreFormFixtureId=null">Cancel</button>
                              </div>
                            </form>
                          }
                        </mat-card>
                      }
                    </div>
                  } @else {
                    <div class="text-center py-6 text-gray-400 text-sm">
                      <mat-icon class="text-3xl">sports_basketball</mat-icon>
                      <p>No matches scheduled yet</p>
                    </div>
                  }
                </div>
              }
            </mat-card-content>
          </mat-card>
        }

        @if (tournaments.length === 0) {
          <div class="text-center py-16 text-gray-400">
            <mat-icon class="text-6xl">emoji_events</mat-icon>
            <p>No tournaments yet</p>
          </div>
        }
      }
    </div>
  `
})
export class TournamentsComponent implements OnInit {
  tournaments: Tournament[] = [];
  players: PlayerList[] = [];
  fixtures: Record<number, Fixture[]> = {};
  fixturesLoading: Record<number, boolean> = {};
  loading = true;
  expandedId: number | null = null;
  showTournamentForm = false;
  fixtureFormTournamentId: number | null = null;
  scoreFormFixtureId: number | null = null;

  tournamentForm!: ReturnType<FormBuilder['group']>;
  fixtureForm!: ReturnType<FormBuilder['group']>;
  scoreForm!: ReturnType<FormBuilder['group']>;

  constructor(
    private api: ApiService,
    public auth: AuthService,
    private fb: FormBuilder,
    private snack: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {
    this.tournamentForm = this.fb.group({
      name: ['', Validators.required],
      venue: [''],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      description: [''],
      coachNotes: ['']
    });
    this.fixtureForm = this.fb.group({
      opponent: ['', Validators.required],
      matchDate: ['', Validators.required],
      matchTime: [''],
      venue: ['']
    });
    this.scoreForm = this.fb.group({
      ourScore: [null, [Validators.required, Validators.min(0)]],
      opponentScore: [null, [Validators.required, Validators.min(0)]],
      bestPlayerId: [null],
      youTubeUrl: [''],
      notes: ['']
    });
  }

  ngOnInit() {
    this.load();
    this.api.getPlayers().subscribe(p => { this.players = p; });
  }

  load() {
    this.loading = true;
    this.api.getTournaments().subscribe({
      next: t => { this.tournaments = t; this.loading = false; this.cdr.detectChanges(); },
      error: () => { this.loading = false; this.cdr.detectChanges(); }
    });
  }

  toggleTournament(id: number) {
    if (this.expandedId === id) { this.expandedId = null; return; }
    this.expandedId = id;
    this.loadFixtures(id);
  }

  loadFixtures(tournamentId: number) {
    this.fixturesLoading[tournamentId] = true;
    this.cdr.detectChanges();
    this.api.getFixtures(tournamentId).subscribe({
      next: f => { this.fixtures[tournamentId] = f; this.fixturesLoading[tournamentId] = false; this.cdr.detectChanges(); },
      error: () => { this.fixturesLoading[tournamentId] = false; this.cdr.detectChanges(); }
    });
  }

  submitTournament() {
    this.api.createTournament(this.tournamentForm.value).subscribe({
      next: () => { this.snack.open('Tournament created!', '', { duration: 2000 }); this.showTournamentForm = false; this.load(); },
      error: () => this.snack.open('Error creating tournament', 'Close', { duration: 3000 })
    });
  }

  editingFixtureId: number | null = null;
  savingFixture = false;

  openFixtureForm(tournamentId: number) {
    this.editingFixtureId = null;
    this.fixtureFormTournamentId = tournamentId;
    this.fixtureForm.reset();
  }

  editFixture(f: Fixture) {
    this.editingFixtureId = f.id;
    this.fixtureFormTournamentId = f.tournamentId;
    this.fixtureForm.reset({
      opponent: f.opponent,
      matchDate: f.matchDate.slice(0, 10),
      matchTime: f.matchTime ? f.matchTime.slice(0, 5) : '',
      venue: f.venue ?? ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelFixtureForm() {
    this.fixtureFormTournamentId = null;
    this.editingFixtureId = null;
  }

  submitFixture() {
    if (this.savingFixture) return; // ignore double clicks / double submits
    this.savingFixture = true;
    const body = { ...this.fixtureForm.value, matchTime: this.fixtureForm.value.matchTime || null, tournamentId: this.fixtureFormTournamentId };
    const call = this.editingFixtureId
      ? this.api.updateFixture(this.editingFixtureId, body)
      : this.api.addFixture(body);
    const editing = !!this.editingFixtureId;
    call.subscribe({
      next: () => {
        this.savingFixture = false;
        this.snack.open(editing ? 'Match updated!' : 'Match added!', '', { duration: 2000 });
        this.cancelFixtureForm();
        if (this.expandedId) this.loadFixtures(this.expandedId);
        this.load();
      },
      error: () => {
        this.savingFixture = false;
        this.cdr.detectChanges();
        this.snack.open(editing ? 'Error updating match' : 'Error adding match', 'Close', { duration: 3000 });
      }
    });
  }

  deleteFixture(f: Fixture) {
    if (!confirm(`Delete match vs ${f.opponent} on ${f.matchDate.slice(0, 10)}?`)) return;
    this.api.deleteFixture(f.id).subscribe({
      next: () => {
        this.snack.open('Match deleted', '', { duration: 2000 });
        if (this.expandedId) this.loadFixtures(this.expandedId);
        this.load();
      },
      error: () => this.snack.open('Error deleting match', 'Close', { duration: 3000 })
    });
  }

  openScoreForm(f: Fixture) {
    this.scoreFormFixtureId = f.id;
    this.scoreForm.patchValue({
      ourScore: f.ourScore ?? null,
      opponentScore: f.opponentScore ?? null,
      bestPlayerId: f.bestPlayerId ?? null,
      youTubeUrl: f.youTubeUrl ?? '',
      notes: f.notes ?? ''
    });
  }

  submitScore(fixtureId: number) {
    this.api.updateFixtureResult(fixtureId, this.scoreForm.value).subscribe({
      next: () => {
        this.snack.open('Result saved!', '', { duration: 2000 });
        this.scoreFormFixtureId = null;
        if (this.expandedId) this.loadFixtures(this.expandedId);
        this.load();
      },
      error: () => this.snack.open('Error saving result', 'Close', { duration: 3000 })
    });
  }

  statusColor(s: string) {
    return {
      'bg-blue-500': s === 'Upcoming',
      'bg-green-500': s === 'Ongoing',
      'bg-gray-400': s === 'Completed',
      'bg-red-500': s === 'Cancelled'
    };
  }

  statusBadge(s: string) {
    return {
      'bg-blue-100 text-blue-700': s === 'Upcoming',
      'bg-green-100 text-green-700': s === 'Ongoing',
      'bg-gray-100 text-gray-600': s === 'Completed',
      'bg-red-100 text-red-600': s === 'Cancelled'
    };
  }
}
