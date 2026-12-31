import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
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
import { MatBadgeModule } from '@angular/material/badge';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Expense, Tournament } from '../../models/models';

@Component({
  selector: 'app-expenses',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatCardModule, MatTableModule,
    MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatSnackBarModule, MatProgressSpinnerModule, MatTooltipModule,
    MatChipsModule, MatBadgeModule],
  template: `
    <div class="space-y-4">

      <!-- Header -->
      <div class="flex justify-between items-center flex-wrap gap-3">
        <h1 class="text-2xl font-bold text-gray-800">Expenses</h1>
        <div class="flex gap-2">
          @if (auth.isPlayer()) {
            <button mat-flat-button color="warn" (click)="openClaimForm()">
              <mat-icon>receipt_long</mat-icon> Submit Claim
            </button>
          }
          @if (auth.isManager()) {
            <button mat-flat-button color="primary" (click)="openTournamentForm()">
              <mat-icon>add</mat-icon> Add Tournament
            </button>
          }
        </div>
      </div>

      <!-- Player Claim Info Banner -->
      @if (auth.isPlayer()) {
        <div class="bg-orange-50 border border-orange-200 rounded-lg p-4 flex gap-3 items-start">
          <mat-icon class="text-orange-500 mt-0.5">info</mat-icon>
          <div>
            <p class="font-semibold text-orange-800">Submit a reimbursement claim</p>
            <p class="text-sm text-orange-700">If you paid for something out-of-pocket, click <strong>Submit Claim</strong>. Your claim will be reviewed and approved by the manager.</p>
          </div>
        </div>
      }

      <!-- Add Tournament Form (Manager only) -->
      @if (showTournamentForm && auth.isManager()) {
        <mat-card class="p-4">
          <h3 class="font-semibold mb-3 text-gray-700">New Tournament</h3>
          <form [formGroup]="tournamentForm" (ngSubmit)="saveTournament()" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <mat-form-field appearance="outline" class="col-span-full sm:col-span-2">
              <mat-label>Tournament name *</mat-label>
              <input matInput formControlName="name">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Start date *</mat-label>
              <input matInput type="date" formControlName="startDate">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>End date *</mat-label>
              <input matInput type="date" formControlName="endDate">
            </mat-form-field>
            <mat-form-field appearance="outline" class="col-span-full sm:col-span-2">
              <mat-label>Venue</mat-label>
              <input matInput formControlName="venue">
            </mat-form-field>
            <div class="flex gap-2 items-center col-span-full">
              <button mat-flat-button color="primary" type="submit" [disabled]="tournamentForm.invalid">
                <mat-icon>save</mat-icon> Save Tournament
              </button>
              <button mat-stroked-button type="button" (click)="showTournamentForm=false">Cancel</button>
            </div>
          </form>
        </mat-card>
      }

      <!-- Add / Edit Form (Manager only) -->
      @if (showForm && auth.isManager()) {
        <mat-card class="p-4">
          <h3 class="font-semibold mb-3 text-gray-700">{{ editingId ? 'Edit Expense' : 'New Expense' }}</h3>
          <form [formGroup]="form" (ngSubmit)="submit()" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <mat-form-field appearance="outline" class="col-span-full sm:col-span-2">
              <mat-label>Description *</mat-label>
              <input matInput formControlName="description">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Tournament</mat-label>
              <mat-select formControlName="tournamentId">
                @for (t of tournaments; track t.id) { <mat-option [value]="t.id">{{t.name}}</mat-option> }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Category</mat-label>
              <mat-select formControlName="category">
                @for (c of categories; track c) { <mat-option [value]="c">{{c}}</mat-option> }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Amount (&#8377;) *</mat-label>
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

      <!-- Player Claim Form -->
      @if (showClaimForm && auth.isPlayer()) {
        <mat-card class="p-4 border-l-4 border-orange-400">
          <div class="flex items-center gap-2 mb-3">
            <mat-icon class="text-orange-500">receipt_long</mat-icon>
            <h3 class="font-semibold text-gray-700">Submit Expense Claim</h3>
          </div>
          <form [formGroup]="claimForm" (ngSubmit)="submitClaim()" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <mat-form-field appearance="outline" class="col-span-full sm:col-span-2">
              <mat-label>What did you pay for? *</mat-label>
              <input matInput formControlName="description" placeholder="e.g. Court booking fee, Travel to Chennai">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Tournament</mat-label>
              <mat-select formControlName="tournamentId">
                @for (t of tournaments; track t.id) { <mat-option [value]="t.id">{{t.name}}</mat-option> }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Category</mat-label>
              <mat-select formControlName="category">
                @for (c of categories; track c) { <mat-option [value]="c">{{c}}</mat-option> }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Amount Paid (&#8377;) *</mat-label>
              <input matInput type="number" formControlName="amount" placeholder="0">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Date Paid *</mat-label>
              <input matInput type="date" formControlName="date">
            </mat-form-field>
            <mat-form-field appearance="outline" class="col-span-full">
              <mat-label>Notes / Reason</mat-label>
              <textarea matInput formControlName="notes" rows="2" placeholder="Add any supporting details for this claim..."></textarea>
            </mat-form-field>
            <div class="flex gap-2 items-center col-span-full">
              <button mat-flat-button color="warn" type="submit" [disabled]="claimForm.invalid">
                <mat-icon>send</mat-icon> Submit Claim
              </button>
              <button mat-stroked-button type="button" (click)="cancelClaimForm()">Cancel</button>
            </div>
          </form>
        </mat-card>
      }

      <!-- Pending Claims Summary (Manager) -->
      @if (auth.isManager() && pendingClaimsCount > 0) {
        <div class="bg-yellow-50 border border-yellow-300 rounded-lg p-3 flex items-center gap-3">
          <mat-icon class="text-yellow-600">pending_actions</mat-icon>
          <span class="text-yellow-800 font-medium">{{pendingClaimsCount}} pending claim(s) waiting for your approval</span>
        </div>
      }

      <!-- Tabs: All / Claims only -->
      @if (auth.isManager()) {
        <div class="flex gap-2">
          <button mat-stroked-button [color]="activeTab === 'all' ? 'primary' : ''" (click)="setTab('all')">
            All Expenses ({{expenses.length}})
          </button>
          <button mat-stroked-button [color]="activeTab === 'claims' ? 'warn' : ''" (click)="setTab('claims')">
            Claims Only ({{claimsOnly.length}})
          </button>
        </div>
      }

      <!-- Expenses grid template (reused inside each tournament) -->
      <ng-template #grid let-rows>
              <table mat-table [dataSource]="rows" class="w-full min-w-[900px]">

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
                  <td mat-cell *matCellDef="let e">
                    <div class="font-medium">{{e.description}}</div>
                    @if (e.isPlayerClaim) {
                      <span class="text-xs text-orange-600 font-medium">&#128100; Player Claim</span>
                    }
                  </td>
                </ng-container>

                <!-- Notes -->
                <ng-container matColumnDef="notes">
                  <th mat-header-cell *matHeaderCellDef class="font-semibold">Notes</th>
                  <td mat-cell *matCellDef="let e" class="text-sm text-gray-500 max-w-xs">
                    @if (e.notes) {
                      <span [matTooltip]="e.notes" class="cursor-help">
                        {{e.notes.length > 40 ? e.notes.slice(0,40) + '...' : e.notes}}
                      </span>
                    } @else { <span class="text-gray-300">—</span> }
                  </td>
                </ng-container>

                <!-- Tournament -->
                <ng-container matColumnDef="tournament">
                  <th mat-header-cell *matHeaderCellDef class="font-semibold">Tournament</th>
                  <td mat-cell *matCellDef="let e" class="text-sm">
                    @if (e.tournamentName) {
                      <span class="bg-purple-100 text-purple-800 text-xs px-2 py-0.5 rounded-full">{{e.tournamentName}}</span>
                    } @else { <span class="text-gray-300">—</span> }
                  </td>
                </ng-container>

                <!-- Amount -->
                <ng-container matColumnDef="amount">
                  <th mat-header-cell *matHeaderCellDef class="font-semibold text-right">Amount</th>
                  <td mat-cell *matCellDef="let e" class="font-bold text-red-600 text-right whitespace-nowrap">
                    &#8377;{{e.amount | number:'1.0-0'}}
                  </td>
                </ng-container>

                <!-- Claim Status -->
                <ng-container matColumnDef="claimStatus">
                  <th mat-header-cell *matHeaderCellDef class="font-semibold">Status</th>
                  <td mat-cell *matCellDef="let e">
                    @if (e.isPlayerClaim) {
                      @if (e.claimStatus === 'Pending') {
                        <span class="bg-yellow-100 text-yellow-800 text-xs px-2 py-0.5 rounded-full font-medium">&#9200; Pending</span>
                      } @else if (e.claimStatus === 'Approved') {
                        <span class="bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded-full font-medium">&#10003; Approved</span>
                      } @else if (e.claimStatus === 'Rejected') {
                        <span class="bg-red-100 text-red-800 text-xs px-2 py-0.5 rounded-full font-medium">&#10007; Rejected</span>
                      }
                      @if (e.claimNotes) {
                        <div class="text-xs text-gray-500 mt-0.5" [matTooltip]="e.claimNotes">
                          {{e.claimNotes.length > 25 ? e.claimNotes.slice(0,25) + '...' : e.claimNotes}}
                        </div>
                      }
                    } @else {
                      <span class="text-gray-300 text-xs">—</span>
                    }
                  </td>
                </ng-container>

                <!-- Added By -->
                <ng-container matColumnDef="createdBy">
                  <th mat-header-cell *matHeaderCellDef class="font-semibold">Added By</th>
                  <td mat-cell *matCellDef="let e" class="text-xs text-gray-500">
                    <div>{{e.createdByName || '—'}}</div>
                    <div class="text-gray-400">{{e.createdAt | date:'dd MMM yy, h:mm a'}}</div>
                  </td>
                </ng-container>

                <!-- Bill -->
                <ng-container matColumnDef="bill">
                  <th mat-header-cell *matHeaderCellDef class="font-semibold">Bills</th>
                  <td mat-cell *matCellDef="let e">
                    <div class="flex flex-col gap-0.5">
                      <!-- Existing legacy single bill -->
                      @if (e.billUrl && (!e.billUrls || e.billUrls.length === 0)) {
                        <a [href]="e.billUrl" target="_blank" mat-icon-button matTooltip="View Bill">
                          <mat-icon class="text-green-600" style="font-size:18px">receipt</mat-icon>
                        </a>
                      }
                      <!-- Multiple bills -->
                      @for (url of (e.billUrls || []); track url; let i = $index) {
                        <a [href]="url" target="_blank" class="flex items-center gap-1 text-green-700 hover:underline text-xs"
                          matTooltip="View Bill {{i+1}}">
                          <mat-icon style="font-size:16px;width:16px;height:16px">receipt</mat-icon>
                          Bill {{i+1}}
                        </a>
                      }
                      <!-- Upload button for managers and players -->
                      @if (auth.isManager() || auth.isPlayer()) {
                        <label class="cursor-pointer text-blue-500 flex items-center gap-0.5 text-xs mt-0.5"
                          matTooltip="Upload Bill(s)">
                          <mat-icon style="font-size:16px;width:16px;height:16px">upload</mat-icon>
                          <span>Add</span>
                          <input type="file" class="hidden" multiple (change)="uploadBills(e.id, $event)">
                        </label>
                      }
                    </div>
                  </td>
                </ng-container>

                <!-- Actions -->
                <ng-container matColumnDef="actions">
                  <th mat-header-cell *matHeaderCellDef></th>
                  <td mat-cell *matCellDef="let e">
                    <div class="flex gap-1">
                      @if (auth.isManager()) {
                        <button mat-icon-button color="accent" (click)="editExpense(e)" matTooltip="Edit">
                          <mat-icon>edit</mat-icon>
                        </button>
                        <button mat-icon-button color="warn" (click)="deleteExpense(e)" matTooltip="Delete">
                          <mat-icon>delete</mat-icon>
                        </button>
                      }
                      @if (auth.isManager() && e.isPlayerClaim && e.claimStatus === 'Pending') {
                        <button mat-icon-button (click)="approveClaim(e.id)" matTooltip="Approve Claim"
                          style="color:#16a34a">
                          <mat-icon>check_circle</mat-icon>
                        </button>
                        <button mat-icon-button color="warn" (click)="rejectClaim(e.id)" matTooltip="Reject Claim">
                          <mat-icon>cancel</mat-icon>
                        </button>
                      }
                      @if (auth.isManager() && e.isPlayerClaim && e.claimStatus !== 'Pending') {
                        <button mat-icon-button (click)="resetClaim(e.id)" matTooltip="Reset to Pending" style="color:#ca8a04">
                          <mat-icon>restart_alt</mat-icon>
                        </button>
                      }
                    </div>
                  </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="cols"></tr>
                <tr mat-row *matRowDef="let r; columns: cols"
                  [class.bg-yellow-50]="r.isPlayerClaim && r.claimStatus === 'Pending'"
                  [class.bg-green-50]="r.isPlayerClaim && r.claimStatus === 'Approved'"
                  [class.bg-red-50]="r.isPlayerClaim && r.claimStatus === 'Rejected'"
                  class="hover:opacity-90 transition-colors"></tr>
              </table>
      </ng-template>

      <!-- Tournament by tournament: names first, click to open that tournament's grid -->
      @if (loading) {
        <div class="flex justify-center py-10"><mat-spinner /></div>
      } @else if (groups.length === 0) {
        <mat-card>
          <div class="text-center py-12 text-gray-400">
            <mat-icon style="font-size:48px;width:48px;height:48px">receipt_long</mat-icon>
            <p class="mt-2">{{ auth.isPlayer() ? 'No expenses yet. Submit a claim if you paid out-of-pocket.' : 'No expenses recorded yet.' }}</p>
          </div>
        </mat-card>
      } @else {
        @for (g of groups; track g.key) {
          <mat-card>
            <button type="button" (click)="toggle(g.key)"
              class="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-gray-50">
              <div class="flex items-center gap-2">
                <mat-icon class="text-purple-600">{{ expandedKey === g.key ? 'expand_less' : 'expand_more' }}</mat-icon>
                <span class="text-lg font-semibold text-gray-800">{{g.name}}</span>
                <span class="text-xs text-gray-500">{{g.rows.length}} record(s)</span>
              </div>
              <span class="font-bold text-red-600">&#8377;{{g.total | number:'1.0-0'}}</span>
            </button>
            @if (expandedKey === g.key) {
              <div class="border-t">
                @if (auth.isManager() && g.key === 'none' && g.rows.length > 0) {
                  <div class="flex flex-wrap items-center gap-3 px-4 pt-3 justify-end">
                    <span class="text-sm text-gray-600">Move all {{g.rows.length}} record(s) to:</span>
                    <select class="border rounded px-2 py-1 text-sm" [(ngModel)]="moveTargetId">
                      @for (t of tournaments; track t.id) { <option [ngValue]="t.id">{{t.name}}</option> }
                    </select>
                    <button mat-flat-button color="primary" [disabled]="moving || !moveTargetId" (click)="moveAllUnassigned(g.rows)">
                      <mat-icon>drive_file_move</mat-icon> {{ moving ? 'Moving...' : 'Move' }}
                    </button>
                  </div>
                }
                @if (auth.isManager() && g.key !== 'none') {
                  <div class="flex justify-end px-4 pt-3">
                    <button mat-flat-button color="primary" (click)="openAddForm(+g.key)">
                      <mat-icon>add</mat-icon> Add Expense
                    </button>
                  </div>
                }
                @if (g.rows.length === 0) {
                  <p class="text-center py-6 text-gray-400">No expenses for this tournament yet.</p>
                } @else {
                  <div class="overflow-x-auto">
                    <ng-container *ngTemplateOutlet="grid; context: { $implicit: g.rows }"></ng-container>
                  </div>
                  <div class="flex justify-between items-center px-4 py-3 bg-gray-50 border-t rounded-b font-semibold text-gray-800">
                    <span class="text-sm text-gray-500">{{g.rows.length}} record(s)</span>
                    <span class="text-lg">Total: <span class="text-red-600">&#8377;{{g.total | number:'1.0-0'}}</span></span>
                  </div>
                }
              </div>
            }
          </mat-card>
        }
        <div class="flex justify-end px-2 font-semibold text-gray-800">
          Grand total: <span class="text-red-600 ml-2">&#8377;{{tableTotal | number:'1.0-0'}}</span>
        </div>
      }
    </div>

    <!-- Reject Claim Dialog (inline) -->
    @if (showRejectPanel) {
      <div class="fixed inset-0 bg-black/40 flex items-center justify-center z-50" (click)="showRejectPanel=false">
        <mat-card class="p-6 w-96 max-w-full" (click)="$event.stopPropagation()">
          <h3 class="font-bold text-lg mb-3 text-red-700">Reject Claim</h3>
          <mat-form-field appearance="outline" class="w-full">
            <mat-label>Reason for rejection</mat-label>
            <textarea matInput [(ngModel)]="rejectNote" rows="3"></textarea>
          </mat-form-field>
          <div class="flex gap-2 mt-2 justify-end">
            <button mat-stroked-button (click)="showRejectPanel=false">Cancel</button>
            <button mat-flat-button color="warn" (click)="confirmReject()">Reject</button>
          </div>
        </mat-card>
      </div>
    }
  `
})
export class ExpensesComponent implements OnInit {
  expenses: Expense[] = [];
  loading = true;
  showForm = false;
  showClaimForm = false;
  showRejectPanel = false;
  editingId: number | null = null;
  rejectingId: number | null = null;
  rejectNote = '';
  activeTab: 'all' | 'claims' = 'all';
  expandedKey: string | null = null;
  showTournamentForm = false;
  tournamentForm!: ReturnType<FormBuilder['group']>;
  tournaments: Tournament[] = [];

