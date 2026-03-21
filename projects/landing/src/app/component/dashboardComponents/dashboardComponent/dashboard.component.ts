import { Component, AfterViewInit, DOCUMENT, Inject, ElementRef } from '@angular/core';
import {} from '@angular/core';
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

  wallpaperUrl = '';
  bannerUrl = '';
  iridiumUrl = '';

  private resizeTimeout: any;
  path = '';

  constructor(
    private el: ElementRef,
    @Inject(DOCUMENT) private doc: Document,
  ) {
    this.wallpaperUrl = this.SAPPHIRE_REPO + '/DefaultWallpaper.webp';
    this.bannerUrl = this.SAPPHIRE_REPO + '/CelticBanner.webp';
    this.iridiumUrl = this.SAPPHIRE_REPO + '/Landing.webp';
  }

  ngAfterViewInit() {
    this.computePath();
    const observer = new ResizeObserver(() => {
      clearTimeout(this.resizeTimeout);
      this.resizeTimeout = setTimeout(() => this.computePath(), 100);
    });
    observer.observe(this.el.nativeElement);
  }

  private computePath() {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);

    const x0 = W * 0.13;
    const y0 = rem * 10.5;
    const x1 = x0 + W * 0.74;
    const y1 = H - rem * 10; // calc(100% - 20rem) == H - 20rem, so y1 = y0 + (H - 20rem)

    this.path = `M ${x0} ${y0} L ${x1} ${y0} L ${x1} ${y1} L ${x0} ${y1} Z`;
  }

  machine() {
    this.doc.location.href = 'https://cobalt.pangeneses.com/machine/';
  }
}
