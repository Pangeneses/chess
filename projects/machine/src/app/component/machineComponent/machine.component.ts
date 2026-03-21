import { CommonModule } from "@angular/common";
import { Component, ChangeDetectorRef, inject, DOCUMENT } from "@angular/core";

import { GradientPathComponent } from '@geia/component/visualComponents/gradientPathComponent/gradient.path.component';

import { environment } from '@geia/environments/environment';

@Component({
  selector: 'app-component-machine',
  imports: [CommonModule, GradientPathComponent],
  templateUrl: './machine.component.html',
  styleUrls: ['./machine.component.scss'],
})
export class MachineComponent {
  SAPPHIRE_REPO = environment.endpoints.landing.public;

  private doc = inject(DOCUMENT);

  wallpaperUrl = '';

  path = '';

  constructor(private cdr: ChangeDetectorRef) {
    this.wallpaperUrl = this.SAPPHIRE_REPO + '/Backdrop.webp';
  }

  ngAfterViewInit() {
    this.computePath();

    const observer = new ResizeObserver(() => {
      this.computePath();
      this.cdr.detectChanges();
    });
    window.addEventListener('resize', () => {
      this.computePath();
      this.cdr.detectChanges();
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