  categories = ['CourtRent','Travel','Food','Hotel','Jersey','Basketballs','Referee','Medical','Miscellaneous'];

  get cols(): string[] {
    return ['date','category','desc','notes','tournament','amount','claimStatus','createdBy','bill','actions'];
  }

  get claimsOnly(): Expense[] {
    return this.expenses.filter(e => e.isPlayerClaim);
  }

  /** One entry per tournament (newest first), then "No tournament". Rebuilt by rebuild(). */
  groups: { key: string; name: string; rows: Expense[]; total: number }[] = [];

  tournamentKey(e: Expense): string {
    if (e.tournamentId != null) return String(e.tournamentId);
    // older API versions only send the name: match it to a known tournament
    if (e.tournamentName) {
      const t = this.tournaments.find(x => x.name === e.tournamentName);
      if (t) return String(t.id);
    }
    return 'none';
  }

  rebuild() {
    const source = this.activeTab === 'claims' ? this.claimsOnly : this.expenses;
    const groups = this.tournaments.map(t => ({
      key: String(t.id), name: t.name,
      rows: source.filter(e => this.tournamentKey(e) === String(t.id)), total: 0
    }));
    const known = new Set(groups.map(g => g.key));
    // expenses whose tournament isn't in the list (or has none)
    const others = source.filter(e => !known.has(this.tournamentKey(e)));
    const extra = new Map<string, { key: string; name: string; rows: Expense[]; total: number }>();
    for (const e of others) {
      const key = this.tournamentKey(e);
      const g = extra.get(key) ?? { key, name: key === 'none' ? 'No tournament' : (e.tournamentName ?? 'Other tournament'), rows: [], total: 0 };
      g.rows.push(e);
      extra.set(key, g);
    }
    const all = [...groups, ...extra.values()];
    for (const g of all) g.total = g.rows.reduce((s, e) => s + e.amount, 0);
    this.groups = all;
  }

