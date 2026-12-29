import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';

interface AppUser {
  id: string; fullName: string; email: string; role: string;
  isActive: boolean; playerId?: number; createdAt: string;
}

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatSnackBarModule, MatProgressSpinnerModule],
  template: `
    <div class="space-y-4">
      <div class="flex justify-between items-center flex-wrap gap-3">
        <div>
          <h1 class="text-2xl font-bold text-gray-800">User Management</h1>
          <p class="text-gray-500 text-sm">Add, edit or remove users and control their access.</p>
        </div>
        <button mat-flat-button color="primary" (click)="openCreate()"><mat-icon>person_add</mat-icon> Add User</button>
      </div>

      @if (showForm) {
        <mat-card class="p-4">
          <h2 class="font-semibold mb-3">{{ editingId ? 'Edit User' : 'New User' }}</h2>
          <form [formGroup]="form" (ngSubmit)="submit()" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <mat-form-field appearance="outline"><mat-label>Full Name *</mat-label><input matInput formControlName="fullName"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Email *</mat-label><input matInput type="email" formControlName="email"></mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Role *</mat-label>
              <mat-select formControlName="role">
                @for (r of roles; track r) { <mat-option [value]="r">{{r}}</mat-option> }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>{{ editingId ? 'New Password (leave blank to keep)' : 'Password * (min 8 chars)' }}</mat-label>
              <input matInput type="password" formControlName="password" autocomplete="new-password">
            </mat-form-field>
            @if (editingId) {
              <mat-form-field appearance="outline">
                <mat-label>Status</mat-label>
                <mat-select formControlName="isActive">
                  <mat-option [value]="true">Active</mat-option>
                  <mat-option [value]="false">Deactivated</mat-option>
                </mat-select>
              </mat-form-field>
            }
            <div class="flex gap-2 col-span-full">
              <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || saving">{{ saving ? 'Saving…' : 'Save' }}</button>
              <button mat-stroked-button type="button" (click)="showForm=false">Cancel</button>
            </div>
          </form>
        </mat-card>
      }

      @if (loading) { <div class="flex justify-center py-10"><mat-spinner /></div> }
      @else {
        <mat-card class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="bg-gray-50 text-left text-gray-600">
              <tr><th class="p-3">Name</th><th class="p-3">Email</th><th class="p-3">Role</th><th class="p-3">Status</th><th class="p-3 text-right">Actions</th></tr>
            </thead>
            <tbody>
              @for (u of users; track u.id) {
                <tr class="border-t">
                  <td class="p-3 font-medium">{{u.fullName}} @if (u.id === auth.user()?.userId) { <span class="text-xs text-gray-400">(you)</span> }</td>
                  <td class="p-3 text-gray-600">{{u.email}}</td>
                  <td class="p-3"><span class="text-xs px-2 py-0.5 rounded bg-orange-100 text-orange-700">{{u.role}}</span></td>
                  <td class="p-3"><span class="text-xs px-2 py-0.5 rounded" [class]="u.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'">{{u.isActive ? 'Active' : 'Deactivated'}}</span></td>
                  <td class="p-3 text-right whitespace-nowrap">
                    <button mat-icon-button (click)="openEdit(u)" title="Edit"><mat-icon>edit</mat-icon></button>
                    @if (u.id !== auth.user()?.userId) {
                      <button mat-icon-button color="warn" (click)="remove(u)" title="Delete"><mat-icon>delete</mat-icon></button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
          @if (users.length === 0) { <p class="text-center py-10 text-gray-400">No users found</p> }
        </mat-card>
      }
    </div>
  `
})
export class UsersComponent implements OnInit {
  users: AppUser[] = [];
  roles = ['Admin', 'Coach', 'Manager', 'Player'];
  loading = true; saving = false; showForm = false;
  editingId: string | null = null;
  form!: ReturnType<FormBuilder['group']>;

  constructor(private api: ApiService, public auth: AuthService, private fb: FormBuilder,
    private snack: MatSnackBar, private cdr: ChangeDetectorRef) {
    this.form = this.fb.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      role: ['Player', Validators.required],
      password: ['', [Validators.required, Validators.minLength(8)]],
      isActive: [true]
    });
  }

  ngOnInit() { this.load(); }

  load() {
    this.loading = true;
    this.api.getUsers().subscribe({
      next: u => { this.users = u; this.loading = false; this.cdr.detectChanges(); },
      error: () => { this.loading = false; this.cdr.detectChanges(); }
    });
  }

  openCreate() {
    this.editingId = null;
    this.form.reset({ fullName: '', email: '', role: 'Player', password: '', isActive: true });
    this.form.get('email')!.enable();
    this.form.get('password')!.setValidators([Validators.required, Validators.minLength(8)]);
    this.form.get('password')!.updateValueAndValidity();
    this.showForm = true;
  }

  openEdit(u: AppUser) {
    this.editingId = u.id;
    this.form.reset({ fullName: u.fullName, email: u.email, role: u.role, password: '', isActive: u.isActive });
    this.form.get('email')!.disable();
    this.form.get('password')!.setValidators([Validators.minLength(8)]);
    this.form.get('password')!.updateValueAndValidity();
    this.showForm = true;
  }

  private errMsg(err: any, fallback: string) { return err?.error?.message ?? fallback; }

  submit() {
    if (this.form.invalid) return;
    this.saving = true;
    const v = this.form.getRawValue();
    const obs = this.editingId
      ? this.api.updateUser(this.editingId, { fullName: v.fullName, role: v.role, isActive: v.isActive, newPassword: v.password || null })
      : this.api.createUser({ fullName: v.fullName, email: v.email, password: v.password, role: v.role });
    obs.subscribe({
      next: () => { this.saving = false; this.showForm = false; this.snack.open('User saved', '', { duration: 2000 }); this.load(); },
      error: err => { this.saving = false; this.snack.open(this.errMsg(err, 'Error saving user'), 'Close', { duration: 4000 }); }
    });
  }

  remove(u: AppUser) {
    if (!confirm(`Delete user ${u.fullName} (${u.email})? This cannot be undone.`)) return;
    this.api.deleteUser(u.id).subscribe({
      next: () => { this.snack.open('User deleted', '', { duration: 2000 }); this.load(); },
      error: err => this.snack.open(this.errMsg(err, 'Error deleting user'), 'Close', { duration: 4000 })
    });
  }
}
