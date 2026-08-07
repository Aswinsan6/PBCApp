import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../core/api.service';

@Component({
  selector: 'app-player-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatButtonModule, MatIconModule,
    MatDatepickerModule, MatNativeDateModule, MatSnackBarModule],
  template: `
    <div class="max-w-2xl mx-auto space-y-4">
      <div class="flex items-center gap-3">
        <button mat-icon-button (click)="router.navigate(['/players'])"><mat-icon>arrow_back</mat-icon></button>
        <h1 class="text-2xl font-bold text-gray-800">{{isEdit ? 'Edit Player' : 'Add New Player'}}</h1>
      </div>

      <mat-card>
        <mat-card-content class="p-6">
          <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <mat-form-field appearance="outline" class="col-span-full">
                <mat-label>Full Name *</mat-label>
                <input matInput formControlName="fullName">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Jersey Number *</mat-label>
                <input matInput type="number" formControlName="jerseyNumber">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Date of Birth *</mat-label>
                <input matInput [matDatepicker]="dp" formControlName="dateOfBirth">
                <mat-datepicker-toggle matSuffix [for]="dp" />
                <mat-datepicker #dp />
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Position *</mat-label>
                <mat-select formControlName="position">
                  @for (p of positions; track p.value) { <mat-option [value]="p.value">{{p.label}}</mat-option> }
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Blood Group</mat-label>
                <mat-select formControlName="bloodGroup">
                  @for (bg of bloodGroups; track bg) { <mat-option [value]="bg">{{bg}}</mat-option> }
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Height (e.g. 6'2")</mat-label>
                <input matInput formControlName="height">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Weight (e.g. 75kg)</mat-label>
                <input matInput formControlName="weight">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Mobile *</mat-label>
                <input matInput formControlName="mobile">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Parent Contact</mat-label>
                <input matInput formControlName="parentContact">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Emergency Contact</mat-label>
                <input matInput formControlName="emergencyContact">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Jersey Size</mat-label>
                <mat-select formControlName="jerseySize">
                  @for (s of sizes; track s) { <mat-option [value]="s">{{s}}</mat-option> }
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Status</mat-label>
                <mat-select formControlName="status">
                  @for (s of statuses; track s) { <mat-option [value]="s">{{s}}</mat-option> }
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline" class="col-span-full">
                <mat-label>Address</mat-label>
                <textarea matInput formControlName="address" rows="2"></textarea>
              </mat-form-field>

              <mat-form-field appearance="outline" class="col-span-full">
                <mat-label>Medical Notes</mat-label>
                <textarea matInput formControlName="medicalNotes" rows="2"></textarea>
              </mat-form-field>
            </div>

            <div class="flex gap-3 pt-2">
              <button mat-flat-button color="primary" type="submit" [disabled]="loading || form.invalid">
                {{loading ? 'Saving…' : (isEdit ? 'Update Player' : 'Add Player')}}
              </button>
              <button mat-stroked-button type="button" (click)="router.navigate(['/players'])">Cancel</button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class PlayerFormComponent implements OnInit {
  isEdit = false;
  loading = false;
  playerId?: number;

  positions = [
    {value: 'PointGuard', label: 'Point Guard'}, {value: 'ShootingGuard', label: 'Shooting Guard'},
    {value: 'SmallForward', label: 'Small Forward'}, {value: 'PowerForward', label: 'Power Forward'},
    {value: 'Center', label: 'Center'}
  ];
  bloodGroups = ['APos','ANeg','BPos','BNeg','ABPos','ABNeg','OPos','ONeg'];
  sizes = ['XS','S','M','L','XL','XXL'];
  statuses = ['Active','Inactive','Injured','Suspended'];

  form!: ReturnType<FormBuilder['group']>;

  constructor(private fb: FormBuilder, private api: ApiService,
    public router: Router, private route: ActivatedRoute, private snack: MatSnackBar) {
    this.form = this.fb.group({
      fullName: ['', Validators.required],
      jerseyNumber: [null as number | null, Validators.required],
      dateOfBirth: [null as string | null, Validators.required],
      position: ['PointGuard', Validators.required],
      bloodGroup: ['OPos'],
      height: [''], weight: [''],
      mobile: ['', Validators.required],
      parentContact: [''], emergencyContact: [''],
      address: [''], medicalNotes: [''],
      jerseySize: ['M'], status: ['Active'],
      joiningDate: [new Date().toISOString().split('T')[0]]
    });
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true; this.playerId = Number(id);
      this.api.getPlayer(this.playerId).subscribe(p => this.form.patchValue({ fullName: p.fullName, jerseyNumber: p.jerseyNumber, dateOfBirth: p.dateOfBirth, position: p.position, bloodGroup: p.bloodGroup, height: p.height, weight: p.weight, mobile: p.mobile, parentContact: p.parentContact, emergencyContact: p.emergencyContact, address: p.address, medicalNotes: p.medicalNotes, jerseySize: p.jerseySize, status: p.status, joiningDate: p.joiningDate }));
    }
  }

  submit() {
    if (this.form.invalid) return;
    this.loading = true;
    const data = this.form.value;
    const obs = this.isEdit ? this.api.updatePlayer(this.playerId!, data) : this.api.createPlayer(data);
    obs.subscribe({
      next: p => { this.snack.open('Player saved!', '', { duration: 2000 }); this.router.navigate(['/players', p.id]); },
      error: () => { this.snack.open('Error saving player', 'Close', { duration: 3000 }); this.loading = false; }
    });
  }
}
