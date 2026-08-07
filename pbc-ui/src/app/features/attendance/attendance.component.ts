import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { ApiService } from '../../core/api.service';
import { AttendanceRecord } from '../../models/models';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatChipsModule,
    MatSnackBarModule, MatProgressSpinnerModule, MatTableModule],
  template: `
    <div class="space-y-4">
      <div class="flex justify-between items-center">
        <h1 class="text-2xl font-bold text-gray-800">Attendance</h1>
        <mat-form-field appearance="outline" class="w-44">
          <mat-label>Date</mat-label>
          <input matInput type="date" [(ngModel)]="selectedDate" (ngModelChange)="load()">
        </mat-form-field>
      </div>

      <!-- Summary -->
      @if (summary) {
        <div class="grid grid-cols-4 gap-3">
          <mat-card class="text-center p-3 border-t-4 border-green-500">
            <div class="text-2xl font-bold text-green-600">{{summary.present}}</div>
            <div class="text-xs text-gray-500">Present</div>
          </mat-card>
          <mat-card class="text-center p-3 border-t-4 border-red-500">
            <div class="text-2xl font-bold text-red-600">{{summary.absent}}</div>
            <div class="text-xs text-gray-500">Absent</div>
          </mat-card>
          <mat-card class="text-center p-3 border-t-4 border-yellow-500">
            <div class="text-2xl font-bold text-yellow-600">{{summary.late}}</div>
            <div class="text-xs text-gray-500">Late</div>
          </mat-card>
          <mat-card class="text-center p-3 border-t-4 border-blue-500">
            <div class="text-2xl font-bold text-blue-500">{{summary.attendancePercentage}}%</div>
            <div class="text-xs text-gray-500">% Present</div>
          </mat-card>
        </div>
      }

      <!-- Attendance Table -->
      <mat-card>
        <mat-card-header class="p-4">
          <mat-card-title>{{selectedDate}}</mat-card-title>
          <span class="flex-1"></span>
          <button mat-flat-button color="primary" (click)="saveAll()" [disabled]="saving">
            <mat-icon>save</mat-icon> {{saving ? 'Saving…' : 'Save All'}}
          </button>
        </mat-card-header>
        <mat-card-content>
          @if (loading) { <div class="flex justify-center py-10"><mat-spinner /></div> }
          @else {
            <div class="overflow-x-auto">
              <table mat-table [dataSource]="records" class="w-full">
                <ng-container matColumnDef="jersey">
                  <th mat-header-cell *matHeaderCellDef class="w-16">Jersey</th>
                  <td mat-cell *matCellDef="let r"><span class="bg-orange-500 text-white rounded-full px-2 py-0.5 text-xs font-bold">#{{r.jerseyNumber}}</span></td>
                </ng-container>
                <ng-container matColumnDef="name">
                  <th mat-header-cell *matHeaderCellDef>Player</th>
                  <td mat-cell *matCellDef="let r" class="font-medium">{{r.playerName}}</td>
                </ng-container>
                <ng-container matColumnDef="status">
                  <th mat-header-cell *matHeaderCellDef>Status</th>
                  <td mat-cell *matCellDef="let r; let i = index">
                    <mat-select [(ngModel)]="editRows[i].status" class="text-sm">
                      @for (s of statuses; track s) { <mat-option [value]="s">{{s}}</mat-option> }
                    </mat-select>
                  </td>
                </ng-container>
                <tr mat-header-row *matHeaderRowDef="cols"></tr>
                <tr mat-row *matRowDef="let row; columns: cols" class="hover:bg-gray-50"></tr>
              </table>
            </div>
          }
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class AttendanceComponent implements OnInit {
  records: AttendanceRecord[] = [];
  editRows: {playerId: number; status: string}[] = [];
  summary: any = null;
  selectedDate = new Date().toISOString().split('T')[0];
  loading = false; saving = false;
  statuses = ['Present','Absent','Late','Excused'];
  cols = ['jersey','name','status'];

  constructor(private api: ApiService, private snack: MatSnackBar, private cdr: ChangeDetectorRef) {}

  ngOnInit() { this.load(); }

  load() {
    this.loading = true;
    this.api.getAttendanceByDate(this.selectedDate).subscribe({ next: r => { this.records = r; this.editRows = r.map(x => ({playerId: x.playerId, status: x.status})); this.loading = false; this.cdr.detectChanges(); }, error: () => { this.loading = false; this.cdr.detectChanges(); } });
    this.api.getAttendanceSummary(this.selectedDate).subscribe(s => this.summary = s);
  }

  saveAll() {
    this.saving = true;
    const body = { date: this.selectedDate, entries: this.editRows.map(r => ({playerId: r.playerId, status: r.status})) };
    this.api.markAttendance(body).subscribe({ next: () => { this.snack.open('Attendance saved!', '', {duration: 2000}); this.saving = false; this.load(); }, error: () => { this.snack.open('Error saving', 'Close', {duration: 3000}); this.saving = false; } });
  }
}
