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
import { Equipment } from '../../models/models';

@Component({
  selector: 'app-equipment',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatCardModule, MatTableModule,
    MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatSnackBarModule, MatProgressSpinnerModule],
  template: `
    <div class="space-y-4">
      <div class="flex justify-between items-center flex-wrap gap-3">
        <h1 class="text-2xl font-bold text-gray-800">Equipment</h1>
        @if (auth.isCoach()) {
          <button mat-flat-button color="primary" (click)="showForm=!showForm"><mat-icon>add</mat-icon> Add Equipment</button>
        }
      </div>

      @if (showForm && auth.isCoach()) {
        <mat-card class="p-4">
          <form [formGroup]="form" (ngSubmit)="submit()" class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <mat-form-field appearance="outline"><mat-label>Name *</mat-label><input matInput formControlName="name"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Type</mat-label><mat-select formControlName="type">@for (t of types; track t) { <mat-option [value]="t">{{t}}</mat-option> }</mat-select></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Quantity *</mat-label><input matInput type="number" formControlName="quantity"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Condition</mat-label><mat-select formControlName="condition"><mat-option value="New">New</mat-option><mat-option value="Good">Good</mat-option><mat-option value="Fair">Fair</mat-option><mat-option value="Poor">Poor</mat-option></mat-select></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Notes</mat-label><input matInput formControlName="notes"></mat-form-field>
            <div class="flex gap-2 items-center">
              <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Save</button>
              <button mat-stroked-button type="button" (click)="showForm=false">Cancel</button>
            </div>
          </form>
        </mat-card>
      }

      @if (loading) { <div class="flex justify-center py-10"><mat-spinner /></div> }
      @else {
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          @for (e of equipment; track e.id) {
            <mat-card class="p-4">
              <div class="flex items-center gap-3">
                <mat-icon class="text-orange-500">sports</mat-icon>
                <div class="flex-1">
                  <div class="font-semibold">{{e.name}}</div>
                  <div class="text-xs text-gray-500">{{e.type}}</div>
                </div>
                <div class="text-right">
                  <div class="text-lg font-bold text-gray-700">×{{e.quantity}}</div>
                  <div class="text-xs text-gray-400">{{e.condition}}</div>
                </div>
              </div>
            </mat-card>
          }
        </div>
        @if (equipment.length === 0) {
          <div class="text-center py-16 text-gray-400"><mat-icon class="text-6xl">sports</mat-icon><p>No equipment added yet</p></div>
        }
      }
    </div>
  `
})
export class EquipmentComponent implements OnInit {
  equipment: Equipment[] = [];
  loading = true; showForm = false;
  types = ['Basketball', 'Cone', 'Whistle', 'Scoreboard', 'FirstAid', 'Pump', 'Bib', 'Other'];

  form!: ReturnType<FormBuilder['group']>;

  constructor(private api: ApiService, public auth: AuthService, private fb: FormBuilder, private snack: MatSnackBar, private cdr: ChangeDetectorRef) {
    this.form = this.fb.group({ name: ['', Validators.required], type: ['Basketball'], quantity: [1, Validators.required], condition: ['Good'], notes: [''] });
  }
  ngOnInit() { this.load(); }
  load() { this.loading = true; this.api.getEquipment().subscribe({ next: e => { this.equipment = e; this.loading = false; this.cdr.detectChanges(); }, error: () => { this.loading = false; this.cdr.detectChanges(); } }); }
  submit() { this.api.createEquipment(this.form.value).subscribe({ next: () => { this.snack.open('Equipment added!', '', {duration: 2000}); this.showForm = false; this.load(); }, error: (err) => this.snack.open(err?.error?.message ?? 'Error adding equipment', 'Close', {duration: 4000}) }); }
}
