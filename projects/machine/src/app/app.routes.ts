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
  { path: '/landing/landing', component: LandingComponent },
  { path: '/landing/gate', component: AgeGateComponent },
  { path: '/landing/gate/:shareToken', component: AgeGateComponent },
  { path: '/landing/account', component: AccountComponent },
  { path: '/landing/forum', component: ForumComponent, canActivate: [AuthGuard] },
  { path: '/landing/engage', component: EngageComponent, canActivate: [AuthGuard] },
  { path: '/landing/thread', component: ThreadComponent, canActivate: [AuthGuard] },
  { path: '/landing/repository', component: RepositoryComponent, canActivate: [AuthGuard] },
  { path: '/landing/compose', component: ComposeComponent, canActivate: [AuthGuard] },
  { path: '/landing/article', component: ArticleComponent, canActivate: [AuthGuard] },
  { path: '/landing/movies', component: MoviesComponent, canActivate: [AuthGuard] },
  { path: '/landing/record', component: RecordComponent, canActivate: [AuthGuard] },
  { path: '/landing/video', component: VideoComponent, canActivate: [AuthGuard] },
  { path: '/landing/broadcasts', component: BroadcastsComponent, canActivate: [AuthGuard] },
  { path: '/landing/broadcast', component: BroadcastComponent, canActivate: [AuthGuard] },
  { path: '/landing/stream', component: StreamComponent, canActivate: [AuthGuard] },
  { path: '/landing/collection', component: CollectionComponent, canActivate: [AuthGuard] },
  { path: '/landing/produce', component: ProduceComponent, canActivate: [AuthGuard] },
  { path: '/landing/album', component: AlbumComponent, canActivate: [AuthGuard] },
  { path: '/landing/artists', component: ArtistsComponent, canActivate: [AuthGuard] },
  { path: '/landing/showcase', component: ShowcaseComponent, canActivate: [AuthGuard] },
  { path: '/landing/artist', component: ArtistComponent, canActivate: [AuthGuard] },
  { path: '/landing/vendors', component: VendorsComponent, canActivate: [AuthGuard] },
  { path: '/landing/sell', component: SellComponent, canActivate: [AuthGuard] },
  { path: '/landing/shop', component: ShopComponent, canActivate: [AuthGuard] },
  { path: '**', redirectTo: '/landing/landing' },
];
