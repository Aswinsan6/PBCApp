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
import { Expense } from '../../models/models';

@Component({
  selector: 'app-expenses',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatCardModule, MatTableModule,
    MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatSnackBarModule, MatProgressSpinnerModule],
  template: `
    <div class="space-y-4">
      <div class="flex justify-between items-center flex-wrap gap-3">
        <h1 class="text-2xl font-bold text-gray-800">Expenses</h1>
        @if (auth.isManager()) {
          <button mat-flat-button color="primary" (click)="showForm=!showForm"><mat-icon>add</mat-icon> Add Expense</button>
        }
      </div>

      @if (showForm && auth.isManager()) {
        <mat-card class="p-4">
          <h3 class="font-semibold mb-3">New Expense</h3>
          <form [formGroup]="form" (ngSubmit)="submit()" class="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
              <mat-label>Amount (₹) *</mat-label>
              <input matInput type="number" formControlName="amount">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Date *</mat-label>
              <input matInput type="date" formControlName="date">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Notes</mat-label>
              <input matInput formControlName="notes">
            </mat-form-field>
            <div class="flex gap-2 items-center col-span-full">
              <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Save</button>
              <button mat-stroked-button type="button" (click)="showForm=false">Cancel</button>
            </div>
          </form>
        </mat-card>
      }

      <mat-card>
        <mat-card-content>
          @if (loading) { <div class="flex justify-center py-10"><mat-spinner /></div> }
          @else {
            <div class="overflow-x-auto">
              <table mat-table [dataSource]="expenses" class="w-full">
                <ng-container matColumnDef="date"><th mat-header-cell *matHeaderCellDef>Date</th><td mat-cell *matCellDef="let e">{{e.date | date:'dd MMM yy'}}</td></ng-container>
                <ng-container matColumnDef="category"><th mat-header-cell *matHeaderCellDef>Category</th><td mat-cell *matCellDef="let e"><span class="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded">{{e.category}}</span></td></ng-container>
                <ng-container matColumnDef="desc"><th mat-header-cell *matHeaderCellDef>Description</th><td mat-cell *matCellDef="let e">{{e.description}}</td></ng-container>
                <ng-container matColumnDef="amount"><th mat-header-cell *matHeaderCellDef>Amount</th><td mat-cell *matCellDef="let e" class="font-bold text-red-600">₹{{e.amount | number:'1.0-0'}}</td></ng-container>
                <ng-container matColumnDef="bill"><th mat-header-cell *matHeaderCellDef>Bill</th>
                  <td mat-cell *matCellDef="let e">
                    @if (auth.isManager()) {
                      <label class="cursor-pointer text-blue-500 text-xs">
                        <mat-icon class="text-sm align-middle">upload</mat-icon>
                        <input type="file" class="hidden" (change)="uploadBill(e.id, $event)">
                      </label>
                    }
                  </td>
                </ng-container>
                <tr mat-header-row *matHeaderRowDef="cols"></tr>
                <tr mat-row *matRowDef="let r; columns: cols" class="hover:bg-gray-50"></tr>
              </table>
            </div>
            <div class="p-4 text-right font-bold text-gray-800 border-t">
              Total: ₹{{total | number:'1.0-0'}}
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
  cols = ['date','category','desc','amount','bill'];
  categories = ['CourtRent','Travel','Food','Hotel','Jersey','Basketballs','Referee','Medical','Miscellaneous'];

  form!: ReturnType<FormBuilder['group']>;

  get total() { return this.expenses.reduce((s, e) => s + e.amount, 0); }

  constructor(private api: ApiService, public auth: AuthService, private fb: FormBuilder, private snack: MatSnackBar, private cdr: ChangeDetectorRef) {
    this.form = this.fb.group({
      description: ['', Validators.required], category: ['Miscellaneous'],
      amount: [null as number | null, Validators.required], date: [new Date().toISOString().split('T')[0], Validators.required], notes: ['']
    });
  }

  ngOnInit() { this.load(); }
  load() { this.loading = true; this.api.getExpenses().subscribe({ next: e => { this.expenses = e; this.loading = false; this.cdr.detectChanges(); }, error: () => { this.loading = false; this.cdr.detectChanges(); } }); }

  submit() { this.api.createExpense(this.form.value).subscribe({ next: () => { this.snack.open('Expense added!', '', {duration: 2000}); this.showForm = false; this.load(); }, error: () => this.snack.open('Error', 'Close', {duration: 3000}) }); }

  uploadBill(id: number, event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0]; if (!file) return;
    this.api.uploadBill(id, file).subscribe(() => this.snack.open('Bill uploaded!', '', {duration: 2000}));
  }
}
