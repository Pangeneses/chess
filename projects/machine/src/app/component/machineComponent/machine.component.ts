import { CommonModule } from '@angular/common';
import { Component, ViewChild, ElementRef, ChangeDetectorRef, inject, DOCUMENT } from '@angular/core';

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

  @ViewChild('machineCard') machineCardRef!: ElementRef;

  borderThickness = 16;

  rem = parseFloat(getComputedStyle(document.documentElement).fontSize);

  offset = 12;

  private computePath() {
    const card = this.machineCardRef.nativeElement;
    const cardRect = card.getBoundingClientRect();

    const W = cardRect.width;
    const H = cardRect.height;
    const ox = cardRect.left;
    const oy = cardRect.top;

    const offset = this.offset;
    const rem = this.rem;

    const MachineFrame: coord = {
      top: this.borderThickness/2,
      left: this.borderThickness/2,
      bottom: H - this.borderThickness/2,
      right: W - this.borderThickness/2,
    };

    const MachinePagesFrame: coord = {
      top: offset,
      left: offset,
      bottom: oy + H - offset,
      right: ox + offset + 25 * rem,
    };

    const MachinePageFrame: coord = {
      top: MachinePagesFrame.top,
      left: MachinePagesFrame.right + offset,
      bottom: MachinePagesFrame.bottom,
      right: ox + W - offset,
    };

    this.pathFrame = `M ${MachineFrame.left} ${MachineFrame.top} L ${MachineFrame.right} ${MachineFrame.top} L ${MachineFrame.right} ${MachineFrame.bottom} L ${MachineFrame.left} ${MachineFrame.bottom} Z`;

    this.pathPagesFrame = `M ${MachinePagesFrame.left} ${MachinePagesFrame.top} L ${MachinePagesFrame.right} ${MachinePagesFrame.top} L ${MachinePagesFrame.right} ${MachinePagesFrame.bottom} L ${MachinePagesFrame.left} ${MachinePagesFrame.bottom} Z`;

    this.pathPageFrame = `M ${MachinePageFrame.left} ${MachinePageFrame.top} L ${MachinePageFrame.right} ${MachinePageFrame.top} L ${MachinePageFrame.right} ${MachinePageFrame.bottom} L ${MachinePageFrame.left} ${MachinePageFrame.bottom} Z`;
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
