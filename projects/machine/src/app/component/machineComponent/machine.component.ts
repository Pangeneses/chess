import { CommonModule } from '@angular/common';
import { Component, ChangeDetectorRef, inject, DOCUMENT } from '@angular/core';

import { GradientPathComponent } from '@geia/component/visualComponents/gradientPathComponent/gradient.path.component';
import { ListViewComponent } from '@geia/component/utilityComponents/listViewComponent/list.view.component';

import { environment } from '@geia/environments/environment';

import { ListViewNode, ListViewLeaf } from '@geia/types/listViewTypes/list.view.types';

type coord = {
  top: number;
  left: number;
  bottom: number;
  right: number;
};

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

  rem = parseFloat(getComputedStyle(document.documentElement).fontSize);

  Width = window.innerWidth;
  Height = window.innerHeight;

  offset = 12;

  MachineFrame: coord = ((): coord => {
    const top = this.rem * 7.5;
    const left = this.Width * 0.1;
    const bottom = top + 0.77 * this.Height;
    const right = left + this.Width * 0.8;

    return { top, left, bottom, right };
  })();

  MachinePagesFrame: coord = ((): coord => {
    const top = this.MachineFrame.top + this.offset;
    const left = this.MachineFrame.left + this.offset;
    const bottom = this.MachineFrame.bottom - this.offset;
    const right = left + 25 * this.rem;

    return { top, left, bottom, right };
  })();

  MachinePageFrame: coord = ((): coord => {
    const top = this.MachinePagesFrame.top;
    const left = this.MachinePagesFrame.right + (2 * this.offset);
    const bottom = this.MachinePagesFrame.bottom;
    const right = this.MachineFrame.right - this.offset;

    return { top, left, bottom, right };
  })();

  private computePath() {
    this.pathFrame = `M ${this.MachineFrame.left} ${this.MachineFrame.top} L ${this.MachineFrame.right} ${this.MachineFrame.top} L ${this.MachineFrame.right} ${this.MachineFrame.bottom} L ${this.MachineFrame.left} ${this.MachineFrame.bottom} Z`;

    this.pathPagesFrame = `M ${this.MachinePagesFrame.left} ${this.MachinePagesFrame.top} L ${this.MachinePagesFrame.right} ${this.MachinePagesFrame.top} L ${this.MachinePagesFrame.right} ${this.MachinePagesFrame.bottom} L ${this.MachinePagesFrame.left} ${this.MachinePagesFrame.bottom} Z`;

    this.pathPageFrame = `M ${this.MachinePageFrame.left} ${this.MachinePageFrame.top} L ${this.MachinePageFrame.right} ${this.MachinePageFrame.top} L ${this.MachinePageFrame.right} ${this.MachinePageFrame.bottom} L ${this.MachinePageFrame.left} ${this.MachinePageFrame.bottom} Z`;
  }

  landing() {
    this.doc.location.href = 'https://cobalt.pangeneses.com/landing/landing';
  }

  onLeafClick(leaf: ListViewLeaf) {}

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
