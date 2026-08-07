import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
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
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule,
    MatInputModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatSnackBarModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-orange-900">
      <mat-card class="w-full max-w-sm mx-4 shadow-2xl">
        <mat-card-content class="p-8">
          <!-- Logo -->
          <div class="text-center mb-8">
            <div class="w-20 h-20 rounded-full bg-orange-500 flex items-center justify-center text-4xl mx-auto mb-4">🏀</div>
            <h1 class="text-2xl font-bold text-gray-800">PBC</h1>
            <p class="text-gray-500 text-sm">Pollachi Basketball Club</p>
          </div>

          <form [formGroup]="form" (ngSubmit)="submit()">
            <mat-form-field appearance="outline" class="w-full mb-3">
              <mat-label>Email</mat-label>
              <input matInput formControlName="email" type="email" placeholder="admin@pbc.com">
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
              {{ loading ? 'Signing in…' : 'Sign In' }}
            </button>
          </form>

          <p class="text-center text-xs text-gray-400 mt-6">
            Pollachi Basketball Club Management System
          </p>
          <!-- Dev hint -->
          <div style="margin-top:12px;padding:8px 12px;background:#fef3c7;border-radius:6px;font-size:11px;color:#92400e;text-align:center">
            🔑 Default: <strong>admin@pbc.com</strong> / <strong>Admin@1234</strong>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class LoginComponent {
  form!: ReturnType<FormBuilder['group']>;
  loading = false;
  showPwd = false;

  constructor(private fb: FormBuilder, private auth: AuthService,
    private router: Router, private snack: MatSnackBar) {
    this.form = this.fb.group({
      email: ['admin@pbc.com', [Validators.required, Validators.email]],
      password: ['Admin@1234', Validators.required]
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
