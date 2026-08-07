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
import { Report } from '../../models/models';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatCardModule, MatTableModule,
    MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatSnackBarModule, MatProgressSpinnerModule],
  template: `
    <div class="space-y-4">
      <div class="flex justify-between items-center flex-wrap gap-3">
        <h1 class="text-2xl font-bold text-gray-800">Reports</h1>
      </div>

      <!-- Generate Report -->
      @if (auth.isManager()) {
        <mat-card class="p-4">
          <h3 class="font-semibold mb-3">Generate New Report</h3>
          <form [formGroup]="form" (ngSubmit)="generate()" class="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <mat-form-field appearance="outline">
              <mat-label>Report Type</mat-label>
              <mat-select formControlName="type">
                @for (t of reportTypes; track t) { <mat-option [value]="t">{{t}}</mat-option> }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline"><mat-label>From Date</mat-label><input matInput type="date" formControlName="fromDate"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>To Date</mat-label><input matInput type="date" formControlName="toDate"></mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Format</mat-label>
              <mat-select formControlName="format">
                <mat-option value="Excel">Excel</mat-option>
                <mat-option value="PDF">PDF</mat-option>
              </mat-select>
            </mat-form-field>
            <div class="col-span-full">
              <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || generating">
                <mat-icon>assessment</mat-icon> {{generating ? 'Generating…' : 'Generate'}}
              </button>
            </div>
          </form>
        </mat-card>
      }

      <!-- Reports List -->
      <mat-card>
        <mat-card-content>
          @if (loading) { <div class="flex justify-center py-10"><mat-spinner /></div> }
          @else {
            <div class="overflow-x-auto">
              <table mat-table [dataSource]="reports" class="w-full">
                <ng-container matColumnDef="title"><th mat-header-cell *matHeaderCellDef>Report</th><td mat-cell *matCellDef="let r">{{r.title}}</td></ng-container>
                <ng-container matColumnDef="type"><th mat-header-cell *matHeaderCellDef>Type</th><td mat-cell *matCellDef="let r"><span class="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded">{{r.type}}</span></td></ng-container>
                <ng-container matColumnDef="period"><th mat-header-cell *matHeaderCellDef>Period</th><td mat-cell *matCellDef="let r" class="text-sm text-gray-500">{{r.fromDate | date:'dd MMM'}} – {{r.toDate | date:'dd MMM yy'}}</td></ng-container>
                <ng-container matColumnDef="format"><th mat-header-cell *matHeaderCellDef>Format</th><td mat-cell *matCellDef="let r">{{r.format}}</td></ng-container>
                <ng-container matColumnDef="generated"><th mat-header-cell *matHeaderCellDef>Generated</th><td mat-cell *matCellDef="let r" class="text-xs text-gray-400">{{r.generatedAt | date:'dd MMM yyyy HH:mm'}}</td></ng-container>
                <ng-container matColumnDef="download"><th mat-header-cell *matHeaderCellDef></th>
                  <td mat-cell *matCellDef="let r">
                    <button mat-icon-button color="primary" (click)="download(r.id)" matTooltip="Download">
                      <mat-icon>download</mat-icon>
                    </button>
                  </td>
                </ng-container>
                <tr mat-header-row *matHeaderRowDef="cols"></tr>
                <tr mat-row *matRowDef="let r; columns: cols" class="hover:bg-gray-50"></tr>
              </table>
            </div>
            @if (reports.length === 0) {
              <div class="text-center py-10 text-gray-400">No reports generated yet</div>
            }
          }
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class ReportsComponent implements OnInit {
  reports: Report[] = [];
  loading = true; generating = false;
  cols = ['title','type','period','format','generated','download'];
  reportTypes = ['Financial','Attendance','Player','Tournament','Season'];

  form!: ReturnType<FormBuilder['group']>;

  constructor(private api: ApiService, public auth: AuthService, private fb: FormBuilder, private snack: MatSnackBar, private cdr: ChangeDetectorRef) {
    this.form = this.fb.group({
      type: ['Financial', Validators.required],
      fromDate: [new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0], Validators.required],
      toDate: [new Date().toISOString().split('T')[0], Validators.required],
      format: ['Excel', Validators.required]
    });
  }

  ngOnInit() { this.load(); }
  load() { this.loading = true; this.api.getReports().subscribe({ next: r => { this.reports = r; this.loading = false; this.cdr.detectChanges(); }, error: () => { this.loading = false; this.cdr.detectChanges(); } }); }

  generate() {
    this.generating = true;
    this.api.generateReport(this.form.value).subscribe({
      next: () => { this.snack.open('Report generated!', '', {duration: 2000}); this.generating = false; this.load(); },
      error: () => { this.snack.open('Error generating report', 'Close', {duration: 3000}); this.generating = false; }
    });
  }

  download(id: number) {
    this.api.downloadReport(id).subscribe(blob => {
      const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `report-${id}`; a.click(); URL.revokeObjectURL(url);
    });
  }
}
