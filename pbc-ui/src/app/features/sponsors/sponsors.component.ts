import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Sponsor } from '../../models/models';

@Component({
  selector: 'app-sponsors',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatCardModule,
    MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule,
    MatSnackBarModule, MatProgressSpinnerModule],
  template: `
    <div class="space-y-4">
      <div class="flex justify-between items-center flex-wrap gap-3">
        <h1 class="text-2xl font-bold text-gray-800">Sponsors</h1>
        @if (auth.isAdmin()) {
          <button mat-flat-button color="primary" (click)="showForm=!showForm"><mat-icon>add</mat-icon> Add Sponsor</button>
        }
      </div>

      @if (showForm && auth.isAdmin()) {
        <mat-card class="p-4">
          <form [formGroup]="form" (ngSubmit)="submit()" class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <mat-form-field appearance="outline"><mat-label>Sponsor Name *</mat-label><input matInput formControlName="name"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Amount (₹) *</mat-label><input matInput type="number" formControlName="amount"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Contact Person</mat-label><input matInput formControlName="contactPerson"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Mobile</mat-label><input matInput formControlName="contactMobile"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Email</mat-label><input matInput formControlName="email"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Expiry Date</mat-label><input matInput type="date" formControlName="expiryDate"></mat-form-field>
            <div class="flex gap-2 col-span-full">
              <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Save</button>
              <button mat-stroked-button type="button" (click)="showForm=false">Cancel</button>
            </div>
          </form>
        </mat-card>
      }

      @if (loading) { <div class="flex justify-center py-10"><mat-spinner /></div> }
      @else {
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          @for (s of sponsors; track s.id) {
            <mat-card class="p-4" [class.opacity-50]="!s.isActive">
              <div class="flex justify-between">
                <div>
                  <h3 class="font-bold text-gray-800">{{s.name}}</h3>
                  <p class="text-2xl font-bold text-orange-500 mt-1">₹{{s.amount | number:'1.0-0'}}</p>
                </div>
                <span class="text-xs px-2 py-0.5 rounded h-fit" [class]="s.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'">{{s.isActive ? 'Active' : 'Inactive'}}</span>
              </div>
              @if (s.contactPerson) {
                <div class="mt-2 text-sm text-gray-600">👤 {{s.contactPerson}}</div>
              }
              @if (s.contactMobile) {
                <div class="text-sm text-gray-500">📞 {{s.contactMobile}}</div>
              }
              @if (s.expiryDate) {
                <div class="text-xs text-gray-400 mt-1">Expires: {{s.expiryDate | date:'dd MMM yyyy'}}</div>
              }
            </mat-card>
          }
        </div>
        @if (sponsors.length === 0) {
          <div class="text-center py-16 text-gray-400"><mat-icon class="text-6xl">handshake</mat-icon><p>No sponsors yet</p></div>
        }
      }
    </div>
  `
})
export class SponsorsComponent implements OnInit {
  sponsors: Sponsor[] = [];
  loading = true; showForm = false;

  form!: ReturnType<FormBuilder['group']>;

  constructor(private api: ApiService, public auth: AuthService, private fb: FormBuilder, private snack: MatSnackBar, private cdr: ChangeDetectorRef) {
    this.form = this.fb.group({ name: ['', Validators.required], amount: [null as number | null, Validators.required], contactPerson: [''], contactMobile: [''], email: [''], expiryDate: [''] });
  }
  ngOnInit() { this.load(); }
  load() { this.loading = true; this.api.getSponsors().subscribe({ next: s => { this.sponsors = s; this.loading = false; this.cdr.detectChanges(); }, error: () => { this.loading = false; this.cdr.detectChanges(); } }); }
  submit() { this.api.createSponsor(this.form.value).subscribe({ next: () => { this.snack.open('Sponsor added!', '', {duration: 2000}); this.showForm = false; this.load(); }, error: () => this.snack.open('Error', 'Close', {duration: 3000}) }); }
}
