import { Routes } from '@angular/router';

/*********** SITE **************/

/************ FORUM **************/
import { ForumComponent } from './component/forumComponents/forumComponent/forum.component';
import { ThreadComponent } from './component/forumComponents/threadComponent/thread.component';
import { EngageComponent } from './component/forumComponents/engageComponent/engage.component';

/************ JOURNAL **************/
import { RepositoryComponent } from './component/articleComponents/repositoryComponent/repository.component';
import { ArticleComponent } from './component/articleComponents/articleComponent/article.component';
import { ComposeComponent } from './component/articleComponents/composeComponent/compose.component';

/************ VIDEO **************/
import { MoviesComponent } from './component/videoComponents/moviesComponent/movies.component';
import { VideoComponent } from './component/videoComponents/videoComponent/video.component';
import { RecordComponent } from './component/videoComponents/recordComponent/record.component';

/************ STREAM **************/
import { StreamComponent } from './component/streamComponents/streamComponent/stream.component';



/************ SHOP **************/

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: '/' },
  { path: 'forum', component: ForumComponent },
  { path: 'thread', component: ThreadComponent },
  { path: 'engage', component: EngageComponent },
  { path: 'repository', component: RepositoryComponent },
  { path: 'article', component: ArticleComponent },
  { path: 'compose', component: ComposeComponent },
  { path: 'movies', component: MoviesComponent },
  { path: 'video', component: VideoComponent },
  { path: 'record', component: RecordComponent },
  { path: 'stream', component: StreamComponent },
  { path: '**', redirectTo: '' }
];