  moveTargetId: number | null = null;
  moving = false;

  moveAllUnassigned(rows: Expense[]) {
    const target = this.tournaments.find(t => t.id === this.moveTargetId);
    if (!target || rows.length === 0) return;
    if (!confirm(`Move ${rows.length} expense(s) to "${target.name}"?`)) return;
    this.moving = true;
    const calls = rows.map(e => this.api.updateExpense(e.id, {
      description: e.description,
      category: e.category,
      amount: e.amount,
      date: e.date.slice(0, 10),
      notes: e.notes ?? '',
      tournamentId: target.id
    }));
    forkJoin(calls).subscribe({
      next: () => {
        this.moving = false;
        this.snack.open(`${rows.length} expense(s) moved to ${target.name}`, '', { duration: 3000 });
        this.expandedKey = String(target.id);
        this.load();
      },
      error: () => {
        this.moving = false;
        this.snack.open('Some expenses could not be moved', 'Close', { duration: 4000 });
        this.load();
      }
    });
  }

  toggle(key: string) {
    this.expandedKey = this.expandedKey === key ? null : key;
  }

  setTab(tab: 'all' | 'claims') {
    this.activeTab = tab;
    this.rebuild();
  }

  get pendingClaimsCount(): number {
    return this.expenses.filter(e => e.isPlayerClaim && e.claimStatus === 'Pending').length;
  }

