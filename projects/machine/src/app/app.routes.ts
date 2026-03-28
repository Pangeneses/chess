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
import { DebugPage } from './component/runtimePage/debugPage/debug.page';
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
import { DevicePage } from './component/IOPage/devicePage/device.page';
import { StoragePage } from './component/IOPage/storagePage/storage.page';
import { MemoryPage } from './component/IOPage/memoryPage/memory.page';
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
import { BitmapPage } from './component/pipelinePage/bitmapPage/bitmap.page';
import { TopologyPage } from './component/pipelinePage/topologyPage/topology.page';
import { PreProcessPage } from './component/pipelinePage/preProcessPage/pre.process.page';
import { PostProcessPage } from './component/pipelinePage/postProcessPage/post.process.page';
import { ComputeKernelPage } from './component/pipelinePage/computeKernelPage/compute.kernel.page';
import { ProcessPage } from './component/processPage/process.page';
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
      { path: 'lvl1account', component: Level1AccountPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'lvl2account', component: Level2AccountPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'lvl3account', component: Level3AccountPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'lvl4account', component: Level4AccountPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'uri', component: UriPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'archiveuri', component: ArchiveURIPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'postgresuri', component: PostgresURIPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'directoryuri', component: DirectoryURIPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'networkuri', component: NetworkURIPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'runtime', component: RuntimePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'apartment', component: ApartmentPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'window', component: WindowPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'softdrive', component: SoftDrivePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'softpartition', component: SoftPartitionPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'prompt', component: PromptPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'debug', component: DebugPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'stats', component: StatsPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'databinding', component: DataBindingPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'binarybinding', component: BinaryBindingPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'jsonbinding', component: JSONBindingPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'xmlbinding', component: XMLBindingPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'htmlbinding', component: HTMLBindingPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'qifbinding', component: QIFBindingPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'postgresbinding', component: PostgresBindingPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'mongobinding', component: MongoBindingPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'io', component: IOPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'accelerator', component: AcceleratorPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'device', component: DevicePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'storage', component: StoragePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'memory', component: MemoryPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'processor', component: ProcessorPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'library', component: LibraryPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'object', component: ObjectPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'lane', component: LanePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'iterator', component: IteratorPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'operator', component: OperatorPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'value', component: ValuePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'return', component: ReturnPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'ux', component: UXPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'resource', component: ResourcePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'control', component: ControlPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'form', component: FormPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'toolbar', component: ToolbarPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'widget', component: WidgetPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'context', component: ContextMenuPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipeline', component: PipelinePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'bitmap', component: BitmapPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'topology', component: TopologyPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'preprocess', component: PreProcessPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'postprocess', component: PostProcessPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'computekernel', component: ComputeKernelPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'process', component: ProcessPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'application', component: ApplicationPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'shell', component: ShellPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'async', component: AsyncPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'rpc', component: RPCPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'pipe', component: PipePage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'sharedmem', component: SharedMemoryPage, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'project', component: ProjectPage, canActivate: [AuthGuard, ParentReadyGuard] },
    ],
  },
  { path: '**', redirectTo: 'pages' },
];
