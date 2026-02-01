import { Routes } from '@angular/router';

/*********** SITE **************/

/************ HOME **************/
import { HeadlinesComponent } from './component/headlinesComponent/headlines.component';

/************ ADMIN **************/

/************ USER **************/

/************ FORUM **************/
import { ForumComponent } from './component/forumComponent/forum.component';
import { ThreadComponent } from './component/threadComponent/thread.component';
import { EngageComponent } from './component/engageComponent/engage.component';

/************ Journal **************/
import { RepositoryComponent } from './component/repositoryComponent/repository.component';
import { ArticleComponent } from './component/articleComponent/article.component';
import { ComposeComponent } from './component/composeComponent/compose.component';

/************ SHOP **************/
import { FeaturedComponent } from './component/featuredComponent/featured.component';
import { AppComponent } from './app.component';

export const routes: Routes = [
  {
    path: '',
    component: AppComponent,
    children: [
      { path: 'headlines', component: HeadlinesComponent },
      { path: 'forum', component: ForumComponent },
      { path: 'thread', component: ThreadComponent },
      { path: 'engage', component: EngageComponent },
      { path: 'repository', component: RepositoryComponent },
      { path: 'article', component: ArticleComponent },
      { path: 'compose', component: ComposeComponent },
      { path: 'featured', component: FeaturedComponent },
    ],
  },
];
