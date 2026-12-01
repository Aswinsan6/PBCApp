import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { describeError } from '../../core/http-error';
import { DocumentItem } from '../../models/models';

@Component({
  selector: 'app-documents',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatSnackBarModule, MatTooltipModule],
  template: `
    <div class="space-y-4">

      <!-- Header -->
      <div class="flex justify-between items-center flex-wrap gap-3">
        <h1 class="text-2xl font-bold text-gray-800">Documents</h1>
        @if (canManage) {
          <button mat-flat-button color="primary" (click)="showUpload = !showUpload">
            <mat-icon>upload_file</mat-icon> Upload Document
          </button>
        }
      </div>

      <!-- Upload form -->
      @if (showUpload && canManage) {
        <mat-card class="p-4">
          <h3 class="font-semibold mb-3 text-gray-700">Upload a document</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label class="col-span-full border-2 border-dashed rounded-lg p-4 text-center cursor-pointer text-gray-500 hover:bg-gray-50">
              <mat-icon>description</mat-icon>
              <div class="text-sm">{{ file ? file.name + ' (' + size(file.size) + ')' : 'Click to choose a file (PDF, Word, Excel, PowerPoint, text, image — max 10 MB)' }}</div>
              <input type="file" class="hidden" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.jpg,.jpeg,.png" (change)="onFileChosen($event)">
            </label>
            <div>
              <label class="block text-xs text-gray-500 mb-1">Title</label>
              <input class="w-full border rounded px-3 py-2 text-sm" [(ngModel)]="title" maxlength="200" placeholder="Defaults to the file name">
            </div>
            <div>
              <label class="block text-xs text-gray-500 mb-1">Category</label>
              <select class="w-full border rounded px-3 py-2 text-sm" [(ngModel)]="category">
                @for (c of categories; track c) { <option [value]="c">{{c}}</option> }
              </select>
            </div>
            <div class="col-span-full">
              <label class="block text-xs text-gray-500 mb-1">Description (optional)</label>
              <input class="w-full border rounded px-3 py-2 text-sm" [(ngModel)]="description" maxlength="500">
            </div>
            <div class="flex gap-2 items-center col-span-full">
              <button mat-flat-button color="primary" (click)="upload()" [disabled]="!file || uploading">
                <mat-icon>upload</mat-icon> {{ uploading ? 'Uploading...' : 'Upload' }}
              </button>
              <button mat-stroked-button type="button" (click)="cancelUpload()" [disabled]="uploading">Cancel</button>
            </div>
          </div>
        </mat-card>
      }

      <!-- Filters -->
      @if (documents.length > 0) {
        <div class="flex flex-wrap items-center gap-2">
          <input class="border rounded px-3 py-1.5 text-sm bg-white" style="min-width:200px" placeholder="Search documents..."
            [ngModel]="search" (ngModelChange)="search = $event">
          <select class="border rounded px-3 py-1.5 text-sm bg-white" [ngModel]="filterCategory" (ngModelChange)="filterCategory = $event">
            <option value="">All categories</option>
            @for (c of usedCategories; track c) { <option [value]="c">{{c}}</option> }
          </select>
          <span class="text-xs text-gray-400">{{filtered.length}} document(s)</span>
        </div>
      }

      <!-- List -->
      @if (loading) {
        <div class="flex justify-center py-10"><mat-spinner /></div>
      } @else if (filtered.length === 0) {
        <mat-card>
          <div class="text-center py-12 text-gray-400">
            <mat-icon style="font-size:48px;width:48px;height:48px">folder_open</mat-icon>
            <p class="mt-2">{{ documents.length ? 'No documents match your search.' : 'No documents yet.' + (canManage ? ' Click Upload Document to add one.' : '') }}</p>
          </div>
        </mat-card>
      } @else {
        <div class="space-y-2">
          @for (d of filtered; track d.id) {
            <mat-card class="p-3">
              <div class="flex items-center gap-3">
                <mat-icon [style.color]="iconColor(d.fileName)" style="font-size:32px;width:32px;height:32px;flex-shrink:0">{{icon(d.fileName)}}</mat-icon>
                <div class="flex-1 min-w-0">
                  <div class="font-semibold text-gray-800 truncate">{{d.title}}</div>
                  @if (d.description) { <div class="text-sm text-gray-500 truncate">{{d.description}}</div> }
                  <div class="text-xs text-gray-400 flex flex-wrap gap-x-3 gap-y-0.5 mt-0.5">
                    <span class="bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">{{d.category}}</span>
                    <span>{{d.fileName}} · {{size(d.sizeBytes)}}</span>
                    <span>{{d.uploadedAt | date:'dd MMM yyyy'}}{{ d.uploadedByName ? ' · ' + d.uploadedByName : '' }}</span>
                  </div>
                </div>
                <div class="flex gap-1 flex-shrink-0">
                  <button mat-icon-button color="primary" (click)="download(d)" matTooltip="Download" [disabled]="downloadingId === d.id">
                    <mat-icon>download</mat-icon>
                  </button>
                  @if (canManage) {
                    <button mat-icon-button color="warn" (click)="remove(d)" matTooltip="Delete">
                      <mat-icon>delete</mat-icon>
                    </button>
                  }
                </div>
              </div>
            </mat-card>
          }
        </div>
      }
    </div>
  `
})
export class DocumentsComponent implements OnInit {
  documents: DocumentItem[] = [];
  loading = true;
  showUpload = false;
  uploading = false;
  downloadingId: number | null = null;
  file: File | null = null;
  title = '';
  category = 'General';
  description = '';
  search = '';
  filterCategory = '';

