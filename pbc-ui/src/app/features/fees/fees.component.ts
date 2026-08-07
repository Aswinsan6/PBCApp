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
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Fee } from '../../models/models';

@Component({
  selector: 'app-fees',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatCardModule, MatTableModule,
    MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatSnackBarModule, MatProgressSpinnerModule, MatChipsModule, MatDialogModule],
  template: `
    <div class="space-y-4">
      <div class="flex justify-between items-center flex-wrap gap-3">
        <h1 class="text-2xl font-bold text-gray-800">Fee Management</h1>
        @if (auth.isManager()) {
          <button mat-flat-button color="primary" (click)="showForm=!showForm">
            <mat-icon>add</mat-icon> Add Fee
          </button>
        }
      </div>

      <!-- Summary -->
      @if (summary) {
        <div class="grid grid-cols-2 md:grid-cols-3 gap-3">
          <mat-card class="p-4 text-center border-t-4 border-green-500">
            <div class="text-xl font-bold text-green-600">₹{{summary.totalCollected | number:'1.0-0'}}</div>
            <div class="text-xs text-gray-500">Collected</div>
          </mat-card>
          <mat-card class="p-4 text-center border-t-4 border-red-500">
            <div class="text-xl font-bold text-red-600">₹{{summary.totalPending | number:'1.0-0'}}</div>
            <div class="text-xs text-gray-500">Pending ({{summary.pendingCount}})</div>
          </mat-card>
          <mat-card class="p-4 text-center border-t-4 border-orange-500">
            <div class="text-xl font-bold text-orange-600">₹{{summary.totalOverdue | number:'1.0-0'}}</div>
            <div class="text-xs text-gray-500">Overdue ({{summary.overdueCount}})</div>
          </mat-card>
        </div>
      }

      <!-- Add Fee Form -->
      @if (showForm && auth.isManager()) {
        <mat-card class="p-4">
          <h3 class="font-semibold mb-3">Add Fee</h3>
          <form [formGroup]="feeForm" (ngSubmit)="createFee()" class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <mat-form-field appearance="outline">
              <mat-label>Player ID</mat-label>
              <input matInput type="number" formControlName="playerId">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Fee Type</mat-label>
              <mat-select formControlName="feeType">
                @for (t of feeTypes; track t) { <mat-option [value]="t">{{t}}</mat-option> }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Amount (₹)</mat-label>
              <input matInput type="number" formControlName="amount">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Due Date</mat-label>
              <input matInput type="date" formControlName="dueDate">
            </mat-form-field>
            <div class="flex gap-2 items-center">
              <button mat-flat-button color="primary" type="submit" [disabled]="feeForm.invalid">Add</button>
              <button mat-stroked-button type="button" (click)="showForm=false">Cancel</button>
            </div>
          </form>
        </mat-card>
      }

      <!-- Fee Table -->
      <mat-card>
        <mat-card-content>
          @if (loading) { <div class="flex justify-center py-10"><mat-spinner /></div> }
          @else {
            <div class="flex gap-2 p-3 flex-wrap">
              @for (s of statusFilters; track s) {
                <mat-chip-option [selected]="activeStatus===s" (click)="activeStatus=s; filter()">{{s}}</mat-chip-option>
              }
            </div>
            <div class="overflow-x-auto">
              <table mat-table [dataSource]="filtered" class="w-full">
                <ng-container matColumnDef="player"><th mat-header-cell *matHeaderCellDef>Player</th><td mat-cell *matCellDef="let f">{{f.playerName}}</td></ng-container>
                <ng-container matColumnDef="type"><th mat-header-cell *matHeaderCellDef>Type</th><td mat-cell *matCellDef="let f">{{f.feeType}}</td></ng-container>
                <ng-container matColumnDef="amount"><th mat-header-cell *matHeaderCellDef>Amount</th><td mat-cell *matCellDef="let f">₹{{f.amount}}</td></ng-container>
                <ng-container matColumnDef="paid"><th mat-header-cell *matHeaderCellDef>Paid</th><td mat-cell *matCellDef="let f" class="text-green-600 font-medium">₹{{f.paidAmount}}</td></ng-container>
                <ng-container matColumnDef="balance"><th mat-header-cell *matHeaderCellDef>Balance</th><td mat-cell *matCellDef="let f" class="text-red-600 font-medium">₹{{f.balanceAmount}}</td></ng-container>
                <ng-container matColumnDef="status"><th mat-header-cell *matHeaderCellDef>Status</th>
                  <td mat-cell *matCellDef="let f"><mat-chip [ngClass]="statusClass(f.status)" class="text-xs">{{f.status}}</mat-chip></td></ng-container>
                <ng-container matColumnDef="due"><th mat-header-cell *matHeaderCellDef>Due</th><td mat-cell *matCellDef="let f">{{f.dueDate | date:'dd MMM'}}</td></ng-container>
                <ng-container matColumnDef="actions"><th mat-header-cell *matHeaderCellDef></th>
                  <td mat-cell *matCellDef="let f">
                    @if (auth.isManager() && f.status !== 'Paid') {
                      <button mat-icon-button color="primary" matTooltip="Record Payment" (click)="recordPayment(f)">
                        <mat-icon>payments</mat-icon>
                      </button>
                    }
                  </td>
                </ng-container>
                <tr mat-header-row *matHeaderRowDef="cols"></tr>
                <tr mat-row *matRowDef="let r; columns: cols" class="hover:bg-gray-50"></tr>
              </table>
            </div>
          }
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class FeesComponent implements OnInit {
  fees: Fee[] = []; filtered: Fee[] = []; summary: any;
  loading = true; showForm = false;
  activeStatus = 'All';
  statusFilters = ['All','Pending','Paid','Partial','Overdue'];
  feeTypes = ['Registration','Monthly','Tournament','Jersey','Travel','Other'];
  cols = ['player','type','amount','paid','balance','status','due','actions'];

  feeForm!: ReturnType<FormBuilder['group']>;

  constructor(private api: ApiService, public auth: AuthService, private fb: FormBuilder, private snack: MatSnackBar, private cdr: ChangeDetectorRef) {
    this.feeForm = this.fb.group({ playerId: [null as number | null, Validators.required], feeType: ['Monthly', Validators.required], amount: [null as number | null, Validators.required], dueDate: ['', Validators.required] });
  }

  ngOnInit() { this.loadFees(); this.api.getFeeSummary().subscribe(s => this.summary = s); }

  loadFees() { this.loading = true; this.api.getFees().subscribe({ next: f => { this.fees = f; this.filter(); this.loading = false; this.cdr.detectChanges(); }, error: () => { this.loading = false; this.cdr.detectChanges(); } }); }

  filter() { this.filtered = this.activeStatus === 'All' ? this.fees : this.fees.filter(f => f.status === this.activeStatus); }

  createFee() { this.api.createFee(this.feeForm.value).subscribe({ next: () => { this.snack.open('Fee added!', '', {duration: 2000}); this.showForm = false; this.loadFees(); }, error: () => this.snack.open('Error', 'Close', {duration: 3000}) }); }

  recordPayment(fee: Fee) {
    const amt = prompt(`Record payment for ${fee.playerName}\nBalance: ₹${fee.balanceAmount}\nEnter amount:`);
    if (!amt) return;
    this.api.recordPayment({ feeId: fee.id, paidAmount: Number(amt), paidDate: new Date().toISOString().split('T')[0] }).subscribe({ next: () => { this.snack.open('Payment recorded!', '', {duration: 2000}); this.loadFees(); }, error: () => this.snack.open('Error', 'Close', {duration: 3000}) });
  }

  statusClass(s: string) { return { 'bg-green-100 text-green-800': s==='Paid', 'bg-red-100 text-red-800': s==='Overdue', 'bg-yellow-100 text-yellow-800': s==='Partial', 'bg-gray-100': s==='Pending' }; }
}
