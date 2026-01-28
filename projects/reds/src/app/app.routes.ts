import { Routes } from '@angular/router';

/*********** SITE **************/

/************ HOME **************/
import { HeadlinesComponent } from './component/headlinesComponent/headlines.component';

/************ ADMIN **************/

/************ USER **************/

/************ FORUM **************/
import { FIndexComponent } from './component/findexComponent/findex.component';
import { FReaderComponent } from './component/freaderComponent/freader.component';
import { FNewComponent } from './component/fnewComponent/fnew.component';

/************ Journal **************/
import { AIndexComponent } from './component/aindexComponent/aindex.component';
import { AReaderComponent } from './component/areaderComponent/areader.component';
import { ANewComponent } from './component/anewComponent/anew.component';

/************ SHOP **************/
import { FeaturedComponent } from './component/featuredComponent/featured.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: '/landing' },
  { path: 'landing', redirectTo: '/', pathMatch: 'full' }, // Allow /landing to work
  { path: 'home', redirectTo: '/', pathMatch: 'full' },    // Allow /home to work
  { path: 'headlines', component: HeadlinesComponent },
  { path: 'findex', component: FIndexComponent },
  { path: 'freader', component: FReaderComponent },
  { path: 'fnew', component: FNewComponent },
  { path: 'aindex', component: AIndexComponent },
  { path: 'areader', component: AReaderComponent },
  { path: 'anew', component: ANewComponent },
  { path: 'featured', component: FeaturedComponent },
  { path: '**', redirectTo: '' }
];