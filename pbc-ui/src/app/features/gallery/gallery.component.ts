import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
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
import { GalleryPhoto, Tournament } from '../../models/models';

@Component({
  selector: 'app-gallery',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatSnackBarModule, MatTooltipModule],
  template: `
    <div class="space-y-4">

      <!-- Header -->
      <div class="flex justify-between items-center flex-wrap gap-3">
        <h1 class="text-2xl font-bold text-gray-800">Gallery</h1>
        @if (canManage) {
          <button mat-flat-button color="primary" (click)="showUpload = !showUpload">
            <mat-icon>add_a_photo</mat-icon> Upload Photos
          </button>
        }
      </div>

      <!-- Upload form -->
      @if (showUpload && canManage) {
        <mat-card class="p-4">
          <h3 class="font-semibold mb-3 text-gray-700">Upload photos</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label class="col-span-full border-2 border-dashed rounded-lg p-4 text-center cursor-pointer text-gray-500 hover:bg-gray-50">
              <mat-icon>cloud_upload</mat-icon>
              <div class="text-sm">
                {{ selectedFiles.length ? selectedFiles.length + ' photo(s) selected' : 'Click to choose one or more photos' }}
              </div>
              <input type="file" class="hidden" accept="image/*" multiple (change)="onFilesChosen($event)">
            </label>
            <div>
              <label class="block text-xs text-gray-500 mb-1">Caption (optional)</label>
              <input class="w-full border rounded px-3 py-2 text-sm" [(ngModel)]="caption" maxlength="200" placeholder="e.g. Team photo after the final">
            </div>
            <div>
              <label class="block text-xs text-gray-500 mb-1">Tournament (optional)</label>
              <select class="w-full border rounded px-3 py-2 text-sm" [(ngModel)]="uploadTournamentId">
                <option [ngValue]="null">— None —</option>
                @for (t of tournaments; track t.id) { <option [ngValue]="t.id">{{t.name}}</option> }
              </select>
            </div>
            <div class="flex gap-2 items-center col-span-full">
              <button mat-flat-button color="primary" (click)="upload()" [disabled]="!selectedFiles.length || uploading">
                <mat-icon>upload</mat-icon> {{ uploading ? 'Uploading...' : 'Upload' }}
              </button>
              <button mat-stroked-button type="button" (click)="cancelUpload()" [disabled]="uploading">Cancel</button>
            </div>
          </div>
        </mat-card>
      }

      <!-- Tournament filter -->
      @if (tournaments.length > 0) {
        <div class="flex items-center gap-2 flex-wrap">
          <span class="text-sm text-gray-500">Show:</span>
          <select class="border rounded px-3 py-1.5 text-sm bg-white" [ngModel]="filterTournamentId" (ngModelChange)="onFilter($event)">
            <option [ngValue]="null">All photos</option>
            @for (t of tournaments; track t.id) { <option [ngValue]="t.id">{{t.name}}</option> }
          </select>
          <span class="text-xs text-gray-400">{{photos.length}} photo(s)</span>
        </div>
      }

      <!-- Grid -->
      @if (loading) {
        <div class="flex justify-center py-10"><mat-spinner /></div>
      } @else if (photos.length === 0) {
        <mat-card>
          <div class="text-center py-12 text-gray-400">
            <mat-icon style="font-size:48px;width:48px;height:48px">photo_library</mat-icon>
            <p class="mt-2">No photos yet.{{ canManage ? ' Click Upload Photos to add some.' : '' }}</p>
          </div>
        </mat-card>
      } @else {
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          @for (p of photos; track p.id; let i = $index) {
            <mat-card class="overflow-hidden">
              <button type="button" class="block w-full bg-gray-100" style="aspect-ratio:1/1" (click)="open(i)">
                @if (urls[p.id]) {
                  <img [src]="urls[p.id]" [alt]="p.caption || p.fileName" class="w-full h-full object-cover">
                } @else {
                  <div class="w-full h-full flex items-center justify-center text-gray-300"><mat-spinner diameter="24" /></div>
                }
              </button>
              <div class="p-2">
                @if (p.caption) { <div class="text-sm font-medium text-gray-800 truncate" [matTooltip]="p.caption">{{p.caption}}</div> }
                <div class="flex items-center justify-between gap-1">
                  <div class="min-w-0">
                    @if (p.tournamentName) {
                      <span class="bg-purple-100 text-purple-800 text-xs px-2 py-0.5 rounded-full inline-block max-w-full truncate">{{p.tournamentName}}</span>
                    }
                    <div class="text-xs text-gray-400">{{p.uploadedAt | date:'dd MMM yyyy'}}</div>
                  </div>
                  @if (canManage) {
                    <button mat-icon-button color="warn" (click)="remove(p)" matTooltip="Delete photo">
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

    <!-- Lightbox -->
    @if (lightboxIndex !== null && photos[lightboxIndex]) {
      <div class="fixed inset-0 z-50 flex items-center justify-center" style="background:rgba(0,0,0,.9)" (click)="close()">
        <button mat-icon-button class="absolute top-3 right-3" style="color:white" (click)="close()"><mat-icon>close</mat-icon></button>
        @if (photos.length > 1) {
          <button mat-icon-button class="absolute left-2" style="color:white" (click)="step(-1); $event.stopPropagation()"><mat-icon>chevron_left</mat-icon></button>
          <button mat-icon-button class="absolute right-2" style="color:white" (click)="step(1); $event.stopPropagation()"><mat-icon>chevron_right</mat-icon></button>
        }
        <div class="max-w-full px-12 text-center" (click)="$event.stopPropagation()">
          @if (urls[photos[lightboxIndex].id]) {
            <img [src]="urls[photos[lightboxIndex].id]" [alt]="photos[lightboxIndex].caption || ''" style="max-height:80vh;max-width:100%;margin:0 auto;object-fit:contain">
          }
          <div class="mt-2 text-white text-sm">{{photos[lightboxIndex].caption}}</div>
          <div class="text-gray-400 text-xs">{{lightboxIndex + 1}} / {{photos.length}}</div>
        </div>
      </div>
    }
  `
})
export class GalleryComponent implements OnInit, OnDestroy {
  photos: GalleryPhoto[] = [];
  tournaments: Tournament[] = [];
  urls: Record<number, string> = {};
  loading = true;
  showUpload = false;
  uploading = false;
  selectedFiles: File[] = [];
  caption = '';
  uploadTournamentId: number | null = null;
  filterTournamentId: number | null = null;
  lightboxIndex: number | null = null;

