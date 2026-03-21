import { CommonModule } from '@angular/common';
import { Component, ChangeDetectorRef, inject, DOCUMENT } from '@angular/core';

import { GradientPathComponent } from '@geia/component/visualComponents/gradientPathComponent/gradient.path.component';
import { ListViewComponent } from '@geia/component/utilityComponents/listViewComponent/list.view.component';

import { environment } from '@geia/environments/environment';

import { ListViewNode, ListViewLeaf } from '@geia/types/listViewTypes/list.view.types';

@Component({
  selector: 'app-component-machine',
  imports: [CommonModule, GradientPathComponent, ListViewComponent],
  templateUrl: './machine.component.html',
  styleUrls: ['./machine.component.scss'],
})
export class MachineComponent {
  SAPPHIRE_REPO = environment.endpoints.machine.public;

  private doc = inject(DOCUMENT);

  wallpaperUrl = '';

  pathFrame = '';
  pathPagesFrame = '';
  pathPageFrame = '';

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

    this.pathFrame = `M ${x0} ${y0} L ${x1} ${y0} L ${x1} ${y1} L ${x0} ${y1} Z`;

    const x2 = x0 + W * 0.2;
    const offset = 12;

    this.pathPagesFrame = `M ${x0 + offset} ${y0 + offset} L ${x2} ${y0 + offset} L ${x2} ${y1 - offset} L ${x0 + offset} ${y1 - offset} Z`;

    this.pathPageFrame = `M ${x2 + offset} ${y0 + offset} L ${x1 - offset} ${y0 + offset} L ${x1 - offset} ${y1 - offset} L ${x2 + offset} ${y1 - offset} Z`;
  }

  landing() {
    this.doc.location.href = 'https://cobalt.pangeneses.com/landing/landing';
  }

  onLeafClick(leaf: ListViewLeaf) {

  }

  machineTree: ListViewNode[] = [
    {
      id: 'cat-001',
      label: 'Category001',
      children: [
        { id: 'page-001', label: 'Page001' },
        { id: 'page-002', label: 'Page002' },
      ],
    },
    {
      id: 'cat-002',
      label: 'Category002',
      children: [
        {
          id: 'cat-003',
          label: 'Category003',
          children: [{ id: 'page-003', label: 'Page003' }],
        },
      ],
    },
  ];
}
