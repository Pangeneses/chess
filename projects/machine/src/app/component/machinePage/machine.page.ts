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
        console.log('in');
        this.router.navigate(['/pages/enterprise']);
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
      /* ENTERPRISE */
      case 'EnterprisePage':
        this.router.navigate(['/pages/enterprise']);
        break;

      /* ACCOUNT */
      case 'AccountPage':
        this.router.navigate(['/pages/account']);
        break;
      case 'Level1AccountPage':
        this.router.navigate(['/pages/account/lvl1account']);
        break;
      case 'Level2AccountPage':
        this.router.navigate(['/pages/account/lvl2account']);
        break;
      case 'Level3AccountPage':
        this.router.navigate(['/pages/account/lvl3account']);
        break;
      case 'Level4AccountPage':
        this.router.navigate(['/pages/account/lvl4account']);
        break;

      /* URI */
      case 'URIPage':
        this.router.navigate(['/pages/uri']);
        break;
      case 'ArchiveURIPage':
        this.router.navigate(['/pages/uri/archiveuri']);
        break;
      case 'PostgresURIPage':
        this.router.navigate(['/pages/uri/postgresuri']);
        break;
      case 'DirectoryURIPage':
        this.router.navigate(['/pages/uri/directoryuri']);
        break;
      case 'NetworkURIPage':
        this.router.navigate(['/pages/uri/networkuri']);
        break;

      /* RUNTIME */
      case 'RuntimePage':
        this.router.navigate(['/pages/runtime']);
        break;
      case 'ApartmentPage':
        this.router.navigate(['/pages/runtime/apartment']);
        break;
      case 'WindowPage':
        this.router.navigate(['/pages/runtime/window']);
        break;
      case 'SoftDrivePage':
        this.router.navigate(['/pages/runtime/softdrive']);
        break;
      case 'SoftPartitionPage':
        this.router.navigate(['/pages/runtime/softpartition']);
        break;
      case 'PromptPage':
        this.router.navigate(['/pages/runtime/prompt']);
        break;
      case 'HealthPage':
        this.router.navigate(['/pages/runtime/health']);
        break;
      case 'StatsPage':
        this.router.navigate(['/pages/runtime/stats']);
        break;

      /* BINDING */
      case 'DataBindingPage':
        this.router.navigate(['/pages/databinding']);
        break;
      case 'BinaryBindingPage':
        this.router.navigate(['/pages/databinding/binarybinding']);
        break;
      case 'JSONBindingPage':
        this.router.navigate(['/pages/databinding/jsonbinding']);
        break;
      case 'XMLBindingPage':
        this.router.navigate(['/pages/databinding/xmlbinding']);
        break;
      case 'HTMLBindingPage':
        this.router.navigate(['/pages/databinding/htmlbinding']);
        break;
      case 'QIFBindingPage':
        this.router.navigate(['/pages/databinding/qifbinding']);
        break;
      case 'PostgresBindingPage':
        this.router.navigate(['/pages/databinding/postgresbinding']);
        break;
      case 'MongoBindingPage':
        this.router.navigate(['/pages/databinding/mongobinding']);
        break;

      /* IO */
      case 'IOPage':
        this.router.navigate(['/pages/io']);
        break;
      case 'AcceleratorPage':
        this.router.navigate(['/pages/io/accelerator']);
        break;
      case 'IODevicePage':
        this.router.navigate(['/pages/io/iodevice']);
        break;
      case 'StoragePage':
        this.router.navigate(['/pages/io/storage']);
        break;
      case 'ProcessMemoryPage':
        this.router.navigate(['/pages/io/procmemory']);
        break;
      case 'ProcessorPage':
        this.router.navigate(['/pages/io/processor']);
        break;

      /* LIBRARY */
      case 'LibraryPage':
        this.router.navigate(['/pages/library']);
        break;
      case 'ObjectPage':
        this.router.navigate(['/pages/library/object']);
        break;
      case 'LanePage':
        this.router.navigate(['/pages/library/lane']);
        break;
      case 'IteratorPage':
        this.router.navigate(['/pages/library/iterator']);
        break;
      case 'OperatorPage':
        this.router.navigate(['/pages/library/operator']);
        break;
      case 'ValuePage':
        this.router.navigate(['/pages/library/value']);
        break;
      case 'ReturnPage':
        this.router.navigate(['/pages/library/return']);
        break;

      /* UX */
      case 'UXPage':
        this.router.navigate(['/pages/ux']);
        break;
      case 'ResourcePage':
        this.router.navigate(['/pages/ux/resource']);
        break;
      case 'ControlPage':
        this.router.navigate(['/pages/ux/control']);
        break;
      case 'FormPage':
        this.router.navigate(['/pages/ux/form']);
        break;
      case 'ToolbarPage':
        this.router.navigate(['/pages/ux/toolbar']);
        break;
      case 'WidgetPage':
        this.router.navigate(['/pages/ux/widget']);
        break;
      case 'ContextPage':
        this.router.navigate(['/pages/ux/context']);
        break;

      /* PIPELINE */
      case 'PipelinePage':
        this.router.navigate(['/pages/pipeline']);
        break;
      case 'BackBufferPage':
        this.router.navigate(['/pages/pipeline/backbuffer']);
        break;
      case 'InstancePage':
        this.router.navigate(['/pages/pipeline/backbuffer/instance']);
        break;
      case 'SurfacePage':
        this.router.navigate(['/pages/pipeline/backbuffer/surface']);
        break;
      case 'DevicePage':
        this.router.navigate(['/pages/pipeline/backbuffer/device']);
        break;
      case 'QueuePage':
        this.router.navigate(['/pages/pipeline/backbuffer/queue']);
        break;
      case 'SemaphorePage':
        this.router.navigate(['/pages/pipeline/backbuffer/semaphore']);
        break;
      case 'CMDBufferPage':
        this.router.navigate(['/pages/pipeline/backbuffer/cmdbuffer']);
        break;
      case 'GfxBufferPage':
        this.router.navigate(['/pages/pipeline/backbuffer/gfxbuffer']);
        break;
      case 'BarrierPage':
        this.router.navigate(['/pages/pipeline/backbuffer/barrier']);
        break;
      case 'MemoryPage':
        this.router.navigate(['/pages/pipeline/backbuffer/memory']);
        break;
      case 'AllocationPage':
        this.router.navigate(['/pages/pipeline/backbuffer/allocation']);
        break;
      case 'StagePage':
        this.router.navigate(['/pages/pipeline/stage']);
        break;
      case 'AssetPage':
        this.router.navigate(['/pages/pipeline/stage/asset']);
        break;
      case 'BLASPage':
        this.router.navigate(['/pages/pipeline/stage/blas']);
        break;
      case 'BufferPage':
        this.router.navigate(['/pages/pipeline/stage/buffer']);
        break;
      case 'ClusterBufferPage':
        this.router.navigate(['/pages/pipeline/stage/clusterbuffer']);
        break;
      case 'MeshGeometryPage':
        this.router.navigate(['/pages/pipeline/stage/geometry']);
        break;
      case 'IndirectCMDPage':
        this.router.navigate(['/pages/pipeline/stage/indirectcmd']);
        break;
      case 'LightPage':
        this.router.navigate(['/pages/pipeline/stage/light']);
        break;
      case 'LODPage':
        this.router.navigate(['/pages/pipeline/stage/lod']);
        break;
      case 'MeshPage':
        this.router.navigate(['/pages/pipeline/stage/mesh']);
        break;
      case 'SamplerPage':
        this.router.navigate(['/pages/pipeline/stage/sampler']);
        break;
      case 'TexturePage':
        this.router.navigate(['/pages/pipeline/stage/texture']);
        break;
      case 'TileBufferPage':
        this.router.navigate(['/pages/pipeline/stage/tilebuffer']);
        break;
      case 'TLASPage':
        this.router.navigate(['/pages/pipeline/stage/tlas']);
        break;
      case 'ShaderPage':
        this.router.navigate(['/pages/pipeline/shader']);
        break;
      case 'InputPage':
        this.router.navigate(['/pages/pipeline/input']);
        break;
      case 'OutputPage':
        this.router.navigate(['/pages/pipeline/output']);
        break;
      case 'DescriptorPage':
        this.router.navigate(['/pages/pipeline/descriptor']);
        break;
      case 'CompositionPage':
        this.router.navigate(['/pages/pipeline/descriptor/composition']);
        break;
      case 'DebugPage':
        this.router.navigate(['/pages/pipeline/descriptor/debug']);
        break;
      case 'FrameInitPage':
        this.router.navigate(['/pages/pipeline/descriptor/frameinit']);
        break;
      case 'GBufferPage':
        this.router.navigate(['/pages/pipeline/descriptor/gbuffer']);
        break;
      case 'GeoPrepassPage':
        this.router.navigate(['/pages/pipeline/descriptor/geoprepass']);
        break;
      case 'LightingPage':
        this.router.navigate(['/pages/pipeline/descriptor/lighting']);
        break;
      case 'PostProcessingPage':
        this.router.navigate(['/pages/pipeline/descriptor/postprocessing']);
        break;
      case 'RayTracingPage':
        this.router.navigate(['/pages/pipeline/descriptor/raytracing']);
        break;
      case 'ScenePage':
        this.router.navigate(['/pages/pipeline/descriptor/scene']);
        break;
      case 'ShadowPage':
        this.router.navigate(['/pages/pipeline/descriptor/shadow']);
        break;
      case 'SkinPage':
        this.router.navigate(['/pages/pipeline/descriptor/skin']);
        break;
      case 'StylingPage':
        this.router.navigate(['/pages/pipeline/descriptor/styling']);
        break;
      case 'VolumetricPage':
        this.router.navigate(['/pages/pipeline/descriptor/volumetric']);
        break;
      case 'XRPage':
        this.router.navigate(['/pages/pipeline/descriptor/xr']);
        break;
      case 'RenderTargetPage':
        this.router.navigate(['/pages/pipeline/rendertarget']);
        break;

      /* PROCESS */
      case 'ProcessPage':
        this.router.navigate(['/pages/process']);
        break;
      case 'ApplicationPage':
        this.router.navigate(['/pages/process/application']);
        break;
      case 'ShellPage':
        this.router.navigate(['/pages/process/shell']);
        break;
      case 'AsyncPage':
        this.router.navigate(['/pages/process/async']);
        break;
      case 'RPCPage':
        this.router.navigate(['/pages/process/rpc']);
        break;
      case 'PipePage':
        this.router.navigate(['/pages/process/pipe']);
        break;
      case 'SharedMemoryPage':
        this.router.navigate(['/pages/process/sharedmemory']);
        break;

      /* PROJECTS */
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
        { id: 'HealthPage', label: 'Health' },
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
        { id: 'IODevicePage', label: 'IO Device' },
        { id: 'StoragePage', label: 'Storage' },
        { id: 'ProcessMemoryPage', label: 'Process Memory' },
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
        {
          id: 'BackBufferPage',
          label: 'Back Buffer',
          children: [
            { id: 'InstancePage', label: 'Instance' },
            { id: 'SurfacePage', label: 'Surface' },
            { id: 'DevicePage', label: 'Device' },
            { id: 'QueuePage', label: 'Queue' },
            { id: 'SemaphorePage', label: 'Semaphore' },
            { id: 'CMDBufferPage', label: 'CMD Buffer' },
            { id: 'GfxBufferPage', label: 'Gfx Buffer' },
            { id: 'BarrierPage', label: 'Barrier' },
            { id: 'MemoryPage', label: 'Memory' },
            { id: 'AllocationPage', label: 'Allocation' },
          ],
        },
        {
          id: 'StagePage',
          label: 'Stage',
          children: [
            { id: 'AssetPage', label: 'Asset' },
            { id: 'BLASPage', label: 'BLAS' },
            { id: 'BufferPage', label: 'Buffer' },
            { id: 'ClusterBufferPage', label: 'Cluster Buffer' },
            { id: 'MeshGeometryPage', label: 'Geometry' },
            { id: 'IndirectCMDPage', label: 'Indirect CMD' },
            { id: 'LightPage', label: 'Light' },
            { id: 'LODPage', label: 'LOD' },
            { id: 'MeshPage', label: 'Mesh' },
            { id: 'SamplerPage', label: 'Sampler' },
            { id: 'TexturePage', label: 'Texture' },
            { id: 'TileBufferPage', label: 'Tile Buffer' },
            { id: 'TLASPage', label: 'TLAS' },
          ],
        },
        { id: 'ShaderPage', label: 'Shader' },
        { id: 'InputPage', label: 'Input' },
        { id: 'OutputPage', label: 'Output' },
        {
          id: 'DescriptorPage',
          label: 'Descriptor',
          children: [
            { id: 'CompositionPage', label: 'Composition' },
            { id: 'DebugPage', label: 'Debug' },
            { id: 'FrameInitPage', label: 'FrameInit' },
            { id: 'GBufferPage', label: 'GBuffer' },
            { id: 'GeoPrepassPage', label: 'GeoPrepass' },
            { id: 'LightingPage', label: 'Lighting' },
            { id: 'PostProcessingPage', label: 'PostProcessing' },
            { id: 'RayTracingPage', label: 'RayTracing' },
            { id: 'ScenePage', label: 'Scene' },
            { id: 'ShadowPage', label: 'Shadow' },
            { id: 'SkinPage', label: 'Skin' },
            { id: 'StylingPage', label: 'Styling' },
            { id: 'VolumetricPage', label: 'Volumetric' },
            { id: 'XRPage', label: 'XR' },
          ],
        },
        { id: 'RenderTargetPage', label: 'Render Target' },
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
