import { Routes } from '@angular/router';

/*********** SITE **************/

/************ HOME **************/
import { HeadlinesComponent } from './component/headlinesComponent/headlines.component';

/************ ADMIN **************/

/************ USER **************/

/************ FORUM **************/
import { FIndexComponent } from './component/findexComponent/findex.component';
import { FNewComponent } from './component/fnewComponent/fnew.component';

/************ Journal **************/
import { AIndexComponent } from './component/aindexComponent/aindex.component';
import { ANewComponent } from './component/anewComponent/anew.component';

/************ SHOP **************/
import { FeaturedComponent } from './component/featuredComponent/featured.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: '/' },
  { path: 'findex', component: FIndexComponent },
  { path: 'fnew', component: FNewComponent },
  { path: 'aindex', component: AIndexComponent },
  { path: 'anew', component: ANewComponent },
  { path: '**', redirectTo: '' }
];