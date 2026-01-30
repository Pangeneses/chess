import { Injectable } from '@angular/core';

import { AppStateResetService } from '@kwe/service/appStateResetService/app.state.reset.service';

import { ThreadService } from '../threadService/thread.service';
import { PostService } from '../postService/post.service';
import { ArticleService } from '../articleService/article.service';

@Injectable({ providedIn: 'root' })
export class StrapsStateResetService {

  constructor(
    private appStateResetService: AppStateResetService,
    private threadService: ThreadService,
    private postService: PostService,
    private articleService: ArticleService,
  ) { }

  reset(): void {

    this.appStateResetService.reset();
    this.threadService.clearThreads();
    this.postService.clearPosts();
    this.articleService.clearArticles();

  }
}
