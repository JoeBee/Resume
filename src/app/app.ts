import { Component, OnDestroy, OnInit, HostListener, signal } from '@angular/core';
import { RouterOutlet, RouterModule } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit, OnDestroy {
  protected title = 'Joe-Beyer-Resume';
  readonly showSplash = signal(true);
  readonly splashExiting = signal(false);

  private exitTimer: ReturnType<typeof setTimeout> | null = null;
  private hideTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit() {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const holdMs = prefersReducedMotion ? 450 : 2800;
    const fadeMs = prefersReducedMotion ? 200 : 1150;

    this.exitTimer = setTimeout(() => {
      this.splashExiting.set(true);
      this.hideTimer = setTimeout(() => {
        this.showSplash.set(false);
      }, fadeMs);
    }, holdMs);
  }

  dismissSplash() {
    if (!this.showSplash()) {
      return;
    }
    this.clearTimers();
    this.splashExiting.set(true);
    this.hideTimer = setTimeout(() => {
      this.showSplash.set(false);
    }, 350);
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    this.dismissSplash();
  }

  ngOnDestroy() {
    this.clearTimers();
  }

  private clearTimers() {
    if (this.exitTimer) {
      clearTimeout(this.exitTimer);
      this.exitTimer = null;
    }
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
  }
}
