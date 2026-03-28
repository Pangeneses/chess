import { CommonModule } from '@angular/common';
import { Component, ViewChild, ElementRef, ChangeDetectorRef, inject, DOCUMENT } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';

import { GradientPathComponent } from '@geia/component/visualComponents/gradientPathComponent/gradient.path.component';
import { ListViewComponent } from '@geia/component/visualComponents/listViewComponent/list.view.component';

import { MachineService } from '@geia/service/machineService/machine.service';

import { environment } from '@geia/environments/environment';

import { ListViewNode } from '@geia/types/listViewTypes/list.view.types';

type coord = {
  top: number;
  left: number;
  bottom: number;
  right: number;
};

@Component({
  selector: 'app-page-machine',
  imports: [CommonModule, RouterOutlet, GradientPathComponent, ListViewComponent],
  templateUrl: './machine.page.html',
  styleUrls: ['./machine.page.scss'],
})
export class MachinePage {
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
      case 'URIPage':
        this.router.navigate(['/pages/uri']);
        break;
      case 'ArchiveURIPage':
        this.router.navigate(['/pages/archiveuri']);
        break;
      case 'PostgresURIPage':
        this.router.navigate(['/pages/postgresuri']);
        break;
      case 'DirectoryURIPage':
        this.router.navigate(['/pages/directoryuri']);
        break;
      case 'NetworkURIPage':
        this.router.navigate(['/pages/networkuri']);
        break;
      case 'RuntimePage':
        this.router.navigate(['/pages/runtime']);
        break;
      case 'ApartmentPage':
        this.router.navigate(['/pages/apartment']);
        break;
      case 'WindowPage':
        this.router.navigate(['/pages/window']);
        break;
      case 'SoftDrivePage':
        this.router.navigate(['/pages/softdrive']);
        break;
      case 'SoftPartitionPage':
        this.router.navigate(['/pages/softpartition']);
        break;
      case 'PromptPage':
        this.router.navigate(['/pages/prompt']);
        break;
      case 'DebugPage':
        this.router.navigate(['/pages/debug']);
        break;
      case 'StatsPage':
        this.router.navigate(['/pages/stats']);
        break;
      case 'DataBindingPage':
        this.router.navigate(['/pages/databinding']);
        break;
      case 'BinaryBindingPage':
        this.router.navigate(['/pages/binarybinding']);
        break;
      case 'JSONBindingPage':
        this.router.navigate(['/pages/jsonbinding']);
        break;
      case 'XMLBindingPage':
        this.router.navigate(['/pages/xmlbinding']);
        break;
      case 'HTMLBindingPage':
        this.router.navigate(['/pages/htmlbinding']);
        break;
      case 'QIFBindingPage':
        this.router.navigate(['/pages/qifbinding']);
        break;
      case 'PostgresBindingPage':
        this.router.navigate(['/pages/postgresbinding']);
        break;
      case 'MongoBindingPage':
        this.router.navigate(['/pages/mongobinding']);
        break;
      case 'IOPage':
        this.router.navigate(['/pages/io']);
        break;
      case 'AcceleratorPage':
        this.router.navigate(['/pages/accelerator']);
        break;
      case 'DevicePage':
        this.router.navigate(['/pages/device']);
        break;
      case 'StoragePage':
        this.router.navigate(['/pages/storage']);
        break;
      case 'MemoryPage':
        this.router.navigate(['/pages/memory']);
        break;
      case 'ProcessorPage':
        this.router.navigate(['/pages/processor']);
        break;
      case 'LibraryPage':
        this.router.navigate(['/pages/library']);
        break;
      case 'ObjectPage':
        this.router.navigate(['/pages/object']);
        break;
      case 'LanePage':
        this.router.navigate(['/pages/lane']);
        break;
      case 'IteratorPage':
        this.router.navigate(['/pages/iterator']);
        break;
      case 'OperatorPage':
        this.router.navigate(['/pages/operator']);
        break;
      case 'ValuePage':
        this.router.navigate(['/pages/value']);
        break;
      case 'ReturnPage':
        this.router.navigate(['/pages/return']);
        break;
      case 'UXPage':
        this.router.navigate(['/pages/ux']);
        break;
      case 'ResourcePage':
        this.router.navigate(['/pages/resource']);
        break;
      case 'ControlPage':
        this.router.navigate(['/pages/control']);
        break;
      case 'FormPage':
        this.router.navigate(['/pages/form']);
        break;
      case 'ToolbarPage':
        this.router.navigate(['/pages/toolbar']);
        break;
      case 'WidgetPage':
        this.router.navigate(['/pages/widget']);
        break;
      case 'ContextPage':
        this.router.navigate(['/pages/context']);
        break;
      case 'PipelinePage':
        this.router.navigate(['/pages/pipeline']);
        break;
      case 'BitmapPage':
        this.router.navigate(['/pages/bitmap']);
        break;
      case 'TopologyPage':
        this.router.navigate(['/pages/topology']);
        break;
      case 'PreProcessPage':
        this.router.navigate(['/pages/preprocess']);
        break;
      case 'PostProcessPage':
        this.router.navigate(['/pages/postprocess']);
        break;
      case 'ComputeKernelPage':
        this.router.navigate(['/pages/computekernel']);
        break;
      case 'ProcessPage':
        this.router.navigate(['/pages/process']);
        break;
      case 'ApplicationPage':
        this.router.navigate(['/pages/application']);
        break;
      case 'ShellPage':
        this.router.navigate(['/pages/shell']);
        break;
      case 'AsyncPage':
        this.router.navigate(['/pages/async']);
        break;
      case 'RPCPage':
        this.router.navigate(['/pages/rpc']);
        break;
      case 'PipePage':
        this.router.navigate(['/pages/pipe']);
        break;
      case 'SharedMemoryPage':
        this.router.navigate(['/pages/sharedmemory']);
        break;
      case 'ProjectPage':
        this.router.navigate(['/pages/project']);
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
        { id: 'ArchiveURIPage', label: 'Archive URI' },
        { id: 'PostgresURIPage', label: 'Postgres URI' },
        { id: 'DirectoryURIPage', label: 'Directory URI' },
        { id: 'NetworkURIPage', label: 'Network URI' },
      ],
    },
    {
      id: 'RuntimePage',
      label: 'Runtime',
      children: [
        { id: 'ApartmentPage', label: 'Apartment' },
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
      id: 'ProjectPage',
      label: 'Project',
      children: [],
    },
  ];
}
