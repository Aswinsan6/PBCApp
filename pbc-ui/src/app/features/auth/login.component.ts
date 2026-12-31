import { Component } from '@angular/core';
import { warmUpApi } from '../../core/warmup';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatCardModule, MatFormFieldModule,
    MatInputModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatSnackBarModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-orange-900">
      <mat-card class="w-full max-w-sm mx-4 shadow-2xl">
        <mat-card-content class="p-8">
          <!-- Logo -->
          <div class="text-center mb-6">
            <img src="assets/images/Logopbc-sm.jpg" alt="PBC" class="w-24 h-24 mx-auto mb-2" style="object-fit:contain;filter:drop-shadow(0 4px 8px rgba(0,0,0,0.3))">
            <h1 class="text-2xl font-bold text-gray-800">PBC</h1>
            <p class="text-gray-500 text-sm font-medium">Pollachi Basketball Club</p>
            <p class="text-gray-400 text-xs italic">Play &bull; Unite &bull; Rise</p>
          </div>

          @if (reason) {
            <div style="display:flex;gap:8px;align-items:flex-start;background:#fff7ed;border:1px solid #fed7aa;color:#9a3412;border-radius:10px;padding:10px 12px;font-size:13px;margin-bottom:16px">
              <mat-icon style="font-size:18px;width:18px;height:18px;flex:none">info</mat-icon><span>{{reason}}</span>
            </div>
          }
          <form [formGroup]="form" (ngSubmit)="submit()">
            <mat-form-field appearance="outline" class="w-full mb-3">
              <mat-label>Email</mat-label>
              <input matInput formControlName="email" type="email">
              <mat-icon matSuffix>email</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-full mb-4">
              <mat-label>Password</mat-label>
              <input matInput formControlName="password" [type]="showPwd ? 'text' : 'password'">
              <button mat-icon-button matSuffix type="button" (click)="showPwd=!showPwd">
                <mat-icon>{{showPwd ? 'visibility_off' : 'visibility'}}</mat-icon>
              </button>
            </mat-form-field>

            <button mat-flat-button color="primary" class="w-full py-2 text-lg font-semibold"
              type="submit" [disabled]="loading || form.invalid">
              @if (loading) { <mat-spinner diameter="20" class="inline-block mr-2" /> }
              {{ loading ? 'Signing in...' : 'Sign In' }}
            </button>
          </form>

          <p class="text-center text-sm text-gray-500 mt-5">
            New player?
            <a routerLink="/register" class="text-orange-600 font-semibold hover:underline">Register here</a>
          </p>
          <p class="text-center text-xs text-gray-400 mt-3">
            Pollachi Basketball Club &mdash; Pollachi, Tamil Nadu
          </p>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class LoginComponent {
  form!: ReturnType<FormBuilder['group']>;
  loading = false;
  showPwd = false;
  reason = (() => {
    try { const r = sessionStorage.getItem('pbc_logout_reason'); sessionStorage.removeItem('pbc_logout_reason'); return r; } catch { return null; }
  })();

  constructor(private fb: FormBuilder, private auth: AuthService,
    private router: Router, private snack: MatSnackBar) {
    warmUpApi();
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  submit() {
    if (this.form.invalid) return;
    this.loading = true;
    this.auth.login(this.form.value as any).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: () => {
        this.snack.open('Invalid email or password', 'Close', { duration: 3000 });
        this.loading = false;
      }
    });
  }
}
