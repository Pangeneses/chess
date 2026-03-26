import { Routes } from '@angular/router';

/************ MACHINE **************/
import { MachineComponent } from './component/machineComponent/machine.component';

/************ PAGES **************/
import { EnterprisePageComponent } from './component/EnterprisePage/enterprise.component';
import { AccountPageComponent } from './component/accountPage/account.component';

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
    ],
  },
  { path: '**', redirectTo: 'pages' },
];
