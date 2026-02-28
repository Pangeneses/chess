import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive } from '@angular/router';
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

  CurrentThread: ThreadExtended | null = null;
  CurrentUser: UserExtended | null = null;
  posts: PostExtended[] = [];
  loading = true;
  error: string | null = null;

  constructor(
    private userService: UserService,
    private threadService: ThreadService,
    private postService: PostService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    const navigation = this.router.currentNavigation();
    const stateThread = navigation?.extras?.state?.['thread'] || history.state?.thread;

    if (stateThread) {
      this.CurrentThread = stateThread;
      this.loading = false;
      this.setupUserSubscription();
      return;
    }

    this.route.queryParams.subscribe((params) => {
      const threadID = params['id'];

      if (threadID) {
        this.loadThread(threadID);
      } else {
        this.error = 'No Thread ID provided.';
        this.loading = false;
      }
    });
  }

  loadThread(threadID: string) {
    this.loading = true;

    this.threadService.getThreadByID(threadID).subscribe({
      next: (threadData) => {
        if (!threadData) {
          this.error = 'Thread not found.';
          this.loading = false;
          return;
        }

        this.CurrentThread = threadData;
        this.loading = false;

        console.log(this.CurrentThread);

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading thread:', err);
        this.error = 'Failed to load thread.';
        this.loading = false;
      },
    });
  }

  setupUserSubscription(): void {
    this.userService.currentUser$.subscribe((user) => {
      this.CurrentUser = user;

      const isSharedLink = sessionStorage.getItem('isSharedLink') === 'true';

      if (this.CurrentUser === null && !isSharedLink) {
        this.router.navigate(['/landing']);
        return;
      }

      if (this.CurrentThread && this.CurrentThread.ThreadPosts?.length > 0) {
        this.fetchPosts();
      }
    });
  }

  async newLink() {
    if (!this.CurrentThread) return;

    const baseUrl = window.location.origin;
    const payload = `thread|${this.CurrentThread.ThreadID}`;
    const shareToken = btoa(payload);
    const shareUrl = `${baseUrl}/gate/${shareToken}`;

    try {
      await navigator.clipboard.writeText(shareUrl);
      alert('Share link copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  }

  postTrackFN(index: number, post: PostExtended): string {
    return post.PostID;
  }

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }

  fetchPosts() {
    if (!this.CurrentThread?.ThreadPosts) return;

    const postIDs = this.CurrentThread.ThreadPosts;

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

    if (!this.CurrentThread?.ThreadID) {
      alert('Cannot submit reply: missing thread ID.');
      return;
    }

    if (!this.replyContent || this.replyContent.trim().length === 0) {
      alert('Reply content is required.');
      return;
    }

    const replyData = {
      PostUserID: this.CurrentUser.ID,
      PostThreadID: this.CurrentThread.ThreadID,
      PostBody: this.replyContent,
      PostDate: new Date().toISOString(),
    };

    this.postService.newReply(replyData).subscribe({
      next: () => {
        this.isNewReply = false;
        this.replyContent = '';

        // Refetch thread and posts
        if (!this.CurrentThread?.ThreadID) return;

        this.threadService.getThreadByID(this.CurrentThread.ThreadID).subscribe({
          next: (response) => {
            const updatedThread = response.Thread || response;
            this.CurrentThread = updatedThread;

            if (this.CurrentThread!.ThreadPosts && this.CurrentThread!.ThreadPosts.length > 0) {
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
