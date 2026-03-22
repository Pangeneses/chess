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

  @ViewChild('frame', { read: ElementRef }) frameRef!: ElementRef;
  @ViewChild('framePages', { read: ElementRef }) framePagesRef!: ElementRef;
  @ViewChild('framePage', { read: ElementRef }) framePageRef!: ElementRef;

  borderThickness = 16;

  rem = parseFloat(getComputedStyle(document.documentElement).fontSize);

  private computePath() {
    this.computeFramePath();
    this.computePagesFramePath();
    this.computePageFramePath();
  }
  
  frameHeight = 0;
  frameWidth = 0;

  computeFramePath() {
    const card = this.frameRef.nativeElement;
    const h = card.clientHeight;
    const w = card.clientWidth;
    const offset = this.borderThickness / 2;
 
    this.frameHeight = h;
    this.frameWidth = w;

    this.pathFrame = `M ${offset} ${offset} L ${w - offset} ${offset} L ${w - offset} ${h - offset} L ${offset} ${h - offset} Z`;
  }
  
  framePagesHeight = 0;
  framePagesWidth = 0;

  computePagesFramePath() {
    const card = this.framePagesRef.nativeElement;
    const h = card.clientHeight;
    const w = card.clientWidth;
    const offset = 0; //this.borderThickness / 2;
 
    this.framePagesHeight = h;
    this.framePagesWidth = w;

    this.pathPagesFrame = `M ${offset} ${offset} L ${w - offset} ${offset} L ${w - offset} ${h - offset} L ${offset} ${h - offset} Z`;
  }
  
  framePageHeight = 0;
  framePageWidth = 0;

  computePageFramePath() {
    const card = this.framePageRef.nativeElement;
    const h = card.clientHeight;
    const w = card.clientWidth;
    const offset = this.borderThickness / 2;
 
    this.framePageHeight = h;
    this.framePageWidth = w;

    this.pathPageFrame = `M ${offset} ${offset} L ${w - offset} ${offset} L ${w - offset} ${h - offset} L ${offset} ${h - offset} Z`;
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
