import { Routes } from '@angular/router';

/*********** SITE **************/
import { LandingComponent } from '@geia/component/siteComponents/landingComponent/landing.component';
import { AgeGateComponent } from '@geia/component/siteComponents/ageGateComponent/age.gate.component';
import { AccountComponent } from '@geia/component/siteComponents/accountComponent/account.component';

/************ DASHBOARD **************/
import { DashboardComponent } from 'src/app/component/dashboardComponents/dashboardComponent/dashboard.component';

/************ ROUTES **************/

import { AuthGuard } from '@geia/interceptors/auth.guard.interceptor';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'landing' },
  { path: 'landing', component: LandingComponent },
  { path: 'gate', component: AgeGateComponent },
  { path: 'gate/:shareToken', component: AgeGateComponent },
  { path: 'account', component: AccountComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: '**', redirectTo: 'landing' },
];
