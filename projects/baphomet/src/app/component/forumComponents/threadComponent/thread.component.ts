import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { ReplyComponent } from '../replyComponent/reply.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { ThreadService } from '@kwe/service/threadService/thread.service';
import { PostService } from '@kwe/service/postService/post.service';

import { environment } from '@kwe/environments/environment';

import { Thread } from '@kwe/types/threadTypes/thread.types';
import { Post } from '@kwe/types/postTypes/post.types';
import { EnumCategory } from '@kwe/types/enumTypes/enum.types';

@Component({
  selector: 'app-component-thread',
  imports: [
    CommonModule,
    HeaderComponent,
    ReplyComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './thread.component.html',
  styleUrls: ['./thread.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ThreadComponent implements OnInit {

  readonly AVATAR_REPO = environment.endpoints.auth.public;

  thread: Thread = {
    ThreadID: '',
    ThreadUserID: '',
    ThreadUserName: '',
    ThreadUserAvatar: '',
    ThreadTitle: '',
    ThreadBody: '',
    ThreadPosts: [],
    ThreadDate: '',
    ThreadAccess: 0,
    ThreadCategory: EnumCategory.Unspecified,
    ThreadHashtags: []
  };

  posts: Post[] = [];

  postTrackFN(index: number, post: Post): string {

    console.log(post.PostID);

    return post.PostID;

  }

  CleanNBSP(text: string): string {

    return text?.replace(/\u00A0/g, ' ') ?? '';

  }

  constructor(
    private threadService: ThreadService,
    private postService: PostService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {

    const navigation = this.router.currentNavigation();

    const state = navigation?.extras?.state;

    if (state?.['thread']) {

      this.thread = state['thread'] as Thread;

    } else {

      console.error('No thread in router state');

      this.router.navigate(['/']);

    }

  }

  ngOnInit(): void {

    if (!this.thread) return;

    this.fetchPosts();

  }

  fetchPosts() {

    const postIDs = this.thread.ThreadPosts;

    console.log(postIDs);

    this.postService.fetchPosts(postIDs).subscribe({
      next: () => {

        const posts = this.postService.getCurrentPosts();

        console.log(posts);

        if (posts) {

          this.posts.length = 0;

          this.posts = [...posts];

          this.cdr.markForCheck();

        }

      },
      error: (err) => {

        console.error('Failed to fetch posts', err);

      }

    });

  }

  isNewReply = false;

  takeNewReply(): void {

    this.isNewReply = true;

  }

  onNewReply(): void {

    this.isNewReply = false;

    this.threadService.getThreadByID(this.thread.ThreadID).subscribe({
      next: (updatedThread) => {

        this.thread = updatedThread;

        this.fetchPosts();

      },
      error: (err) => {

        console.error('Failed to fetch thread by ID:', err);

      },

    });

  }

  onDiscardReply() {
    this.isNewReply = false;
  }

}
