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
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatChipsModule } from '@angular/material/chips';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Expense } from '../../models/models';

@Component({
  selector: 'app-expenses',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatCardModule, MatTableModule,
    MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatSnackBarModule, MatProgressSpinnerModule, MatTooltipModule, MatChipsModule],
  template: `
    <div class="space-y-4">
      <!-- Header -->
      <div class="flex justify-between items-center flex-wrap gap-3">
        <h1 class="text-2xl font-bold text-gray-800">Expenses</h1>
        @if (auth.isManager()) {
          <button mat-flat-button color="primary" (click)="openAddForm()"><mat-icon>add</mat-icon> Add Expense</button>
        }
      </div>

      <!-- Add / Edit Form -->
      @if (showForm && auth.isManager()) {
        <mat-card class="p-4">
          <h3 class="font-semibold mb-3 text-gray-700">{{ editingId ? 'Edit Expense' : 'New Expense' }}</h3>
          <form [formGroup]="form" (ngSubmit)="submit()" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <mat-form-field appearance="outline" class="col-span-full sm:col-span-2">
              <mat-label>Description *</mat-label>
              <input matInput formControlName="description">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Category</mat-label>
              <mat-select formControlName="category">
                @for (c of categories; track c) { <mat-option [value]="c">{{c}}</mat-option> }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Amount (â‚¹) *</mat-label>
              <input matInput type="number" formControlName="amount">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Date *</mat-label>
              <input matInput type="date" formControlName="date">
            </mat-form-field>
            <mat-form-field appearance="outline" class="col-span-full">
              <mat-label>Notes</mat-label>
              <textarea matInput formControlName="notes" rows="2"></textarea>
            </mat-form-field>
            <div class="flex gap-2 items-center col-span-full">
              <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">
                <mat-icon>save</mat-icon> {{ editingId ? 'Update' : 'Save' }}
              </button>
              <button mat-stroked-button type="button" (click)="cancelForm()">Cancel</button>
            </div>
          </form>
        </mat-card>
      }

      <!-- Expenses Table -->
      <mat-card>
        <mat-card-content>
          @if (loading) { <div class="flex justify-center py-10"><mat-spinner /></div> }
          @else if (expenses.length === 0) {
            <div class="text-center py-12 text-gray-400">
              <mat-icon style="font-size:48px;width:48px;height:48px">receipt_long</mat-icon>
              <p class="mt-2">No expenses recorded yet.</p>
            </div>
          }
          @else {
            <div class="overflow-x-auto">
              <table mat-table [dataSource]="expenses" class="w-full min-w-[900px]">

                <!-- Date -->
                <ng-container matColumnDef="date">
                  <th mat-header-cell *matHeaderCellDef class="font-semibold">Date</th>
                  <td mat-cell *matCellDef="let e" class="text-sm text-gray-600 whitespace-nowrap">{{e.date | date:'dd MMM yyyy'}}</td>
                </ng-container>

                <!-- Category -->
                <ng-container matColumnDef="category">
                  <th mat-header-cell *matHeaderCellDef class="font-semibold">Category</th>
                  <td mat-cell *matCellDef="let e">
                    <span class="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full font-medium">{{e.category}}</span>
                  </td>
                </ng-container>

                <!-- Description -->
                <ng-container matColumnDef="desc">
                  <th mat-header-cell *matHeaderCellDef class="font-semibold">Description</th>
                  <td mat-cell *matCellDef="let e" class="font-medium">{{e.description}}</td>
                </ng-container>

                <!-- Notes -->
                <ng-container matColumnDef="notes">
                  <th mat-header-cell *matHeaderCellDef class="font-semibold">Notes</th>
                  <td mat-cell *matCellDef="let e" class="text-sm text-gray-500 max-w-xs">
                    @if (e.notes) {
                      <span [matTooltip]="e.notes" class="cursor-help">
                        {{e.notes.length > 40 ? e.notes.slice(0,40) + 'â€¦' : e.notes}}
                      </span>
                    } @else {
                      <span class="text-gray-300">â€”</span>
                    }
                  </td>
                </ng-container>

                <!-- Tournament -->
                <ng-container matColumnDef="tournament">
                  <th mat-header-cell *matHeaderCellDef class="font-semibold">Tournament</th>
                  <td mat-cell *matCellDef="let e" class="text-sm">
                    @if (e.tournamentName) {
                      <span class="bg-purple-100 text-purple-800 text-xs px-2 py-0.5 rounded-full">{{e.tournamentName}}</span>
                    } @else {
                      <span class="text-gray-300">â€”</span>
                    }
                  </td>
                </ng-container>

                <!-- Amount -->
                <ng-container matColumnDef="amount">
                  <th mat-header-cell *matHeaderCellDef class="font-semibold text-right">Amount</th>
                  <td mat-cell *matCellDef="let e" class="font-bold text-red-600 text-right whitespace-nowrap">
                    &#8377;{{e.amount | number:'1.0-0'}}
                  </td>
                </ng-container>

                <!-- Created By -->
                <ng-container matColumnDef="createdBy">
                  <th mat-header-cell *matHeaderCellDef class="font-semibold">Added By</th>
                  <td mat-cell *matCellDef="let e" class="text-xs text-gray-500">
                    <div>{{e.createdByName || 'â€”'}}</div>
                    <div class="text-gray-400">{{e.createdAt | date:'dd MMM yy, h:mm a'}}</div>
                  </td>
                </ng-container>

                <!-- Bill -->
                <ng-container matColumnDef="bill">
                  <th mat-header-cell *matHeaderCellDef class="font-semibold">Bill</th>
                  <td mat-cell *matCellDef="let e">
                    @if (e.billUrl) {
                      <a [href]="e.billUrl" target="_blank" mat-icon-button color="primary" matTooltip="View Bill">
                        <mat-icon class="text-green-600">attach_file</mat-icon>
                      </a>
                    } @else if (auth.isManager()) {
                      <label class="cursor-pointer text-blue-500" matTooltip="Upload Bill">
                        <mat-icon class="text-sm align-middle">upload</mat-icon>
                        <input type="file" class="hidden" (change)="uploadBill(e.id, $event)">
                      </label>
                    } @else {
                      <span class="text-gray-300 text-xs">â€”</span>
                    }
                  </td>
                </ng-container>

                <!-- Actions -->
                @if (auth.isManager()) {
                  <ng-container matColumnDef="actions">
                    <th mat-header-cell *matHeaderCellDef></th>
                    <td mat-cell *matCellDef="let e">
                      <button mat-icon-button color="accent" (click)="editExpense(e)" matTooltip="Edit">
                        <mat-icon>edit</mat-icon>
                      </button>
                    </td>
                  </ng-container>
                }

                <tr mat-header-row *matHeaderRowDef="cols"></tr>
                <tr mat-row *matRowDef="let r; columns: cols" class="hover:bg-orange-50 transition-colors"></tr>
              </table>
            </div>

            <!-- Summary Bar -->
            <div class="flex justify-between items-center px-4 py-3 bg-gray-50 border-t rounded-b font-semibold text-gray-800">
              <span class="text-sm text-gray-500">{{expenses.length}} record(s)</span>
              <span class="text-lg">Total: <span class="text-red-600">&#8377;{{total | number:'1.0-0'}}</span></span>
            </div>
          }
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class ExpensesComponent implements OnInit {
  expenses: Expense[] = [];
  loading = true; showForm = false;
  editingId: number | null = null;
  categories = ['CourtRent','Travel','Food','Hotel','Jersey','Basketballs','Referee','Medical','Miscellaneous'];

  get cols(): string[] {
    const base = ['date','category','desc','notes','tournament','amount','createdBy','bill'];
    return this.auth.isManager() ? [...base, 'actions'] : base;
  }

  form!: ReturnType<FormBuilder['group']>;

  get total() { return this.expenses.reduce((s, e) => s + e.amount, 0); }

  constructor(private api: ApiService, public auth: AuthService, private fb: FormBuilder, private snack: MatSnackBar, private cdr: ChangeDetectorRef) {
    this.form = this.fb.group({
      description: ['', Validators.required],
      category: ['Miscellaneous'],
      amount: [null as number | null, Validators.required],
      date: [new Date().toISOString().split('T')[0], Validators.required],
      notes: ['']
    });
  }

  ngOnInit() { this.load(); }

  load() {
    this.loading = true;
    this.api.getExpenses().subscribe({
      next: e => { this.expenses = e; this.loading = false; this.cdr.detectChanges(); },
      error: () => { this.loading = false; this.cdr.detectChanges(); }
    });
  }

  openAddForm() {
    this.editingId = null;
    this.form.reset({ category: 'Miscellaneous', date: new Date().toISOString().split('T')[0] });
    this.showForm = true;
  }

  editExpense(e: Expense) {
    this.editingId = e.id;
    this.form.setValue({
      description: e.description,
      category: e.category,
      amount: e.amount,
      date: e.date.slice(0, 10),
      notes: e.notes ?? ''
    });
    this.showForm = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelForm() {
    this.showForm = false;
    this.editingId = null;
    this.form.reset({ category: 'Miscellaneous', date: new Date().toISOString().split('T')[0] });
  }

  submit() {
    if (this.editingId) {
      this.api.updateExpense(this.editingId, this.form.value).subscribe({
        next: () => { this.snack.open('Expense updated!', '', {duration: 2000}); this.cancelForm(); this.load(); },
        error: () => this.snack.open('Error updating expense', 'Close', {duration: 3000})
      });
    } else {
      this.api.createExpense(this.form.value).subscribe({
        next: () => { this.snack.open('Expense added!', '', {duration: 2000}); this.cancelForm(); this.load(); },
        error: () => this.snack.open('Error', 'Close', {duration: 3000})
      });
    }
  }

  uploadBill(id: number, event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0]; if (!file) return;
    this.api.uploadBill(id, file).subscribe(() => this.snack.open('Bill uploaded!', '', {duration: 2000}));
  }
}
