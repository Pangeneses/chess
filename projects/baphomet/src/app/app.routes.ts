import { Routes } from '@angular/router';

/*********** SITE **************/

/************ FORUM **************/
import { ForumComponent } from '@kwe/component/forumComponents/forumComponent/forum.component';
import { ThreadComponent } from '@kwe/component/forumComponents/threadComponent/thread.component';
import { EngageComponent } from '@kwe/component/forumComponents/engageComponent/engage.component';

/************ JOURNAL **************/
import { RepositoryComponent } from '@kwe/component/articleComponents/repositoryComponent/repository.component';
import { ArticleComponent } from '@kwe/component/articleComponents/articleComponent/article.component';
import { ComposeComponent } from '@kwe/component/articleComponents/composeComponent/compose.component';

/************ VIDEO **************/
import { MoviesComponent } from '@kwe/component/videoComponents/moviesComponent/movies.component';
import { VideoComponent } from '@kwe/component/videoComponents/videoComponent/video.component';
import { RecordComponent } from '@kwe/component/videoComponents/recordComponent/record.component';

/************ STREAM **************/
import { BroadcastsComponent } from '@kwe/component/streamComponents/broadcastsComponent/broadcasts.component';
import { BroadcastComponent } from '@kwe/component/streamComponents/broadcastComponent/broadcast.component';
import { StreamComponent } from '@kwe/component/streamComponents/streamComponent/stream.component';

/************ MUSIC **************/
import { CollectionComponent } from '@kwe/component/musicComponents/collectionComponent/collection.component';
import { ProduceComponent } from '@kwe/component/musicComponents/produceComponent/produce.component';
import { AlbumComponent } from '@kwe/component/musicComponents/albumComponent/album.component';

/************ SHOP **************/
import { VendorsComponent } from '@kwe/component/shopComponents/vendorsComponent/vendors.component';
import { SellComponent } from '@kwe/component/shopComponents/sellComponent/sell.component';
import { ShopComponent } from '@kwe/component/shopComponents/shopComponent/shop.component';

/************ ROUTES **************/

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
  { path: 'broadcasts', component: BroadcastsComponent },
  { path: 'broadcast', component: BroadcastComponent },
  { path: 'stream', component: StreamComponent },
  { path: 'vendors', component: VendorsComponent },
  { path: 'collection', component: CollectionComponent },
  { path: 'produce', component: ProduceComponent },
  { path: 'album', component: AlbumComponent },
  { path: 'sell', component: SellComponent },
  { path: 'shop', component: ShopComponent },
  { path: '**', redirectTo: '' }
];