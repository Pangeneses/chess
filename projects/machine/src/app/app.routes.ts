import { Routes } from '@angular/router';

/************ MACHINE **************/
import { MachinePage } from './component/machinePage/machine.page';

/************ PAGES **************/
import { EnterprisePage } from './component/enterprisePage/enterprise.page';
import { AccountPage } from './component/accountPage/account.page';
import { Level1AccountPage } from './component/accountPage/level1AccountPage/level.1.account.page';
import { Level2AccountPage } from './component/accountPage/level2AccountPage/level.2.account.page';
import { Level3AccountPage } from './component/accountPage/level3AccountPage/level.3.account.page';
import { Level4AccountPage } from './component/accountPage/level4AccountPage/level.4.account.page';
import { UriPage } from './component/uriPage/uri.page';
import { ArchiveURIPage } from './component/uriPage/archiveURIPage/archive.uri.page';
import { PostgresURIPage } from './component/uriPage/postgresURIPage/postgres.uri.page';
import { DirectoryURIPage } from './component/uriPage/directoryURIPage/directory.uri.page';
import { NetworkURIPage } from './component/uriPage/networkURIPage/network.uri.page';
import { RuntimePage } from './component/runtimePage/runtime.page';
import { ApartmentPage } from './component/runtimePage/apartmentPage/apartment.page';
import { WindowPage } from './component/runtimePage/windowPage/window.page';
import { SoftDrivePage } from './component/runtimePage/softDrivePage/soft.drive.page';
import { SoftPartitionPage } from './component/runtimePage/softPartitionPage/soft.partition.page';
import { PromptPage } from './component/runtimePage/promptPage/prompt.page';
import { HealthPage } from './component/runtimePage/healthPage/health.page';
import { StatsPage } from './component/runtimePage/statsPage/stats.page';
import { DataBindingPage } from './component/dataBindingPage/data.binding.page';
import { BinaryBindingPage } from './component/dataBindingPage/binaryBindingPage/binary.binding.page';
import { JSONBindingPage } from './component/dataBindingPage/jsonBindingPage/json.binding.page';
import { XMLBindingPage } from './component/dataBindingPage/xmlBindingPage/xml.binding.page';
import { HTMLBindingPage } from './component/dataBindingPage/htmlBindingPage/html.binding.page';
import { QIFBindingPage } from './component/dataBindingPage/qifBindingPage/qif.binding.page';
import { PostgresBindingPage } from './component/dataBindingPage/postgresBindingPage/postgres.binding.page';
import { MongoBindingPage } from './component/dataBindingPage/mongoBindingPage/mongo.binding.page';
import { IOPage } from './component/IOPage/io.page';
import { AcceleratorPage } from './component/IOPage/acceleratorPage/accelerator.page';
import { IODevicePage } from './component/IOPage/ioDevicePage/io.device.page';
import { StoragePage } from './component/IOPage/storagePage/storage.page';
import { ProcessMemoryPage } from './component/IOPage/processMemoryPage/process.memory.page';
import { ProcessorPage } from './component/IOPage/processorPage/processor.page';
import { LibraryPage } from './component/libraryPage/library.page';
import { ObjectPage } from './component/libraryPage/objectPage/object.page';
import { LanePage } from './component/libraryPage/lanePage/lane.page';
import { IteratorPage } from './component/libraryPage/iteratorPage/iterator.page';
import { OperatorPage } from './component/libraryPage/operatorPage/operator.page';
import { ValuePage } from './component/libraryPage/valuePage/value.page';
import { ReturnPage } from './component/libraryPage/returnPage/return.page';
import { UXPage } from './component/uxPage/ux.page';
import { ResourcePage } from './component/uxPage/resourcePage/resource.page';
import { ControlPage } from './component/uxPage/controlPage/control.page';
import { FormPage } from './component/uxPage/formPage/form.page';
import { ToolbarPage } from './component/uxPage/toolbarPage/toolbar.page';
import { WidgetPage } from './component/uxPage/widgetPage/widget.page';
import { ContextMenuPage } from './component/uxPage/contextmenuPage/context.menu.page';
import { PipelinePage } from './component/pipelinePage/pipeline.page';
import { BackBufferPage } from './component/pipelinePage/backBufferPage/back.buffer.page';
import { InstancePage } from './component/pipelinePage/backBufferPage/instancePage/instance.page';
import { SurfacePage } from './component/pipelinePage/backBufferPage/surfacePage/surface.page';
import { DevicePage } from './component/pipelinePage/backBufferPage/devicePage/device.page';
import { QueuePage } from './component/pipelinePage/backBufferPage/queuePage/queue.page';
import { SemaphorePage } from './component/pipelinePage/backBufferPage/semaphorePage/semaphore.page';
import { CMDBufferPage } from './component/pipelinePage/backBufferPage/cmdBufferPage/cmd.buffer.page';
import { GfxBufferPage } from './component/pipelinePage/backBufferPage/gfxBufferPage/gfx.buffer.page';
import { BarrierPage } from './component/pipelinePage/backBufferPage/barrierPage/barrier.page';
import { MemoryPage } from './component/pipelinePage/backBufferPage/memoryPage/memory.page';
import { AllocationPage } from './component/pipelinePage/backBufferPage/allocationPage/allocation.page';
import { StagePage } from './component/pipelinePage/stagePage/stage.page';
import { AssetPage } from './component/pipelinePage/stagePage/assetPage/asset.page';
import { BLASPage } from './component/pipelinePage/stagePage/blasPage/blas.page';
import { BufferPage } from './component/pipelinePage/stagePage/bufferPage/buffer.page';
import { ClusterBufferPage } from './component/pipelinePage/stagePage/clusterBufferPage/cluster.buffer.page';
import { MeshGeometryPage } from './component/pipelinePage/stagePage/meshGeometryPage/mesh.geometry.page';
import { IndirectCMDPage } from './component/pipelinePage/stagePage/indirectCMDPage/indirect.cmd.page';
import { LightPage } from './component/pipelinePage/stagePage/lightPage/light.page';
import { LODPage } from './component/pipelinePage/stagePage/lodPage/lod.page';
import { MeshPage } from './component/pipelinePage/stagePage/meshPage/mesh.page';
import { SamplerPage } from './component/pipelinePage/stagePage/samplerPage/sampler.page';
import { TexturePage } from './component/pipelinePage/stagePage/texturePage/texture.page';
import { TileBufferPage } from './component/pipelinePage/stagePage/tileBufferPage/tile.buffer.page';
import { TLASPage } from './component/pipelinePage/stagePage/tlasPage/tlas.page';
import { ShaderPage } from './component/pipelinePage/shaderPage/shader.page';
import { InputPage } from './component/pipelinePage/inputPage/input.page';
import { OutputPage } from './component/pipelinePage/outputPage/output.page';
import { DescriptorPage } from './component/pipelinePage/descriptorPage/descriptor.page';
import { CompositionPage } from './component/pipelinePage/descriptorPage/compositionPage/composition.page';
import { DebugPage } from './component/pipelinePage/descriptorPage/debugPage/debug.page';
import { FrameInitPage } from './component/pipelinePage/descriptorPage/frameInit/frame.init.page';
import { GBufferPage } from './component/pipelinePage/descriptorPage/gbufferPage/gbuffer.page';
import { GeoPrepassPage } from './component/pipelinePage/descriptorPage/geoPrepassPage/geo.prepass.page';
import { LightingPage } from './component/pipelinePage/descriptorPage/lightingPage/lighting.page';
import { PostProcessingPage } from './component/pipelinePage/descriptorPage/postProcessing/post.processing.page';
import { RayTracingPage } from './component/pipelinePage/descriptorPage/rayTracingPage/ray.tracing.page';
import { ScenePage } from './component/pipelinePage/descriptorPage/scenePage/scene.page';
import { ShadowPage } from './component/pipelinePage/descriptorPage/shadowPage/shadow.page';
import { SkinPage } from './component/pipelinePage/descriptorPage/skinPage/skin.page';
import { StylingPage } from './component/pipelinePage/descriptorPage/stylingPage/styling.page';
import { VolumetricPage } from './component/pipelinePage/descriptorPage/volumetricPage/volumetric.page';
import { XRPage } from './component/pipelinePage/descriptorPage/xrPage/xr.page';
import { RenderTargetPage } from './component/pipelinePage/renderTargetPage/render.target.page';
import { ApplicationPage } from './component/processPage/applicationPage/application.page';
import { ShellPage } from './component/processPage/shellPage/shell.page';
import { AsyncPage } from './component/processPage/asyncPage/async.page';
import { RPCPage } from './component/processPage/rpcPage/rpc.page';
import { PipePage } from './component/processPage/pipePage/pipe.page';
import { SharedMemoryPage } from './component/processPage/sharedMemoryPage/shared.memory.page';
import { ProjectPage } from './component/projectPage/project.page';

