import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  AfterViewInit,
  Output,
  Input,
  EventEmitter,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { UserService } from '../../../service/userService/user.service';
import { PostService } from '../../../service/postService/post.service';

import { DocumentComponent } from '../../../component/utilityComponents/documentComponent/document.component';

import { environment } from '../../../environments/environment';

import { CatagoryEnum } from '../../../types/enumTypes/enum.types';
import { Thread } from '../../../types/threadTypes/thread.types';

@Component({
  selector: 'app-component-reply',
  imports: [CommonModule, FormsModule, DocumentComponent],
  templateUrl: './reply.component.html',
  styleUrl: './reply.component.scss',
})
export class ReplyComponent implements OnInit {
  @Input() CurrentThread: Thread = {
    ThreadID: '',
    ThreadUserID: '',
    ThreadUserName: '',
    ThreadUserAvatar: '',
    ThreadTitle: '',
    ThreadBody: '',
    ThreadPosts: [],
    ThreadDate: '',
    ThreadAccess: 0,
    ThreadCategory: CatagoryEnum.Unspecified,
    ThreadSubcategory: undefined,
    ThreadHashtags: [],
    ThreadVisibility: true,
  };

  readonly AVATAR_REPO = environment.endpoints.auth.public;

  richTextContent: string = '';

  constructor(
    private userService: UserService,
    private postService: PostService,
  ) {}

  CurrentUser: any = null;

  ngOnInit(): void {
    this.userService.currentUser$.subscribe((userForm) => {
      if (userForm) {
        this.CurrentUser = userForm.getRawValue();

        if (!this.CurrentUser?.ID) {
          this.closeReply.emit();

          return;
        }
      }
    });
  }

  today = new Date();

  @Output() closeReply = new EventEmitter<void>();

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
