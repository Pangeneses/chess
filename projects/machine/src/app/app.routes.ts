import { Routes } from '@angular/router';

/************ MACHINE **************/
import { MachinePage } from './component/machinePage/machine.page';

/************ PAGES **************/
import { EnterprisePage  } from './component/enterprisePage/enterprise.page';
import { AccountPage  } from './component/accountPage/account.page';
import { Level1AccountPage  } from './component/accountPage/level1AccountPage/level.1.account.page';
import { Level2AccountPage  } from './component/accountPage/level2AccountPage/level.2.account.page';
import { Level3AccountPage  } from './component/accountPage/level3AccountPage/level.3.account.page';
import { Level4AccountPage  } from './component/accountPage/level4AccountPage/level.4.account.page';
import { UriPage  } from './component/uriPage/uri.page';
import { ArchiveURIPage  } from './component/uriPage/archiveURIPage/archive.uri.page';
import { PostgresURIPage  } from './component/uriPage/postgresURIPage/postgres.uri.page';
import { DirectoryURIPage  } from './component/uriPage/directoryURIPage/directory.uri.page';
import { NetworkURIPage  } from './component/uriPage/networkURIPage/network.uri.page';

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
      { path: 'enterprise', component: EnterprisePage , canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'account', component: AccountPage , canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'lvl1account', component: Level1AccountPage , canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'lvl2account', component: Level2AccountPage , canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'lvl3account', component: Level3AccountPage , canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'lvl4account', component: Level4AccountPage , canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'uri', component: UriPage , canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'archiveuri', component: ArchiveURIPage , canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'databaseuri', component: PostgresURIPage , canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'directoryuri', component: DirectoryURIPage , canActivate: [AuthGuard, ParentReadyGuard] },
      { path: 'networkuri', component: NetworkURIPage , canActivate: [AuthGuard, ParentReadyGuard] },
    ],
  },
  { path: '**', redirectTo: 'pages' },
];
