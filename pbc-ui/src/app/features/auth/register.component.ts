import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const pw = control.get('password')?.value;
  const confirm = control.get('confirmPassword')?.value;
  return pw && confirm && pw !== confirm ? { passwordMismatch: true } : null;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatSnackBarModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-orange-900">
      <mat-card class="w-full max-w-sm mx-4 shadow-2xl">
        <mat-card-content class="p-8">
          <!-- Logo -->
          <div class="text-center mb-4">
            <img src="assets/images/Logopbc-sm.jpg" alt="PBC" class="w-20 h-20 mx-auto mb-2" style="object-fit:contain;filter:drop-shadow(0 4px 8px rgba(0,0,0,0.3))">
            <h1 class="text-2xl font-bold text-gray-800">Join PBC</h1>
            <p class="text-gray-500 text-sm font-medium">Pollachi Basketball Club</p>
            <p class="text-gray-400 text-xs italic">Play &bull; Unite &bull; Rise</p>
          </div>

          <form [formGroup]="form" (ngSubmit)="submit()">
            <mat-form-field appearance="outline" class="w-full mb-2">
              <mat-label>Full Name *</mat-label>
              <input matInput formControlName="fullName" placeholder="e.g. Arun Kumar">
              <mat-icon matSuffix>person</mat-icon>
              @if (form.get('fullName')?.touched && form.get('fullName')?.hasError('required')) {
                <mat-error>Full name is required</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-full mb-2">
              <mat-label>Email *</mat-label>
              <input matInput formControlName="email" type="email" placeholder="you@example.com">
              <mat-icon matSuffix>email</mat-icon>
              @if (form.get('email')?.touched && form.get('email')?.hasError('email')) {
                <mat-error>Valid email required</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-full mb-2">
              <mat-label>Password *</mat-label>
              <input matInput formControlName="password" [type]="showPwd ? 'text' : 'password'">
              <button mat-icon-button matSuffix type="button" (click)="showPwd=!showPwd">
                <mat-icon>{{showPwd ? 'visibility_off' : 'visibility'}}</mat-icon>
              </button>
              @if (form.get('password')?.touched && form.get('password')?.hasError('minlength')) {
                <mat-error>Min 6 characters</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-full mb-4">
              <mat-label>Confirm Password *</mat-label>
              <input matInput formControlName="confirmPassword" [type]="showPwd ? 'text' : 'password'">
              <mat-icon matSuffix>lock</mat-icon>
              @if (form.hasError('passwordMismatch') && form.get('confirmPassword')?.touched) {
                <mat-error>Passwords do not match</mat-error>
              }
            </mat-form-field>

            <button mat-flat-button color="primary" class="w-full py-2 text-lg font-semibold"
              type="submit" [disabled]="loading || form.invalid">
              @if (loading) { <mat-spinner diameter="20" class="inline-block mr-2" /> }
              {{ loading ? 'Creating account…' : 'Register' }}
            </button>
          </form>

          <p class="text-center text-sm text-gray-500 mt-5">
            Already have an account?
            <a routerLink="/login" class="text-orange-600 font-semibold hover:underline">Sign In</a>
          </p>
          <p class="text-center text-xs text-gray-400 mt-2">
            You will be registered as a <strong>Player</strong> with read access.
          </p>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class RegisterComponent {
  form!: ReturnType<FormBuilder['group']>;
  loading = false;
  showPwd = false;

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private auth: AuthService,
    private router: Router,
    private snack: MatSnackBar
  ) {
    this.form = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, { validators: passwordMatchValidator });
  }

  submit() {
    if (this.form.invalid) return;
    this.loading = true;
    const { fullName, email, password } = this.form.value;
    this.api.registerPlayer({ fullName, email, password }).subscribe({
      next: (data: any) => {
        // Auto-login after registration
        this.auth.setUser(data);
        this.snack.open('Welcome to PBC! 🏀', '', { duration: 3000 });
        this.router.navigate(['/dashboard']);
      },
      error: (err: any) => {
        this.snack.open(err?.error?.message ?? 'Registration failed. Try a different email.', 'Close', { duration: 4000 });
        this.loading = false;
      }
    });
  }
}
