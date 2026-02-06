import { CommonModule } from '@angular/common';
import { Component, OnInit, Output, Input, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';

import { UserService } from '../../../service/userService/user.service';
import { PostService } from '../../../service/postService/post.service';

import { DocumentComponent } from '../../../component/utilityComponents/documentComponent/document.component';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';
import { CategoryEnum, UnspecifiedEnum } from '../../../types/enumTypes/enum.types';
import { ThreadExtended } from '../../../types/threadTypes/thread.types';

@Component({
  selector: 'app-component-reply',
  imports: [CommonModule, DocumentComponent],
  templateUrl: './reply.component.html',
  styleUrl: './reply.component.scss',
})
export class ReplyComponent implements OnInit {
  @Input() CurrentThread: ThreadExtended = {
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

  readonly AVATAR_REPO = environment.endpoints.auth.public;

  richTextContent: string = '';

  constructor(
    private userService: UserService,
    private postService: PostService,
    private router: Router,
  ) {}

  CurrentUser: UserExtended | null = null;

  @Output() closeReply = new EventEmitter<void>();

  ngOnInit(): void {
    this.userService.currentUser$.subscribe((user) => {
      this.CurrentUser = user;

      if (this.CurrentUser === null) {
        this.closeReply.emit();
        this.router.navigate(['/']);
        return;
      }
    });
  }

  today = new Date();

  onSubmitReply(): void {
    if (!this.CurrentUser?.ID) {
      alert('Cannot submit reply: missing user ID.');

      this.closeReply.emit();

      return;
    }

    const replyData: any = {
      PostUserID: this.CurrentUser.ID,
      PostThreadID: this.CurrentThread.ThreadID,
      PostBody: this.richTextContent,
      PostDate: this.today.toISOString(),
    };

    this.postService.newReply(replyData).subscribe({
      next: () => {
        this.closeReply.emit();

        this.richTextContent = '';
      },
      error: (err) => {
        console.error('Upload error', err);

        this.closeReply.emit();
      },
    });
  }

  onDeleteReply(): void {
    this.closeReply.emit();
  }
}
