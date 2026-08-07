import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatExpansionModule } from '@angular/material/expansion';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Tournament } from '../../models/models';

@Component({
  selector: 'app-tournaments',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatCardModule, MatTableModule,
    MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatSnackBarModule, MatProgressSpinnerModule, MatChipsModule, MatExpansionModule],
  template: `
    <div class="space-y-4">
      <div class="flex justify-between items-center flex-wrap gap-3">
        <h1 class="text-2xl font-bold text-gray-800">Tournaments</h1>
        @if (auth.isCoach()) {
          <button mat-flat-button color="primary" (click)="showForm=!showForm"><mat-icon>add</mat-icon> Add Tournament</button>
        }
      </div>

      @if (showForm && auth.isCoach()) {
        <mat-card class="p-4">
          <form [formGroup]="form" (ngSubmit)="submit()" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <mat-form-field appearance="outline" class="col-span-full"><mat-label>Tournament Name *</mat-label><input matInput formControlName="name"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Venue</mat-label><input matInput formControlName="venue"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Start Date *</mat-label><input matInput type="date" formControlName="startDate"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>End Date *</mat-label><input matInput type="date" formControlName="endDate"></mat-form-field>
            <mat-form-field appearance="outline" class="col-span-full"><mat-label>Description</mat-label><textarea matInput formControlName="description" rows="2"></textarea></mat-form-field>
            <div class="flex gap-2 col-span-full">
              <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Save</button>
              <button mat-stroked-button type="button" (click)="showForm=false">Cancel</button>
            </div>
          </form>
        </mat-card>
      }

      @if (loading) { <div class="flex justify-center py-10"><mat-spinner /></div> }
      @else {
        @for (t of tournaments; track t.id) {
          <mat-card class="overflow-hidden">
            <div class="h-2" [ngClass]="statusColor(t.status)"></div>
            <mat-card-content class="p-4">
              <div class="flex justify-between items-start">
                <div>
                  <h3 class="font-bold text-gray-800 text-lg">{{t.name}}</h3>
                  <p class="text-gray-500 text-sm">📍 {{t.venue}} &nbsp;|&nbsp; 📅 {{t.startDate | date:'dd MMM'}} – {{t.endDate | date:'dd MMM yyyy'}}</p>
                  <mat-chip class="mt-1 text-xs" [ngClass]="statusBadge(t.status)">{{t.status}}</mat-chip>
                </div>
                <div class="text-right">
                  <div class="flex gap-3">
                    <div class="text-center"><div class="text-xl font-bold text-green-600">{{t.wonCount}}</div><div class="text-xs text-gray-400">Won</div></div>
                    <div class="text-center"><div class="text-xl font-bold text-red-600">{{t.lostCount}}</div><div class="text-xs text-gray-400">Lost</div></div>
                    <div class="text-center"><div class="text-xl font-bold text-gray-600">{{t.fixturesCount}}</div><div class="text-xs text-gray-400">Games</div></div>
                  </div>
                </div>
              </div>
            </mat-card-content>
          </mat-card>
        }
        @if (tournaments.length === 0) {
          <div class="text-center py-16 text-gray-400"><mat-icon class="text-6xl">emoji_events</mat-icon><p>No tournaments yet</p></div>
        }
      }
    </div>
  `
})
export class TournamentsComponent implements OnInit {
  tournaments: Tournament[] = [];
  loading = true; showForm = false;

  form!: ReturnType<FormBuilder['group']>;

  constructor(private api: ApiService, public auth: AuthService, private fb: FormBuilder, private snack: MatSnackBar, private cdr: ChangeDetectorRef) {
    this.form = this.fb.group({ name: ['', Validators.required], venue: [''], startDate: ['', Validators.required], endDate: ['', Validators.required], description: [''], coachNotes: [''] });
  }

  ngOnInit() { this.load(); }
  load() { this.loading = true; this.api.getTournaments().subscribe({ next: t => { this.tournaments = t; this.loading = false; this.cdr.detectChanges(); }, error: () => { this.loading = false; this.cdr.detectChanges(); } }); }
  submit() { this.api.createTournament(this.form.value).subscribe({ next: () => { this.snack.open('Tournament created!', '', {duration: 2000}); this.showForm = false; this.load(); }, error: () => this.snack.open('Error', 'Close', {duration: 3000}) }); }
  statusColor(s: string) { return { 'bg-blue-500': s==='Upcoming', 'bg-green-500': s==='Ongoing', 'bg-gray-400': s==='Completed', 'bg-red-500': s==='Cancelled' }; }
  statusBadge(s: string) { return { 'bg-blue-100 text-blue-800': s==='Upcoming', 'bg-green-100 text-green-800': s==='Ongoing', 'bg-gray-100 text-gray-600': s==='Completed' }; }
}
