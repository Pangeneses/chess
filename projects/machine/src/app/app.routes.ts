import { Routes } from '@angular/router';

/************ MACHINE **************/
import { MachineComponent } from './component/machineComponent/machine.component';

/************ PAGES **************/
import { EnterprisePageComponent } from './component/EnterprisePage/enterprise.component';
import { AccountPageComponent } from './component/accountPage/account.component';
import { Level1AccountPageComponent } from './component/level1AccountPage/level.1.account.component';
import { Level2AccountPageComponent } from './component/level2AccountPage/level.2.account.component';
import { Level3AccountPageComponent } from './component/level3AccountPage/level.3.account.component';
import { Level4AccountPageComponent } from './component/level4AccountPage/level.4.account.component';
import { UriPageComponent } from './component/uriPage/uri.component';
import { ArchiveURIPageComponent } from './component/archiveURIPage/archive.uri.component';
import { PostgresURIPageComponent } from './component/postgresURIPage/postgres.uri.component';
import { DirectoryURIPageComponent } from './component/directoryURIPage/directory.uri.component';
import { NetworkURIPageComponent } from './component/networkURIPage/network.uri.component';

/************ ROUTES **************/

import { AuthGuard } from '@geia/interceptors/auth.guard.interceptor';
import { ParentReadyGuard } from '@geia/interceptors/parent.guard.interceptor';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'pages' },
  {
    path: 'pages',
    component: MachineComponent,
    canActivate: [AuthGuard],
    children: [
      { path: 'enterprise', component: EnterprisePageComponent, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'account', component: AccountPageComponent, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'lvl1account', component: Level1AccountPageComponent, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'lvl2account', component: Level2AccountPageComponent, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'lvl3account', component: Level3AccountPageComponent, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'lvl4account', component: Level4AccountPageComponent, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'uri', component: UriPageComponent, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'archiveuri', component: ArchiveURIPageComponent, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'databaseuri', component: PostgresURIPageComponent, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'directoryuri', component: DirectoryURIPageComponent, canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'networkuri', component: NetworkURIPageComponent, canActivate: [AuthGuard, ParentReadyGuard] },
    ],
  },
  { path: '**', redirectTo: 'pages' },
];
