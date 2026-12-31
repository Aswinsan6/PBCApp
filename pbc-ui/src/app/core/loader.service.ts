import { Injectable, signal } from '@angular/core';

/** Tracks in-flight page navigations + API reads so the basketball loader can show. */
@Injectable({ providedIn: 'root' })
export class LoaderService {
  readonly visible = signal(false);
  private navigating = false;
  private pending = 0;
  private hideTimer: any;
  private shownAt = 0;

  navStart() { this.navigating = true; this.update(); }
  navEnd()   { this.navigating = false; this.update(); }
  reqStart() { this.pending++; this.update(); }
  reqEnd()   { this.pending = Math.max(0, this.pending - 1); this.update(); }

  private update() {
    const busy = this.navigating || this.pending > 0;
    clearTimeout(this.hideTimer);
    if (busy) {
      if (!this.visible()) { this.shownAt = Date.now(); this.visible.set(true); }
    } else if (this.visible()) {
      // keep it up briefly so it never flickers
      const wait = Math.max(0, 350 - (Date.now() - this.shownAt));
      this.hideTimer = setTimeout(() => this.visible.set(false), wait);
    }
  }
}
