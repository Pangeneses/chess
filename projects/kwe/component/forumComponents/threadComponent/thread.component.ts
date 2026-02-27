import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { TitleComponent } from '../../../component/utilityComponents/titleComponent/title.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { ReplyComponent } from '../replyComponent/reply.component';

import { UserService } from '../../../service/userService/user.service';
import { ThreadService } from '../../../service/threadService/thread.service';
import { PostService } from '../../../service/postService/post.service';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';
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

  CurrentUser: UserExtended | null = null;

  posts: PostExtended[] = [];

  constructor(
    private userService: UserService,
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
    this.userService.currentUser$.subscribe((user) => {
      this.CurrentUser = user;

      if (this.CurrentUser === null) {
        this.router.navigate(['/']);
        return;
      }

      if (!this.thread) return;
      this.fetchPosts();
    });
  }

  postTrackFN(index: number, post: PostExtended): string {
    return post.PostID;
  }

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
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
  replyContent: string = '';

  takeNewReply(): void {
    this.isNewReply = true;
    this.replyContent = '';
  }

  onSubmitReply(): void {
    if (!this.CurrentUser?.ID) {
      alert('Cannot submit reply: missing user ID.');
      return;
    }

    if (!this.thread.ThreadID) {
      alert('Cannot submit reply: missing thread ID.');
      return;
    }

    if (!this.replyContent || this.replyContent.trim().length === 0) {
      alert('Reply content is required.');
      return;
    }

    const replyData = {
      PostUserID: this.CurrentUser.ID,
      PostThreadID: this.thread.ThreadID,
      PostBody: this.replyContent,
      PostDate: new Date().toISOString(),
    };

    this.postService.newReply(replyData).subscribe({
      next: () => {
        this.isNewReply = false;
        this.replyContent = '';

        // Refetch thread and posts
        this.threadService.getThreadByID(this.thread.ThreadID).subscribe({
          next: (updatedThread) => {
            this.thread = updatedThread;

            if (this.thread.ThreadPosts && this.thread.ThreadPosts.length > 0) {
              this.fetchPosts();
            }

            this.cdr.markForCheck();
          },
          error: (err) => {
            console.error('Failed to fetch thread by ID:', err);
          },
        });
      },
      error: (err) => {
        console.error('Reply submission error:', err);
        alert('Failed to submit reply. Please try again.');
      },
    });
  }

  onDiscardReply(): void {
    this.isNewReply = false;
    this.replyContent = '';
  }
}