/************ ROUTES **************/

import { AuthGuard } from '@geia/interceptors/auth.guard.interceptor';
import { ParentReadyGuard } from '@geia/interceptors/parent.guard.interceptor';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'pages' },
  {
    path: 'pages',
    component: MachinePage,
    canActivate: [AuthGuard],
    children: [
      { path: 'enterprise', component: EnterprisePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'account', component: AccountPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'account/lvl1account', component: Level1AccountPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'account/lvl2account', component: Level2AccountPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'account/lvl3account', component: Level3AccountPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'account/lvl4account', component: Level4AccountPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'uri', component: UriPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'uri/archiveuri', component: ArchiveURIPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'uri/postgresuri', component: PostgresURIPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'uri/directoryuri', component: DirectoryURIPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'uri/networkuri', component: NetworkURIPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'runtime', component: RuntimePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'runtime/apartment', component: ApartmentPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'runtime/window', component: WindowPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'runtime/softdrive', component: SoftDrivePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'runtime/softpartition', component: SoftPartitionPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'runtime/prompt', component: PromptPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'runtime/health', component: HealthPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'runtime/stats', component: StatsPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'databinding', component: DataBindingPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'databinding/binarybinding', component: BinaryBindingPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'databinding/jsonbinding', component: JSONBindingPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'databinding/xmlbinding', component: XMLBindingPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'databinding/htmlbinding', component: HTMLBindingPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'databinding/qifbinding', component: QIFBindingPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'databinding/postgresbinding', component: PostgresBindingPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'databinding/mongobinding', component: MongoBindingPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'io', component: IOPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'io/accelerator', component: AcceleratorPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'io/iodevice', component: IODevicePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'io/storage', component: StoragePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'io/procmemory', component: ProcessMemoryPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'io/processor', component: ProcessorPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'library', component: LibraryPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'library/object', component: ObjectPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'library/lane', component: LanePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'library/iterator', component: IteratorPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'library/operator', component: OperatorPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'library/value', component: ValuePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'library/return', component: ReturnPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'ux', component: UXPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'ux/resource', component: ResourcePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'ux/control', component: ControlPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'ux/form', component: FormPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'ux/toolbar', component: ToolbarPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'ux/widget', component: WidgetPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'ux/context', component: ContextMenuPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline', component: PipelinePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/backbuffer', component: BackBufferPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/backbuffer/instance', component: InstancePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/backbuffer/surface', component: SurfacePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/backbuffer/device', component: DevicePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/backbuffer/queue', component: QueuePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/backbuffer/semaphore', component: SemaphorePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/backbuffer/cmdbuffer', component: CMDBufferPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/backbuffer/gfxbuffer', component: GfxBufferPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/backbuffer/barrier', component: BarrierPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/backbuffer/memory', component: MemoryPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/backbuffer/allocation', component: AllocationPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/stage', component: StagePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/stage/asset', component: AssetPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/stage/blas', component: BLASPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/stage/buffer', component: BufferPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/stage/clusterbuffer', component: ClusterBufferPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/stage/geometry', component: MeshGeometryPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/stage/indirectcmd', component: IndirectCMDPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/stage/light', component: LightPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/stage/lod', component: LODPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/stage/mesh', component: MeshPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/stage/sampler', component: SamplerPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/stage/texture', component: TexturePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/stage/tilebuffer', component: TileBufferPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/stage/tlas', component: TLASPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/shader', component: ShaderPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/input', component: InputPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/output', component: OutputPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/descriptor', component: DescriptorPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/descriptor/composition', component: CompositionPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/descriptor/debug', component: DebugPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/descriptor/frameinit', component: FrameInitPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/descriptor/gbuffer', component: GBufferPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/descriptor/geoprepass', component: GeoPrepassPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/descriptor/lighting', component: LightingPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/descriptor/postprocessing', component: PostProcessingPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/descriptor/raytracing', component: RayTracingPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/descriptor/scene', component: ScenePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/descriptor/shadow', component: ShadowPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/descriptor/skin', component: SkinPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/descriptor/styling', component: StylingPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/descriptor/volumetric', component: VolumetricPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/descriptor/xr', component: XRPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline/rendertarget', component: RenderTargetPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'process/application', component: ApplicationPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'process/shell', component: ShellPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'process/async', component: AsyncPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'process/rpc', component: RPCPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'process/pipe', component: PipePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'process/sharedmem', component: SharedMemoryPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'project', component: ProjectPage, canActivate: [AuthGuard, ParentReadyGuard] },
    ],
  },
  { path: '**', redirectTo: 'pages' },
];