  get tableTotal(): number {
    return this.groups.reduce((s, g) => s + g.total, 0);
  }

  form!: ReturnType<FormBuilder['group']>;
  claimForm!: ReturnType<FormBuilder['group']>;

  constructor(
    private api: ApiService,
    public auth: AuthService,
    private fb: FormBuilder,
    private snack: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {
    this.tournamentForm = this.fb.group({
      name: ['', Validators.required],
      venue: [''],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required]
    });
    this.form = this.fb.group({
      description: ['', Validators.required],
      tournamentId: [null as number | null, Validators.required],
      category: ['Miscellaneous'],
      amount: [null as number | null, Validators.required],
      date: [new Date().toISOString().split('T')[0], Validators.required],
      notes: ['']
    });
    this.claimForm = this.fb.group({
      description: ['', Validators.required],
      tournamentId: [null as number | null, Validators.required],
      category: ['Miscellaneous'],
      amount: [null as number | null, [Validators.required, Validators.min(1)]],
      date: [new Date().toISOString().split('T')[0], Validators.required],
      notes: ['']
    });
  }

  ngOnInit() {
    this.load();
    this.api.getTournaments().subscribe({
      next: t => {
        // newest first so the latest tournament is the easiest to pick
        this.tournaments = [...t].sort((a, b) => b.startDate.localeCompare(a.startDate));
        this.moveTargetId = this.tournaments.find(x => /freedom trophy/i.test(x.name))?.id ?? this.tournaments[0]?.id ?? null;
        this.rebuild();
        this.cdr.detectChanges();
      }
    });
  }

