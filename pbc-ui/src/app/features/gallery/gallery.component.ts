import { Component, OnInit, OnDestroy, ChangeDetectorRef, HostListener } from '@angular/core';
import { from, mergeMap, lastValueFrom, tap, catchError, EMPTY } from 'rxjs';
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
  styles: [`
    .lb { position: fixed; inset: 0; z-index: 2000; background: rgba(5,6,10,.96); display: flex; flex-direction: column; animation: lbin .18s ease; }
    @keyframes lbin { from { opacity: 0; } to { opacity: 1; } }
    .lb-top { position: absolute; top: 0; left: 0; right: 0; z-index: 3; display: flex; align-items: center; gap: 6px; padding: 10px 14px; color: #fff; font-size: 14px; background: linear-gradient(rgba(0,0,0,.6), transparent); }
    .sp { flex: 1; }
    .lb-btn { width: 42px; height: 42px; display: grid; place-items: center; border-radius: 50%; border: 0; cursor: pointer; background: rgba(255,255,255,.12); color: #fff; text-decoration: none; }
    .lb-btn:hover, .lb-nav:hover { background: rgba(249,115,22,.85); }
    .lb-nav { position: absolute; top: 50%; z-index: 3; transform: translateY(-50%); width: 48px; height: 48px; border-radius: 50%; border: 0; cursor: pointer; color: #fff; background: rgba(255,255,255,.14); display: grid; place-items: center; }
    .lb-nav.l { left: 14px; } .lb-nav.r { right: 14px; }
    .lb-stage { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 56px 12px 70px; }
    .lb-stage img { max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; border-radius: 6px; box-shadow: 0 10px 50px rgba(0,0,0,.6); }
    .lb-cap { position: absolute; left: 0; right: 0; bottom: 0; padding: 14px 20px 18px; text-align: center; color: #fff; background: linear-gradient(transparent, rgba(0,0,0,.7)); font-size: 14px; }
    .lb-cap span { display: block; font-size: 12px; color: #fdba74; margin-top: 2px; }
    @media (max-width: 640px) { .lb-nav { width: 40px; height: 40px; } .lb-nav.l { left: 6px; } .lb-nav.r { right: 6px; } }
  `],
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
                <mat-icon>upload</mat-icon> {{ uploading ? ('Uploading ' + progress + '%') : 'Upload' }}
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
    @if (lightboxIndex !== null && photos[lightboxIndex]; as _) {
      <div class="lb" (click)="close()" (touchstart)="touchStart($event)" (touchend)="touchEnd($event)">
        <div class="lb-top" (click)="$event.stopPropagation()">
          <span>{{lightboxIndex + 1}} / {{photos.length}}</span>
          <span class="sp"></span>
          @if (urls[photos[lightboxIndex].id]) {
            <a class="lb-btn" [href]="urls[photos[lightboxIndex].id]" [download]="photos[lightboxIndex].fileName" title="Download" (click)="$event.stopPropagation()"><mat-icon>download</mat-icon></a>
          }
          <button class="lb-btn" (click)="close()" title="Close (Esc)"><mat-icon>close</mat-icon></button>
        </div>
        @if (photos.length > 1) {
          <button class="lb-nav l" (click)="step(-1); $event.stopPropagation()" title="Previous"><mat-icon>chevron_left</mat-icon></button>
          <button class="lb-nav r" (click)="step(1); $event.stopPropagation()" title="Next"><mat-icon>chevron_right</mat-icon></button>
        }
        <div class="lb-stage" (click)="close()">
          @if (urls[photos[lightboxIndex].id]) {
            <img [src]="urls[photos[lightboxIndex].id]" [alt]="photos[lightboxIndex].caption || ''" (click)="$event.stopPropagation()">
          } @else { <mat-spinner diameter="40" /> }
        </div>
        <div class="lb-cap" (click)="$event.stopPropagation()">
          @if (photos[lightboxIndex].caption) { <b>{{photos[lightboxIndex].caption}}</b> }
          @if (photos[lightboxIndex].tournamentName) { <span>{{photos[lightboxIndex].tournamentName}}</span> }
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
  progress = 0;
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
        from(list).pipe(mergeMap(p => this.loadImage(p.id), 6)).subscribe();
      },
      error: () => { this.loading = false; this.cdr.detectChanges(); }
    });
  }

  private loadImage(id: number) {
    if (this.urls[id]) return from([null]);
    return this.api.getGalleryFile(id).pipe(
      tap(blob => { this.urls[id] = URL.createObjectURL(blob); this.cdr.detectChanges(); }),
      catchError(() => EMPTY));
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

  /** Shrink big phone photos before upload (max 1800px, JPEG) so uploads are fast and storage stays small. */
  private async compress(file: File): Promise<File> {
    if (file.type === 'image/gif' || file.type === 'image/svg+xml') return file;
    try {
      const max = 1800;
      let bmp = await createImageBitmap(file);
      const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
      if (scale === 1 && file.size < 1.2 * 1024 * 1024) { bmp.close(); return file; }
      const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d')!;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(bmp, 0, 0, w, h);
      bmp.close();
      const blob: Blob | null = await new Promise(res => canvas.toBlob(res, 'image/jpeg', 0.84));
      if (!blob || blob.size >= file.size) return file;
      return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
    } catch {
      return file;
    }
  }

  /** Compress in parallel, then upload small batches 3 at a time — much faster than one giant request. */
  async upload() {
    if (this.uploading || !this.selectedFiles.length) return;
    this.uploading = true; this.progress = 0;
    this.cdr.detectChanges();
    const total = this.selectedFiles.length;
    let done = 0;
    const bump = (n: number) => { done += n; this.progress = Math.min(100, Math.round(done * 100 / (total * 2))); this.cdr.detectChanges(); };
    try {
      const files: File[] = new Array(total);
      await lastValueFrom(from(this.selectedFiles.map((f, i) => ({ f, i }))).pipe(
        mergeMap(async ({ f, i }) => { files[i] = await this.compress(f); bump(1); }, 4)));
      const batches: File[][] = [];
      for (let i = 0; i < files.length; i += 4) batches.push(files.slice(i, i + 4));
      await lastValueFrom(from(batches).pipe(
        mergeMap(b => this.api.uploadGallery(b, this.caption.trim(), this.uploadTournamentId).pipe(tap(() => bump(b.length))), 3)),
        { defaultValue: null });
      this.uploading = false;
      this.snack.open(`${total} photo(s) uploaded!`, '', { duration: 2500 });
      this.cancelUpload();
      this.load();
    } catch (err) {
      this.uploading = false;
      this.cdr.detectChanges();
      this.snack.open(describeError(err, 'Error uploading photos'), 'Close', { duration: 10000 });
      this.load();
    }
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

  private tx = 0;
  touchStart(e: TouchEvent) { this.tx = e.changedTouches[0].clientX; }
  touchEnd(e: TouchEvent) { const d = e.changedTouches[0].clientX - this.tx; if (Math.abs(d) > 60) this.step(d < 0 ? 1 : -1); }
  @HostListener('document:keydown', ['$event'])
  onKey(e: KeyboardEvent) {
    if (this.lightboxIndex === null) return;
    if (e.key === 'Escape') this.close(); else if (e.key === 'ArrowRight') this.step(1); else if (e.key === 'ArrowLeft') this.step(-1);
  }

  open(i: number) { this.lightboxIndex = i; }
  close() { this.lightboxIndex = null; }
  step(d: number) {
    if (this.lightboxIndex === null) return;
    this.lightboxIndex = (this.lightboxIndex + d + this.photos.length) % this.photos.length;
  }
}
