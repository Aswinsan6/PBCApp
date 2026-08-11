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

      <!-- PBC Jersey Showcase Banner -->
      <mat-card class="overflow-hidden" style="background:linear-gradient(135deg,#1a0000 0%,#6b0000 50%,#1a0000 100%)">
        <mat-card-content class="p-0">
          <div style="display:flex;align-items:center;gap:0;flex-wrap:wrap">
            <!-- Jersey image -->
            <div style="padding:16px 8px;display:flex;justify-content:center;align-items:center;min-width:120px">
              <img src="assets/images/pbc-jersey.svg" alt="PBC Jersey" style="height:160px;filter:drop-shadow(0 4px 16px rgba(0,0,0,0.6))">
            </div>
            <!-- Info -->
            <div style="flex:1;padding:20px 16px;color:white;min-width:200px">
              <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
                <img src="assets/images/pbc-logo.svg" alt="PBC" style="width:36px;height:36px">
                <div>
                  <div style="font-size:18px;font-weight:900;letter-spacing:2px;color:white">POLLACHI</div>
                  <div style="font-size:10px;font-weight:700;letter-spacing:3px;color:#f5c842">BASKETBALL CLUB</div>
                </div>
              </div>
              <div style="font-size:12px;color:#fca5a5;margin-bottom:12px;font-style:italic">Play · Unite · Rise</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <span style="background:#8b0000;color:#fca5a5;padding:4px 10px;border-radius:12px;font-size:11px;font-weight:600">Premium V-Neck</span>
                <span style="background:#8b0000;color:#fca5a5;padding:4px 10px;border-radius:12px;font-size:11px;font-weight:600">Moisture Wicking</span>
                <span style="background:#8b0000;color:#fca5a5;padding:4px 10px;border-radius:12px;font-size:11px;font-weight:600">Lightweight</span>
              </div>
            </div>
            <!-- Color options -->
            <div style="padding:16px;display:flex;flex-direction:column;gap:6px;min-width:120px">
              <div style="font-size:10px;color:#f5c842;font-weight:700;letter-spacing:2px;margin-bottom:4px">COLOR OPTIONS</div>
              @for (c of colors; track c.name) {
                <div style="display:flex;align-items:center;gap:8px">
                  <div [style]="'width:20px;height:20px;border-radius:50%;background:'+c.hex+';border:2px solid rgba(255,255,255,0.3)'"></div>
                  <span style="font-size:11px;color:#d1d5db">{{c.name}}</span>
                </div>
              }
            </div>
          </div>
        </mat-card-content>
      </mat-card>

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

  colors = [
    { name: 'Deep Red',   hex: '#8b0000' },
    { name: 'Coral Red',  hex: '#cc3300' },
    { name: 'Maroon',     hex: '#5c0020' },
    { name: 'Navy Blue',  hex: '#0a1628' },
    { name: 'White',      hex: '#f5f5f5' },
  ];

  form!: ReturnType<FormBuilder['group']>;

  constructor(private api: ApiService, public auth: AuthService, private fb: FormBuilder, private snack: MatSnackBar, private cdr: ChangeDetectorRef) {
    this.form = this.fb.group({ jerseyNumber: [null as number | null, Validators.required], size: ['M'], condition: ['New'] });
  }
  ngOnInit() { this.load(); }
  load() { this.loading = true; this.api.getJerseys().subscribe({ next: j => { this.jerseys = j; this.loading = false; this.cdr.detectChanges(); }, error: () => { this.loading = false; this.cdr.detectChanges(); } }); }
  submit() { this.api.createJersey(this.form.value).subscribe({ next: () => { this.snack.open('Jersey added!', '', {duration: 2000}); this.showForm = false; this.load(); }, error: () => this.snack.open('Error', 'Close', {duration: 3000}) }); }
}
