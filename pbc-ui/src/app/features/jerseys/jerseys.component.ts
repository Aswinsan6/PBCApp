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
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Jersey } from '../../models/models';

@Component({
  selector: 'app-jerseys',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatCardModule, MatTableModule,
    MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatSnackBarModule, MatProgressSpinnerModule],
  template: `
    <div class="space-y-4">
      <div class="flex justify-between items-center flex-wrap gap-3">
        <h1 class="text-2xl font-bold text-gray-800">Jerseys</h1>
        @if (auth.isAdmin()) {
          <button mat-flat-button color="primary" (click)="showForm=!showForm"><mat-icon>add</mat-icon> Add Jersey</button>
        }
      </div>

      @if (showForm && auth.isAdmin()) {
        <mat-card class="p-4">
          <form [formGroup]="form" (ngSubmit)="submit()" class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <mat-form-field appearance="outline"><mat-label>Jersey # *</mat-label><input matInput type="number" formControlName="jerseyNumber"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Size</mat-label><mat-select formControlName="size"><mat-option value="XS">XS</mat-option><mat-option value="S">S</mat-option><mat-option value="M">M</mat-option><mat-option value="L">L</mat-option><mat-option value="XL">XL</mat-option><mat-option value="XXL">XXL</mat-option></mat-select></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Condition</mat-label><mat-select formControlName="condition"><mat-option value="New">New</mat-option><mat-option value="Good">Good</mat-option><mat-option value="Fair">Fair</mat-option><mat-option value="Poor">Poor</mat-option></mat-select></mat-form-field>
            <div class="flex gap-2 items-center">
              <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Add</button>
              <button mat-stroked-button type="button" (click)="showForm=false">Cancel</button>
            </div>
          </form>
        </mat-card>
      }

      @if (loading) { <div class="flex justify-center py-10"><mat-spinner /></div> }
      @else {
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          @for (j of jerseys; track j.id) {
            <mat-card [class]="j.isAvailable ? 'border border-green-300' : 'border border-red-200'" class="text-center p-4">
              <div class="text-3xl font-bold" [class]="j.isAvailable ? 'text-orange-500' : 'text-gray-400'">#{{j.jerseyNumber}}</div>
              <div class="text-xs mt-1" [class]="j.isAvailable ? 'text-green-600' : 'text-red-500'">{{j.isAvailable ? 'Available' : 'Assigned'}}</div>
              @if (!j.isAvailable) { <div class="text-xs text-gray-400">{{j.assignedToPlayerName}}</div> }
              <div class="text-xs text-gray-400 mt-1">{{j.size}} • {{j.condition}}</div>
            </mat-card>
          }
        </div>
      }
    </div>
  `
})
export class JerseysComponent implements OnInit {
  jerseys: Jersey[] = [];
  loading = true; showForm = false;

  form!: ReturnType<FormBuilder['group']>;

  constructor(private api: ApiService, public auth: AuthService, private fb: FormBuilder, private snack: MatSnackBar, private cdr: ChangeDetectorRef) {
    this.form = this.fb.group({ jerseyNumber: [null as number | null, Validators.required], size: ['M'], condition: ['New'] });
  }
  ngOnInit() { this.load(); }
  load() { this.loading = true; this.api.getJerseys().subscribe({ next: j => { this.jerseys = j; this.loading = false; this.cdr.detectChanges(); }, error: () => { this.loading = false; this.cdr.detectChanges(); } }); }
  submit() { this.api.createJersey(this.form.value).subscribe({ next: () => { this.snack.open('Jersey added!', '', {duration: 2000}); this.showForm = false; this.load(); }, error: () => this.snack.open('Error', 'Close', {duration: 3000}) }); }
}
