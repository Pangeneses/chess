import { Routes } from '@angular/router';

/*********** SITE **************/

/************ VIDEOS **************/
import { VideosComponent } from './component/videosComponent/videos.component';

/************ STREAM **************/
import { StreamComponent } from './component/streamComponent/stream.component';

export const routes: Routes = [
  { path: '', redirectTo: '/', pathMatch: 'full' },
  { path: 'videos', component: VideosComponent },
  { path: 'streams', component: StreamComponent },
  { path: '**', redirectTo: '' }
];