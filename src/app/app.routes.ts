import { Routes } from '@angular/router';

/*********** SITE **************/
import { LandingComponent } from './component/site/landing/landing.component';
import { SiteComponent } from './component/source/site/site.component';

/************ ROUTES **************/

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: '/landing' },
  { path: 'landing', component: LandingComponent },
  { path: 'site', component: SiteComponent },
  { path: '**', redirectTo: '/landing' },
];
