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
import { CollectionComponent } from '@kwe/component/albumComponents/collectionComponent/collection.component';
import { ProduceComponent } from '@kwe/component/albumComponents/produceComponent/produce.component';
import { AlbumComponent } from '@kwe/component/albumComponents/albumComponent/album.component';

/************ ARTISTS **************/
import { ArtistsComponent } from '@kwe/component/artistComponents/artistsComponent/artists.component';
import { ShowcaseComponent } from '@kwe/component/artistComponents/showcaseComponent/showcase.component';
import { ArtistComponent } from '@kwe/component/artistComponents/artistComponent/artist.component';

/************ SHOP **************/
import { VendorsComponent } from '@kwe/component/shopComponents/vendorsComponent/vendors.component';
import { SellComponent } from '@kwe/component/shopComponents/sellComponent/sell.component';
import { ShopComponent } from '@kwe/component/shopComponents/shopComponent/shop.component';

/************ ROUTES **************/

import { AuthGuard } from '@kwe/interceptors/auth.guard.interceptor';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: '/landing/landing' },
  { path: 'landing', component: LandingComponent },
  { path: 'gate', component: AgeGateComponent },
  { path: 'gate/:shareToken', component: AgeGateComponent },
  { path: 'account', component: AccountComponent },
  { path: 'forum', component: ForumComponent, canActivate: [AuthGuard] },
  { path: 'engage', component: EngageComponent, canActivate: [AuthGuard] },
  { path: 'thread', component: ThreadComponent, canActivate: [AuthGuard] },
  { path: 'repository', component: RepositoryComponent, canActivate: [AuthGuard] },
  { path: 'compose', component: ComposeComponent, canActivate: [AuthGuard] },
  { path: 'article', component: ArticleComponent, canActivate: [AuthGuard] },
  { path: 'movies', component: MoviesComponent, canActivate: [AuthGuard] },
  { path: 'record', component: RecordComponent, canActivate: [AuthGuard] },
  { path: 'video', component: VideoComponent, canActivate: [AuthGuard] },
  { path: 'broadcasts', component: BroadcastsComponent, canActivate: [AuthGuard] },
  { path: 'broadcast', component: BroadcastComponent, canActivate: [AuthGuard] },
  { path: 'stream', component: StreamComponent, canActivate: [AuthGuard] },
  { path: 'collection', component: CollectionComponent, canActivate: [AuthGuard] },
  { path: 'produce', component: ProduceComponent, canActivate: [AuthGuard] },
  { path: 'album', component: AlbumComponent, canActivate: [AuthGuard] },
  { path: 'artists', component: ArtistsComponent, canActivate: [AuthGuard] },
  { path: 'showcase', component: ShowcaseComponent, canActivate: [AuthGuard] },
  { path: 'artist', component: ArtistComponent, canActivate: [AuthGuard] },
  { path: 'vendors', component: VendorsComponent, canActivate: [AuthGuard] },
  { path: 'sell', component: SellComponent, canActivate: [AuthGuard] },
  { path: 'shop', component: ShopComponent, canActivate: [AuthGuard] },
  { path: '**', redirectTo: '/landing/landing' },
];