  categories = ['General', 'Registration', 'Receipts', 'Rules', 'Certificates', 'Match Reports', 'Other'];

  constructor(
    private api: ApiService,
    public auth: AuthService,
    private snack: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {}

  get canManage(): boolean { return this.auth.isManager() || this.auth.isCoach(); }

  get usedCategories(): string[] {
    return [...new Set(this.documents.map(d => d.category))].sort();
  }

  get filtered(): DocumentItem[] {
    const q = this.search.trim().toLowerCase();
    return this.documents.filter(d =>
      (!this.filterCategory || d.category === this.filterCategory) &&
      (!q || d.title.toLowerCase().includes(q) || d.fileName.toLowerCase().includes(q) || (d.description ?? '').toLowerCase().includes(q)));
  }

  ngOnInit() { this.load(); }

  load() {
    this.loading = true;
    this.api.getDocuments().subscribe({
      next: d => { this.documents = d; this.loading = false; this.cdr.detectChanges(); },
      error: () => { this.loading = false; this.cdr.detectChanges(); }
    });
  }

  onFileChosen(event: Event) {
    const f = (event.target as HTMLInputElement).files?.[0] ?? null;
    this.file = f;
    if (f && !this.title) this.title = f.name.replace(/\.[^.]+$/, '');
  }

  cancelUpload() {
    this.showUpload = false;
    this.file = null; this.title = ''; this.description = ''; this.category = 'General';
  }

  upload() {
    if (!this.file || this.uploading) return;
    this.uploading = true;
    this.api.uploadDocument(this.file, this.title.trim(), this.category, this.description.trim()).subscribe({
      next: () => {
        this.uploading = false;
        this.snack.open('Document uploaded!', '', { duration: 2500 });
        this.cancelUpload();
        this.load();
      },
      error: err => {
        this.uploading = false;
        this.cdr.detectChanges();
        this.snack.open(describeError(err, 'Error uploading document'), 'Close', { duration: 10000 });
      }
    });
  }

  download(d: DocumentItem) {
    this.downloadingId = d.id;
    this.api.getDocumentFile(d.id).subscribe({
      next: blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = d.fileName;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        this.downloadingId = null;
        this.cdr.detectChanges();
      },
      error: () => {
        this.downloadingId = null;
        this.snack.open('Error downloading document', 'Close', { duration: 3000 });
        this.cdr.detectChanges();
      }
    });
  }

  remove(d: DocumentItem) {
    if (!confirm(`Delete "${d.title}"?`)) return;
    this.api.deleteDocument(d.id).subscribe({
      next: () => { this.snack.open('Document deleted', '', { duration: 2000 }); this.load(); },
      error: () => this.snack.open('Error deleting document', 'Close', { duration: 3000 })
    });
  }

  size(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' KB';
    return (bytes / 1024 / 1024).toFixed(1) + ' MB';
  }

  private ext(name: string): string { return (name.split('.').pop() ?? '').toLowerCase(); }

  icon(name: string): string {
    switch (this.ext(name)) {
      case 'pdf': return 'picture_as_pdf';
      case 'doc': case 'docx': case 'txt': return 'description';
      case 'xls': case 'xlsx': case 'csv': return 'table_chart';
      case 'ppt': case 'pptx': return 'slideshow';
      case 'jpg': case 'jpeg': case 'png': return 'image';
      default: return 'insert_drive_file';
    }
  }

  iconColor(name: string): string {
    switch (this.ext(name)) {
      case 'pdf': return '#dc2626';
      case 'doc': case 'docx': return '#2563eb';
      case 'xls': case 'xlsx': case 'csv': return '#16a34a';
      case 'ppt': case 'pptx': return '#ea580c';
      default: return '#6b7280';
    }
  }
}
