import { Routes } from '@angular/router';

/************ MACHINE **************/
import { MachineComponent } from './component/machineComponent/machine.component';

/************ ROUTES **************/

import { AuthGuard } from '@geia/interceptors/auth.guard.interceptor';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'machine' },
  { path: 'machine', component: MachineComponent, canActivate: [AuthGuard] },
  { path: '**', redirectTo: 'machine' },
];
