import { Routes } from '@angular/router';

/*********** SITE **************/
import { LandingComponent } from '@kwe/component/siteComponents/landingComponent/landing.component';
import { AgeGateComponent } from '@kwe/component/siteComponents/ageGateComponent/age.gate.component';
import { AccountComponent } from '@kwe/component/siteComponents/accountComponent/account.component';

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

/************ ARTISTS **************/
import { ArtistsComponent } from '@kwe/component/artistComponents/artistsComponent/artists.component';
import { ShowcaseComponent } from '@kwe/component/artistComponents/showcaseComponent/showcase.component';
import { ArtistComponent } from '@kwe/component/artistComponents/artistComponent/artist.component';

/************ SHOP **************/
import { VendorsComponent } from '@kwe/component/shopComponents/vendorsComponent/vendors.component';
import { SellComponent } from '@kwe/component/shopComponents/sellComponent/sell.component';
import { ShopComponent } from '@kwe/component/shopComponents/shopComponent/shop.component';

/************ ROUTES **************/

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: '/landing' },
  { path: 'landing', component: LandingComponent },  
  { path: 'gate', component: AgeGateComponent },
  { path: 'gate/:shareToken', component: AgeGateComponent },
  { path: 'account', component: AccountComponent },
  { path: 'forum', component: ForumComponent },
  { path: 'engage', component: EngageComponent },
  { path: 'thread', component: ThreadComponent },
  { path: 'repository', component: RepositoryComponent },
  { path: 'compose', component: ComposeComponent },
  { path: 'article', component: ArticleComponent },
  { path: 'movies', component: MoviesComponent },
  { path: 'record', component: RecordComponent },
  { path: 'video', component: VideoComponent },
  { path: 'broadcasts', component: BroadcastsComponent },
  { path: 'broadcast', component: BroadcastComponent },
  { path: 'stream', component: StreamComponent },
  { path: 'collection', component: CollectionComponent },
  { path: 'produce', component: ProduceComponent },
  { path: 'album', component: AlbumComponent },
  { path: 'artists', component: ArtistsComponent },
  { path: 'showcase', component: ShowcaseComponent },
  { path: 'artist', component: ArtistComponent },
  { path: 'vendors', component: VendorsComponent },
  { path: 'sell', component: SellComponent },
  { path: 'shop', component: ShopComponent },
  { path: '**', redirectTo: '/landing' } 
];
