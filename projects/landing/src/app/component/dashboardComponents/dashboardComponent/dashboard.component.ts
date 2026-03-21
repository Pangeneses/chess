import { Component, AfterViewInit, DOCUMENT, inject, ElementRef, ChangeDetectorRef } from '@angular/core';
import { GradientPathComponent } from '@geia/component/visualComponents/gradientPathComponent/gradient.path.component';

import { environment } from '@geia/environments/environment';

@Component({
  selector: 'app-component-dashboard',
  imports: [GradientPathComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements AfterViewInit {
  LANDING_API = environment.endpoints.sapphire.baseV1 + '/landing';
  SAPPHIRE_REPO = environment.endpoints.landing.public;

  private doc = inject(DOCUMENT);

  wallpaperUrl = '';
  bannerUrl = '';
  iridiumUrl = '';

  private resizeTimeout: any;
  path = '';

  constructor(private cdr: ChangeDetectorRef) {
    this.wallpaperUrl = this.SAPPHIRE_REPO + '/DefaultWallpaper.webp';
    this.bannerUrl = this.SAPPHIRE_REPO + '/CelticBanner.webp';
    this.iridiumUrl = this.SAPPHIRE_REPO + '/Landing.webp';
  }

  ngAfterViewInit() {
    this.computePath();

    const observer = new ResizeObserver(() => {
      clearTimeout(this.resizeTimeout);
      this.resizeTimeout = setTimeout(() => {
        this.computePath();
        this.cdr.detectChanges();
      }, 100);
    });
    window.addEventListener('resize', () => {
      clearTimeout(this.resizeTimeout);
      this.resizeTimeout = setTimeout(() => {
        this.computePath();
        this.cdr.detectChanges();
      }, 100);
    });
  }

  private computePath() {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);

    const x0 = W * 0.13;
    const y0 = rem * 10.75;
    const x1 = x0 + W * 0.74;
    const y1 = H - rem * 10;

    this.path = `M ${x0} ${y0} L ${x1} ${y0} L ${x1} ${y1} L ${x0} ${y1} Z`;
  }

  machine() {
    this.doc.location.href = 'https://cobalt.pangeneses.com/machine/';
  }
}
