import { Injectable } from '@angular/core';

import { AuthService } from '../authService/auth.service';

import { UserService } from '../../service/userService/user.service';
import { UsersService } from '../usersService/users.service';
import { ArtistService } from '../../service/artistService/artist.service';
import { ThreadService } from '../../service/threadService/thread.service';
import { PostService } from '../../service/postService/post.service';
import { ArticleService } from '../../service/articleService/article.service';
import { VideoService } from '../../service/videoService/video.service';
import { StreamService } from '../../service/streamService/stream.service';
import { AlbumService } from '../../service/albumService/album.service';
import { ShopService } from '../../service/shopService/shop.service';

@Injectable({ providedIn: 'root' })
export class Reset {
  constructor(
    private authService: AuthService,
    private userService: UserService,
    private usersService: UsersService,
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
    this.authService.clearToken();
    this.userService.clearCurrentUser();
    this.userService.setCurrentUser(null);
    this.usersService.clearCurrentUsers();
    this.usersService.clearCurrentUsers();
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
