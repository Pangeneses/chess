import { Routes } from '@angular/router';

/*********** SITE **************/
import { LandingComponent } from './component/site/landing/landing.component';

/************ ROUTES **************/

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: '/landing' },
  { path: 'landing', component: LandingComponent },
  { path: '**', redirectTo: '/landing' },
];
