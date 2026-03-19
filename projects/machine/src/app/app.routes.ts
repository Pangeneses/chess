import { Routes } from '@angular/router';

/*********** SITE **************/
import { LandingComponent } from '@geia/component/siteComponents/landingComponent/landing.component';
import { AgeGateComponent } from '@geia/component/siteComponents/ageGateComponent/age.gate.component';
import { AccountComponent } from '@geia/component/siteComponents/accountComponent/account.component';

/************ DASHBOARD **************/

/************ ROUTES **************/

import { AuthGuard } from '@geia/interceptors/auth.guard.interceptor';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: '/machine/landing' },
  { path: '/machine/landing', component: LandingComponent },
  { path: '/machine/gate', component: AgeGateComponent },
  { path: '/machine/gate/:shareToken', component: AgeGateComponent },
  { path: '/machine/account', component: AccountComponent },
  { path: '**', redirectTo: '/machine/landing' },
];