  load() {
    this.loading = true;
    this.api.getExpenses().subscribe({
      next: e => { this.expenses = e; this.rebuild(); this.loading = false; this.cdr.detectChanges(); },
      error: () => { this.loading = false; this.cdr.detectChanges(); }
    });
  }

  openTournamentForm() {
    this.tournamentForm.reset({ name: '', venue: '', startDate: new Date().toISOString().split('T')[0], endDate: new Date().toISOString().split('T')[0] });
    this.showTournamentForm = true;
    this.showForm = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  saveTournament() {
    this.api.createTournament(this.tournamentForm.value).subscribe({
      next: t => {
        this.snack.open('Tournament added!', '', { duration: 2000 });
        this.showTournamentForm = false;
        this.api.getTournaments().subscribe(list => {
          this.tournaments = [...list].sort((a, b) => b.startDate.localeCompare(a.startDate));
          this.expandedKey = String(t.id);
          this.rebuild();
          this.cdr.detectChanges();
        });
      },
      error: () => this.snack.open('Error adding tournament', 'Close', { duration: 3000 })
    });
  }

  openAddForm(tournamentId?: number) {
    this.editingId = null;
    // default to the tournament currently being viewed (or the latest one)
    this.form.reset({ category: 'Miscellaneous', tournamentId: tournamentId ?? null, date: new Date().toISOString().split('T')[0] });
    this.showForm = true;
    this.showTournamentForm = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.showClaimForm = false;
  }

  openClaimForm() {
    this.claimForm.reset({ category: 'Miscellaneous', date: new Date().toISOString().split('T')[0] });
    this.showClaimForm = true;
    this.showForm = false;
  }

  editExpense(e: Expense) {
    this.editingId = e.id;
    this.form.setValue({
      description: e.description,
      tournamentId: this.tournamentKey(e) === 'none' ? null : Number(this.tournamentKey(e)),
      category: e.category,
      amount: e.amount,
      date: e.date.slice(0, 10),
      notes: e.notes ?? ''
    });
    this.showForm = true;
    this.showClaimForm = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelForm() {
    this.showForm = false;
    this.editingId = null;
  }

  cancelClaimForm() {
    this.showClaimForm = false;
    this.claimForm.reset({ category: 'Miscellaneous', date: new Date().toISOString().split('T')[0] });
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

  submitClaim() {
    this.api.claimExpense(this.claimForm.value).subscribe({
      next: () => {
        this.snack.open('Claim submitted! The manager will review it.', '', {duration: 3000});
        this.cancelClaimForm();
        this.load();
      },
      error: () => this.snack.open('Error submitting claim', 'Close', {duration: 3000})
    });
  }

  approveClaim(id: number) {
    this.api.updateClaimStatus(id, { status: 'Approved', claimNotes: '' }).subscribe({
      next: () => { this.snack.open('Claim approved!', '', {duration: 2000}); this.load(); },
      error: () => this.snack.open('Error approving claim', 'Close', {duration: 3000})
    });
  }

  rejectClaim(id: number) {
    this.rejectingId = id;
    this.rejectNote = '';
    this.showRejectPanel = true;
  }

  confirmReject() {
    if (!this.rejectingId) return;
    this.api.updateClaimStatus(this.rejectingId, { status: 'Rejected', claimNotes: this.rejectNote }).subscribe({
      next: () => {
        this.snack.open('Claim rejected.', '', {duration: 2000});
        this.showRejectPanel = false;
        this.rejectingId = null;
        this.load();
      },
      error: () => this.snack.open('Error rejecting claim', 'Close', {duration: 3000})
    });
  }

  deleteExpense(e: Expense) {
    if (!confirm(`Delete "${e.description}" (₹${e.amount})? This cannot be undone.`)) return;
    this.api.deleteExpense(e.id).subscribe({
      next: () => { this.snack.open('Expense deleted.', '', {duration: 2000}); this.load(); },
      error: err => this.snack.open(err?.error?.message ?? 'Could not delete', 'Close', {duration: 3000})
    });
  }

  resetClaim(id: number) {
    this.api.updateClaimStatus(id, { status: 'Pending', claimNotes: '' }).subscribe({
      next: () => { this.snack.open('Claim reset to Pending.', '', {duration: 2000}); this.load(); },
      error: () => this.snack.open('Error', 'Close', {duration: 3000})
    });
  }

  uploadBills(id: number, event: Event) {
    const files = (event.target as HTMLInputElement).files;
    if (!files || files.length === 0) return;
    const uploads = Array.from(files).map(file => this.api.uploadBill(id, file));
    let completed = 0;
    uploads.forEach(obs => obs.subscribe({
      next: () => {
        completed++;
        if (completed === uploads.length) {
          this.snack.open(`${uploads.length} bill(s) uploaded!`, '', { duration: 2000 });
          this.load();
        }
      },
      error: () => this.snack.open('Error uploading bill', 'Close', { duration: 3000 })
    }));
  }
}
