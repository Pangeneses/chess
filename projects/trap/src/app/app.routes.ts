import { Routes } from '@angular/router';

/*********** SITE **************/

/************ VIDEOS **************/
import { VideoComponent } from './component/videoComponent/video.component';

/************ STREAM **************/
import { StreamComponent } from './component/streamComponent/stream.component';

export const routes: Routes = [
  { path: '', redirectTo: '/', pathMatch: 'full' },
  { path: 'videos', component: VideoComponent },
  { path: 'streams', component: StreamComponent },
  { path: '**', redirectTo: '' }
];