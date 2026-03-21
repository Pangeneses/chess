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

  @ViewChild('machineCard', { read: ElementRef }) machineCardRef!: ElementRef;
  @ViewChild('machinePagesCard', { read: ElementRef }) machinePagesCardRef!: ElementRef;
  @ViewChild('machinePageCard', { read: ElementRef }) machinePageCardRef!: ElementRef;

  borderThickness = 16;

  rem = parseFloat(getComputedStyle(document.documentElement).fontSize);

  private computePath() {
    this.computeFramePath();
    this.computePagesFramePath();
    this.computePageFramePath();
  }

  computeFramePath() {
    const card = this.machineCardRef.nativeElement;
    const w = card.clientWidth;
    const h = card.clientHeight;
    const offset = 0; //this.borderThickness / 2;

    this.pathFrame = `M ${offset} ${offset} L ${w - offset} ${offset} L ${w - offset} ${h - offset} L ${offset} ${h - offset} Z`;
  }

  computePagesFramePath() {
    const card = this.machinePagesCardRef.nativeElement;
    const w = card.clientWidth;
    const h = card.clientHeight;
    const offset = 0; //this.borderThickness / 2;

    this.pathFrame = `M ${offset} ${offset} L ${w - offset} ${offset} L ${w - offset} ${h - offset} L ${offset} ${h - offset} Z`;
  }

  computePageFramePath() {
    const card = this.machinePageCardRef.nativeElement;
    const w = card.clientWidth;
    const h = card.clientHeight;
    const offset = 0; //this.borderThickness / 2;

    this.pathFrame = `M ${offset} ${offset} L ${w - offset} ${offset} L ${w - offset} ${h - offset} L ${offset} ${h - offset} Z`;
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
