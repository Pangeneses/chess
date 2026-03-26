import { Routes } from '@angular/router';

/************ MACHINE **************/
import { MachineComponent } from './component/machineComponent/machine.component';

/************ PAGES **************/
import { EnterprisePageComponent } from './component/EnterprisePage/enterprise.component';
import { AccountPageComponent } from './component/accountPage/account.component';

/************ ROUTES **************/

import { AuthGuard } from '@geia/interceptors/auth.guard.interceptor';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'pages' },
  { path: 'machine/pages/', pathMatch: 'prefix', redirectTo: 'pages' },
  {
    path: 'pages',
    component: MachineComponent,
    canActivate: [AuthGuard],
      children: [      
      { path: '', pathMatch: 'full', redirectTo: 'enterprise' },
      { path: 'enterprise', component: EnterprisePageComponent, canActivate: [AuthGuard] },
      { path: 'account', component: AccountPageComponent, canActivate: [AuthGuard] },
    ],
  },
  { path: '**', redirectTo: 'pages' },
];