  constructor(
    private api: ApiService,
    public auth: AuthService,
    private snack: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {}

  get canManage(): boolean { return this.auth.isManager() || this.auth.isCoach(); }

  ngOnInit() {
    this.api.getTournaments().subscribe({
      next: t => { this.tournaments = [...t].sort((a, b) => b.startDate.localeCompare(a.startDate)); this.cdr.detectChanges(); }
    });
    this.load();
  }

  ngOnDestroy() {
    Object.values(this.urls).forEach(u => URL.revokeObjectURL(u));
  }

  load() {
    this.loading = true;
    this.api.getGallery(this.filterTournamentId ?? undefined).subscribe({
      next: list => {
        this.photos = list;
        this.loading = false;
        this.cdr.detectChanges();
        list.forEach(p => this.loadImage(p.id));
      },
      error: () => { this.loading = false; this.cdr.detectChanges(); }
    });
  }

  private loadImage(id: number) {
    if (this.urls[id]) return;
    this.api.getGalleryFile(id).subscribe({
      next: blob => { this.urls[id] = URL.createObjectURL(blob); this.cdr.detectChanges(); },
      error: () => { /* leave the spinner; the photo may have been deleted */ }
    });
  }

  onFilter(id: number | null) {
    this.filterTournamentId = id;
    this.load();
  }

  onFilesChosen(event: Event) {
    const input = event.target as HTMLInputElement;
    this.selectedFiles = Array.from(input.files ?? []).filter(f => f.type.startsWith('image/'));
  }

  cancelUpload() {
    this.showUpload = false;
    this.selectedFiles = [];
    this.caption = '';
    this.uploadTournamentId = null;
  }

  /** Shrink big phone photos before upload (max 1600px, JPEG) so uploads are fast and storage stays small. */
  private async compress(file: File): Promise<File> {
    if (file.type === 'image/gif' || file.type === 'image/svg+xml') return file;
    try {
      const bmp = await createImageBitmap(file);
      const max = 1600;
      const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
      if (scale === 1 && file.size < 1.5 * 1024 * 1024) { bmp.close(); return file; }
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(bmp.width * scale);
      canvas.height = Math.round(bmp.height * scale);
      canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      bmp.close();
      const blob: Blob | null = await new Promise(res => canvas.toBlob(res, 'image/jpeg', 0.85));
      if (!blob || blob.size >= file.size) return file;
      return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
    } catch {
      return file;
    }
  }

  async upload() {
    if (this.uploading || !this.selectedFiles.length) return;
    this.uploading = true;
    this.cdr.detectChanges();
    const files = await Promise.all(this.selectedFiles.map(f => this.compress(f)));
    this.api.uploadGallery(files, this.caption.trim(), this.uploadTournamentId).subscribe({
      next: () => {
        this.uploading = false;
        this.snack.open(`${files.length} photo(s) uploaded!`, '', { duration: 2500 });
        this.cancelUpload();
        this.load();
      },
      error: err => {
        this.uploading = false;
        this.cdr.detectChanges();
        this.snack.open(describeError(err, 'Error uploading photos'), 'Close', { duration: 10000 });
      }
    });
  }

  remove(p: GalleryPhoto) {
    if (!confirm('Delete this photo?')) return;
    this.api.deleteGalleryPhoto(p.id).subscribe({
      next: () => {
        if (this.urls[p.id]) { URL.revokeObjectURL(this.urls[p.id]); delete this.urls[p.id]; }
        this.snack.open('Photo deleted', '', { duration: 2000 });
        this.load();
      },
      error: () => this.snack.open('Error deleting photo', 'Close', { duration: 3000 })
    });
  }

  open(i: number) { this.lightboxIndex = i; }
  close() { this.lightboxIndex = null; }
  step(d: number) {
    if (this.lightboxIndex === null) return;
    this.lightboxIndex = (this.lightboxIndex + d + this.photos.length) % this.photos.length;
  }
}
