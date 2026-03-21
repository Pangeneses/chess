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
  SAPPHIRE_REPO = environment.endpoints.machine.public;

  private doc = inject(DOCUMENT);

  wallpaperUrl = '';

  pathFrame = '';
  pathPagesFrame = '';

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

    const x0 = W * 0.1;
    const y0 = rem * 7.5;
    const x1 = x0 + W * 0.8;
    const y1 = y0 + 0.77 * H;
    const x2 = x0 + W * 0.25;

    this.pathFrame = `M ${x0} ${y0} L ${x1} ${y0} L ${x1} ${y1} L ${x0} ${y1} Z`;
    this.pathPagesFrame = `M ${x0 + 0.5} ${y0 + 0.5} L ${x2} ${y0 + 0.5} L ${x2} ${y1 - 0.5} L ${x0 + 0.5} ${y1 - 0.5} Z`;
  }

  landing() {
    this.doc.location.href = 'https://cobalt.pangeneses.com/landing/landing';
  }
}