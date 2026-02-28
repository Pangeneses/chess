import { Injectable } from '@angular/core';

import { AppStateResetService } from '@kwe/service/appStateResetService/app.state.reset.service';

import { UserService } from '@kwe/service/userService/user.service';
import { ArtistService } from '@kwe/service/artistService/artist.service';
import { ThreadService } from '@kwe/service/threadService/thread.service';
import { PostService } from '@kwe/service/postService/post.service';
import { ArticleService } from '@kwe/service/articleService/article.service';
import { VideoService } from '@kwe/service/videoService/video.service';
import { StreamService } from '@kwe/service/streamService/stream.service';
import { AlbumService } from '@kwe/service/albumService/album.service';
import { ShopService } from '@kwe/service/shopService/shop.service';

@Injectable({ providedIn: 'root' })
export class Reset {
  constructor(
    private appStateResetService: AppStateResetService,
    private userService: UserService,
    private artistService: ArtistService,
    private threadService: ThreadService,
    private postService: PostService,
    private articleService: ArticleService,
    private videoService: VideoService,
    private streamService: StreamService,
    private albumService: AlbumService,
    private shopService: ShopService
  ) {}

  reset(): void {
    this.appStateResetService.reset();
    this.userService.clearCurrentUser();
    this.artistService.clearArtists();
    this.threadService.clearThreads();
    this.postService.clearPosts();
    this.articleService.clearArticles();
    this.videoService.clearVideos();
    this.streamService.clearStreams();    
    this.albumService.clearAlbums();    
    this.shopService.clearShops();
  }
}
