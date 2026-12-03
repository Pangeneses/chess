import { Routes } from '@angular/router';

/*********** SITE **************/
import { LandingComponent } from './component/site/landing/landing.component';
import { ChessComponent } from './component/chess/chess.component';

/************ ROUTES **************/

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: '/landing' },
  { path: 'landing', component: LandingComponent },
  { path: 'chess', component: ChessComponent },
  { path: '**', redirectTo: '/landing' },
];
