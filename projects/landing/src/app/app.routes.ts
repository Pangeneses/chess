import { Routes } from '@angular/router';

/*********** SITE **************/
import { LandingComponent } from '@geia/component/siteComponents/landingComponent/landing.component';
import { AgeGateComponent } from '@geia/component/siteComponents/ageGateComponent/age.gate.component';
import { AccountComponent } from '@geia/component/siteComponents/accountComponent/account.component';

/************ DASHBOARD **************/
import { DashboardComponent } from '@geia/component/dashboardComponents/dashboardComponent/dashboard.component'

/************ ROUTES **************/

import { AuthGuard } from '@geia/interceptors/auth.guard.interceptor';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: '/landing/landing' },
  { path: '/landing/landing', component: LandingComponent },
  { path: '/landing/gate', component: AgeGateComponent },
  { path: '/landing/gate/:shareToken', component: AgeGateComponent },
  { path: '/landing/account', component: AccountComponent },
  { path: '/landing/dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: '**', redirectTo: '/landing/landing' },
];
