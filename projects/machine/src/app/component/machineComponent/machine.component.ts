import { CommonModule } from '@angular/common';
import { Component, ViewChild, ElementRef, ChangeDetectorRef, inject, DOCUMENT } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';

import { GradientPathComponent } from '@geia/component/visualComponents/gradientPathComponent/gradient.path.component';
import { ListViewComponent } from '@geia/component/visualComponents/listViewComponent/list.view.component';

import { MachineService } from '@geia/service/machineService/machine.service';

import { environment } from '@geia/environments/environment';

import { ListViewNode, isStem } from '@geia/types/listViewTypes/list.view.types';

type coord = {
  top: number;
  left: number;
  bottom: number;
  right: number;
};

@Component({
  selector: 'app-component-machine',
  imports: [CommonModule, RouterOutlet, GradientPathComponent, ListViewComponent],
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

  constructor(
    private router: Router,
    private machine: MachineService,
    private cdr: ChangeDetectorRef,
  ) {
    this.wallpaperUrl = this.SAPPHIRE_REPO + '/Backdrop.webp';
  }

  ngOnInit() {
    this.machine.markReady();
    const pending = this.machine.getPendingUrl();

    Promise.resolve().then(() => {
      if (pending) {
        this.machine.clearPendingUrl();
        this.router.navigate(['/pages/', pending]);
      } else {
        this.router.navigate(['/pages/enterprise']);
      }
    });
  }

  ngAfterViewInit() {
    this.computePath();

    const observer = new ResizeObserver(() => {
      this.computePath();
      this.cdr.detectChanges();
    });

    observer.observe(this.frameRef.nativeElement);
    observer.observe(this.pagesFrameRef.nativeElement);
    observer.observe(this.pageFrameRef.nativeElement);

    window.addEventListener('resize', () => {
      this.computePath();
      this.cdr.detectChanges();
    });
  }

  @ViewChild('frame', { read: ElementRef }) frameRef!: ElementRef;
  @ViewChild('pagesFrame', { read: ElementRef }) pagesFrameRef!: ElementRef;
  @ViewChild('pageFrame', { read: ElementRef }) pageFrameRef!: ElementRef;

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
    const card = this.pagesFrameRef.nativeElement;
    const h = card.clientHeight;
    const w = card.clientWidth;
    const offset = this.borderThickness / 2;

    this.framePagesHeight = h;
    this.framePagesWidth = w;

    this.pathPagesFrame = `M ${offset} ${offset} L ${w - offset} ${offset} L ${w - offset} ${h - offset} L ${offset} ${h - offset} Z`;
  }

  framePageHeight = 0;
  framePageWidth = 0;

  computePageFramePath() {
    const card = this.pageFrameRef.nativeElement;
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

  onNodeClick(node: string) {
    console.log(node);
    switch (node) {
      case 'EnterprisePage':
        this.router.navigate(['/pages/enterprise']);
        break;
      case 'AccountPage':
        this.router.navigate(['/pages/account']);
        break;
      case 'Level1AccountPage':
        this.router.navigate(['/pages/lvl1account']);
        break;
      case 'Level2AccountPage':
        this.router.navigate(['/pages/lvl2account']);
        break;
      case 'Level3AccountPage':
        this.router.navigate(['/pages/lvl3account']);
        break;
      case 'Level4AccountPage':
        this.router.navigate(['/pages/lvl4account']);
        break;
      case 'uriPage':
        this.router.navigate(['/pages/uri']);
        break;
      case 'ArchiveURIPage':
        this.router.navigate(['/pages/archiveuri']);
        break;
      case 'DatabaseURIPage':
        this.router.navigate(['/pages/databaseuri']);
        break;
      case 'DirectoryURIPage':
        this.router.navigate(['/pages/directoryuri']);
        break;
      case 'NetworkURIPage':
        this.router.navigate(['/pages/networkuri']);
        break;
    }
  }

  machineTree: ListViewNode[] = [
    {
      id: 'EnterprisePage',
      label: 'Enterprise',
    },
    {
      id: 'AccountPage',
      label: 'Account',
      children: [
        { id: 'Level1AccountPage', label: 'Level 1 Account' },
        { id: 'Level2AccountPage', label: 'Level 2 Account' },
        { id: 'Level3AccountPage', label: 'Level 3 Account' },
        { id: 'Level4AccountPage', label: 'Level 4 Account' },
      ],
    },
    {
      id: 'URIPage',
      label: 'URI',
      children: [
        { id: 'ArchiveURIPage', label: 'Archive' },
        { id: 'DatabaseURIPage', label: 'Database' },
        { id: 'DirectoryURIPage', label: 'Directory' },
        { id: 'NetworkURIPage', label: 'Network URI' },
      ],
    },
    {
      id: 'RuntimePage',
      label: 'Runtime',
      children: [
        { id: 'EnterprisePage', label: 'Enterprise' },
        { id: 'WindowPage', label: 'Window' },
        { id: 'SoftDrivePage', label: 'Drive' },
        { id: 'SoftPartitionPage', label: 'Image' },
        { id: 'PromptPage', label: 'Prompt' },
        { id: 'DebugPage', label: 'Debug' },
        { id: 'StatsPage', label: 'Metric' },
      ],
    },
    {
      id: 'DataBindingPage',
      label: 'Data Binding',
      children: [
        { id: 'BinaryBindingPage', label: 'Binary' },
        { id: 'JSONBindingPage', label: 'JSON' },
        { id: 'XMLBindingPage', label: 'XML' },
        { id: 'HTMLBindingPage', label: 'HTML' },
        { id: 'QIFBindingPage', label: 'QIF' },
        { id: 'PostgresBindingPage', label: 'PostgreSQL' },
        { id: 'MongoBindingPage', label: 'MongoDB' },
      ],
    },
    {
      id: 'IOPage',
      label: 'IO',
      children: [
        { id: 'AcceleratorPage', label: 'Accelerator' },
        { id: 'DevicePage', label: 'Device' },
        { id: 'StoragePage', label: 'Storage' },
        { id: 'MemoryPage', label: 'Memory' },
        { id: 'ProcessorPage', label: 'Processor' },
      ],
    },
    {
      id: 'LibraryPage',
      label: 'Library',
      children: [
        { id: 'ObjectPage', label: 'Object' },
        { id: 'LanePage', label: 'Lane' },
        { id: 'IteratorPage', label: 'Iterator' },
        { id: 'OperatorPage', label: 'Operator' },
        { id: 'ValuePage', label: 'Value' },
        { id: 'ReturnPage', label: 'Return' },
      ],
    },
    {
      id: 'UXPage',
      label: 'UX',
      children: [
        { id: 'ResourcePage', label: 'UX Resource' },
        { id: 'ControlPage', label: 'UX Control' },
        { id: 'FormPage', label: 'UX Form' },
        { id: 'ToolbarPage', label: 'UX Toolbar' },
        { id: 'WidgetPage', label: 'UX Widget' },
        { id: 'ContextPage', label: 'UX Context Menu' },
      ],
    },
    {
      id: 'PipelinePage',
      label: 'Pipeline',
      children: [
        { id: 'BitmapPage', label: 'Bitmap' },
        { id: 'TopologyPage', label: 'Topology' },
        { id: 'PreProcessPage', label: 'Pre-Processing' },
        { id: 'PostProcessPage', label: 'Post-Processing' },
        { id: 'ComputeKernelPage', label: 'Compute Kernel' },
      ],
    },
    {
      id: 'ProcessPage',
      label: 'Process',
      children: [
        { id: 'ApplicationPage', label: 'Application' },
        { id: 'ShellPage', label: 'Shell' },
        { id: 'AsyncPage', label: 'Async' },
        { id: 'RPCPage', label: 'RPC' },
        { id: 'PipePage', label: 'Pipe' },
        { id: 'SharedMemPage', label: 'Shared Memory' },
      ],
    },
    {
      id: 'ProjectIndexPage',
      label: 'Projects',
      children: [],
    },
  ];
}
