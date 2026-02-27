import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { TitleComponent } from '../../../component/utilityComponents/titleComponent/title.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { ReplyComponent } from '../replyComponent/reply.component';

import { ThreadService } from '../../../service/threadService/thread.service';
import { PostService } from '../../../service/postService/post.service';

import { environment } from '../../../environments/environment';

import { CategoryEnum, UnspecifiedEnum } from '../../../types/enumTypes/enum.types';
import { ThreadExtended } from '../../../types/threadTypes/thread.types';
import { PostExtended } from '../../../types/postTypes/post.types';

@Component({
  selector: 'app-component-thread',
  imports: [
    FormsModule,
    CommonModule,
    HeaderComponent,
    TitleComponent,
    ReplyComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './thread.component.html',
  styleUrls: ['./thread.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThreadComponent implements OnInit {
  readonly AVATAR_REPO = environment.endpoints.auth.public;

  thread: ThreadExtended = {
    ThreadID: '',
    ThreadUserID: '',
    ThreadUsername: '',
    ThreadAvatar: '',
    ThreadTitle: '',
    ThreadBody: '',
    ThreadPosts: [],
    ThreadDate: '',
    ThreadAccess: 0,
    ThreadCategory: {
      category: CategoryEnum.Unspecified,
      subcategory: UnspecifiedEnum.Unspecified,
    },
    ThreadHashtags: [],
    ThreadVisibility: true,
  };

  posts: PostExtended[] = [];

  postTrackFN(index: number, post: PostExtended): string {
    return post.PostID;
  }

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }

  constructor(
    private threadService: ThreadService,
    private postService: PostService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {
    const navigation = this.router.currentNavigation();
    const state = navigation?.extras?.state;

    if (state?.['thread']) {
      this.thread = state['thread'] as ThreadExtended;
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

    this.postService.fetchPosts(postIDs).subscribe({
      next: (posts) => {
        this.posts = [...posts];
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Failed to fetch posts', err);
      },
    });
  }

  isNewReply = false;

  takeNewReply(): void {
    this.isNewReply = true;
  }

onNewReply(): void {
  this.isNewReply = false;

  console.log('Current thread:', this.thread);
  console.log('Thread ID:', this.thread.ThreadID);

  if (!this.thread.ThreadID) {
    console.error('No thread ID available');
    return;
  }

  this.threadService.getThreadByID(this.thread.ThreadID).subscribe({
    next: (updatedThread) => {
      console.log('Updated thread response:', updatedThread);
      console.log('Updated ThreadPosts:', updatedThread.ThreadPosts); // ADD THIS
      
      this.thread = updatedThread;

      if (this.thread.ThreadPosts && this.thread.ThreadPosts.length > 0) {
        console.log('Fetching posts with IDs:', this.thread.ThreadPosts); // ADD THIS
        this.fetchPosts();
      } else {
        console.log('No posts to fetch'); // ADD THIS
      }
      
      this.cdr.markForCheck();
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
