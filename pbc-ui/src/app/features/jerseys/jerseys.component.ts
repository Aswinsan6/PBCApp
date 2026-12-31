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
        @if (auth.isCoach()) {
          <button mat-flat-button color="primary" (click)="showForm=!showForm"><mat-icon>add</mat-icon> Add Jersey</button>
        }
      </div>

      <!-- PBC Jersey Showcase Banner -->
      <mat-card class="overflow-hidden" style="background:linear-gradient(135deg,#0f0000 0%,#3a0000 35%,#6b0000 60%,#3a0000 80%,#0f0000 100%)">
        <mat-card-content class="p-0">
          <div style="display:flex;align-items:stretch;flex-wrap:wrap;min-height:260px">

            <!-- Jersey image — big and centered -->
            <div style="padding:20px 24px;display:flex;justify-content:center;align-items:center;background:rgba(0,0,0,0.2)">
              <img src="assets/images/jerseypbc.jpeg" alt="PBC Jersey"
                   style="height:220px;filter:drop-shadow(0 8px 24px rgba(0,0,0,0.8)) drop-shadow(0 2px 8px rgba(200,40,26,0.5))">
            </div>

            <!-- Centre info -->
            <div style="flex:1;padding:24px 20px;color:white;min-width:220px;display:flex;flex-direction:column;justify-content:center">
              <!-- Logo + title row -->
              <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px">
                <img src="assets/images/Logopbc-sm.jpg" alt="PBC"
                     style="width:52px;height:52px;filter:drop-shadow(0 2px 6px rgba(0,0,0,0.6))">
                <div>
                  <div style="font-size:22px;font-weight:900;letter-spacing:3px;color:white;font-family:Impact,sans-serif">POLLACHI</div>
                  <div style="font-size:10px;font-weight:700;letter-spacing:4px;color:#f0c040;margin-top:2px">BASKETBALL CLUB</div>
                  <div style="font-size:11px;color:#fca5a5;font-style:italic;margin-top:3px">Play &bull; Unite &bull; Rise</div>
                </div>
              </div>

              <!-- Feature tags -->
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px">
                @for (tag of features; track tag) {
                  <span style="background:rgba(255,255,255,0.12);color:#fde8e8;padding:5px 12px;border-radius:20px;font-size:11px;font-weight:600;border:1px solid rgba(255,255,255,0.15)">
                    {{tag}}
                  </span>
                }
              </div>

              <!-- Slogan -->
              <div style="font-family:Impact,sans-serif;font-size:13px;letter-spacing:2px;color:rgba(255,255,255,0.4)">
                PREMIUM QUALITY &nbsp;|&nbsp; DURABLE &nbsp;|&nbsp; LIGHTWEIGHT
              </div>
            </div>

            <!-- Color options column -->
            <div style="padding:24px 20px;display:flex;flex-direction:column;justify-content:center;gap:8px;min-width:140px;border-left:1px solid rgba(255,255,255,0.08)">
              <div style="font-size:10px;color:#f0c040;font-weight:700;letter-spacing:3px;margin-bottom:8px">COLOR OPTIONS</div>
              @for (c of colors; track c.name) {
                <div style="display:flex;align-items:center;gap:10px">
                  <div [style]="'width:22px;height:22px;border-radius:50%;background:'+c.hex+';border:2px solid rgba(255,255,255,0.25);box-shadow:0 2px 6px rgba(0,0,0,0.5)'"></div>
                  <span style="font-size:12px;color:#e5e7eb;font-weight:500">{{c.name}}</span>
                </div>
              }
            </div>

          </div>
        </mat-card-content>
      </mat-card>

      <!-- Team kits -->
      <div>
        <h2 class="text-lg font-bold text-gray-800 mb-2">Team Kits</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          @for (k of kits; track k.name) {
            <mat-card class="overflow-hidden">
              <div style="background:#fff;display:flex;align-items:center;justify-content:center;height:230px;padding:8px">
                @if (k.img) { <img [src]="k.img" [alt]="k.name" style="max-height:100%;max-width:100%;object-fit:contain"> }
                @else { <div style="height:100%;aspect-ratio:1150/1250;border-radius:10px;background:#2a2a2e url(assets/images/jerseypbc.jpeg) no-repeat;background-size:119.2% auto;background-position:49.8% 80%"></div> }
              </div>
              <div class="p-3">
                <div class="font-bold text-gray-800">{{k.name}}</div>
                <div class="text-xs text-gray-500 mt-1">Kit partner: <span class="font-semibold text-orange-600">{{k.sponsor}}</span></div>
              </div>
            </mat-card>
          }
        </div>
      </div>

      @if (showForm && auth.isCoach()) {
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
  kits = [
    { name: 'Crimson Home Jersey', img: '', sponsor: 'Shri Gangai Traders' },
    { name: 'Navy & Gold Jersey', img: 'assets/images/kit-navy.jpg', sponsor: 'Artistic Builders & Interiors' },
    { name: 'Team Polo', img: 'assets/images/kit-polo.jpg', sponsor: 'Artistic Builders & Interiors' }
  ];

  colors = [
    { name: 'Deep Red',   hex: '#8b0000' },
    { name: 'Coral Red',  hex: '#cc3300' },
    { name: 'Maroon',     hex: '#5c0020' },
    { name: 'Navy Blue',  hex: '#0a1628' },
    { name: 'White',      hex: '#f5f5f5' },
  ];

  features = ['Premium V-Neck', 'Moisture Wicking', 'Lightweight', 'Durable', 'Breathable'];

  form!: ReturnType<FormBuilder['group']>;

  constructor(private api: ApiService, public auth: AuthService, private fb: FormBuilder, private snack: MatSnackBar, private cdr: ChangeDetectorRef) {
    this.form = this.fb.group({ jerseyNumber: [null as number | null, Validators.required], size: ['M'], condition: ['New'] });
  }
  ngOnInit() { this.load(); }
  load() { this.loading = true; this.api.getJerseys().subscribe({ next: j => { this.jerseys = j; this.loading = false; this.cdr.detectChanges(); }, error: () => { this.loading = false; this.cdr.detectChanges(); } }); }
  submit() { this.api.createJersey(this.form.value).subscribe({ next: () => { this.snack.open('Jersey added!', '', {duration: 2000}); this.showForm = false; this.load(); }, error: () => this.snack.open('Error', 'Close', {duration: 3000}) }); }
}
