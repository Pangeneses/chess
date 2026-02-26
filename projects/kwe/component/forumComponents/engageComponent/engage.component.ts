import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { CategoryComponent } from '../../../component/utilityComponents/categoryComponent/category.component';
import { TitleComponent } from '../../../component/utilityComponents/titleComponent/title.component'
import { DocumentComponent } from '../../../component/utilityComponents/documentComponent/document.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { UserService } from '../../../service/userService/user.service';
import { AvatarService } from '../../../service/avatarService/avatar.service';
import { ThreadService } from '../../../service/threadService/thread.service';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';
import { CategoryFilter, CategoryEnum, UnspecifiedEnum } from '../../../types/enumTypes/enum.types';

@Component({
  selector: 'app-component-engage',
  imports: [
    CommonModule,
    FormsModule,
    CategoryComponent,
    TitleComponent,
    DocumentComponent,
    HeaderComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './engage.component.html',
  styleUrl: './engage.component.scss',
})
export class EngageComponent implements OnInit {
  readonly AVATAR_REPO = environment.endpoints.auth.public;

  CurrentUser: UserExtended | null = null;

  richTextContent: string = '';

  constructor(
    private userService: UserService,
    private avatarService: AvatarService,
    private router: Router,
    private threadService: ThreadService,
  ) {}

  ngOnInit(): void {
    this.userService.currentUser$.subscribe((user) => {
      this.CurrentUser = user;

      if (this.CurrentUser === null) {
        this.router.navigate(['/']);
        return;
      }

      if (this.CurrentUser.Avatar) {
        this.pictureURL = `${this.AVATAR_REPO}/${this.CurrentUser.Avatar}`;
      } else {
        this.pictureURL = `${this.AVATAR_REPO}/d741b779-9c57-472a-a983-5c1dcaef7426.webp`;
      }
    });
  }

  pictureFile: File | null = null;
  pictureURL = `${this.AVATAR_REPO}/d741b779-9c57-472a-a983-5c1dcaef7426.webp`;

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  categoryFilter: CategoryFilter = {
    category: CategoryEnum.Unspecified,
    subcategory: UnspecifiedEnum.Unspecified,
  };

  onCategoryChanged(filter: CategoryFilter): void {
    this.categoryFilter = filter;
  }

  hashtagInput: string = '';

  CategoryTrackFN(index: number, category: { label: string; value: string }): string {
    return category.value;
  }

  onHashtagInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;

    const cleaned = raw.replace(/[^#a-zA-Z0-9 ]/g, '');

    this.hashtagInput = cleaned
      .split(/\s+/)
      .filter(Boolean)
      .map((tag) => (tag.startsWith('#') ? tag : '#' + tag))
      .join(' ');
  }

  onHashtagKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Backspace') {
      const val = this.hashtagInput;
      const cursor = (event.target as HTMLInputElement).selectionStart ?? val.length;

      if (cursor >= 2 && val[cursor - 2] === ' ' && val[cursor - 1] === '#') {
        event.preventDefault();
        this.hashtagInput = val.slice(0, cursor - 2) + val.slice(cursor);
      }
    }
  }

  parseHashtags(raw: string): string[] {
    if (!raw) return [];

    return raw
      .split(/[\s,]+/)
      .map((tag) => tag.trim())
      .filter((tag) => /^#[A-Za-z0-9]{1,29}$/.test(tag))
      .slice(0, 5);
  }

  access = 0;

  onAccessChange() {
    if (this.access > 60) {
      this.access = 60;
    } else if (this.access < 0) {
      this.access = 0;
    }
  }

  threadTitle: string = '';

  showPlaceholder = true;

  onFocus() {
    this.showPlaceholder = false;
  }

  onBlur(event: FocusEvent) {
    const content = (event.target as HTMLElement).textContent?.trim() || '';
    this.threadTitle = content;
    this.showPlaceholder = content === '';
  }

  onInput(event: Event) {
    const content = (event.target as HTMLElement).textContent?.trim() || '';
    this.threadTitle = content;
    this.showPlaceholder = content === '';
  }

  today = new Date();

  submitThread(): void {
    if (!this.threadTitle || !this.richTextContent) {
      alert('Title and content are required.');
      return;
    }

    if (!this.CurrentUser?.ID) {
      alert('Cannot submit thread: missing user ID.');
      return;
    }

    if (this.categoryFilter.category === CategoryEnum.Unspecified) {
      alert('Cannot submit thread: required catagory selection.');
      return;
    }

    if (
      this.categoryFilter.subcategory === 'Unspecified' &&
      !(
        this.categoryFilter.category === CategoryEnum.ReDS ||
        this.categoryFilter.category === CategoryEnum.HoRD
      )
    ) {
      alert('Cannot submit thread: required subcatagory selection.');
      return;
    }

    const threadData: any = {
      ThreadUserID: this.CurrentUser.ID,
      ThreadTitle: this.threadTitle,
      ThreadBody: this.richTextContent,
      ThreadCategory: this.categoryFilter,
      ThreadHashtags: this.parseHashtags(this.hashtagInput),
      ThreadAccess: this.access,
      ThreadDate: this.today.toISOString(),
    };

    const finalizeAndPost = (imageFilename: string | null) => {
      if (imageFilename) {
        threadData.ThreadImage = imageFilename;
      }

      this.threadService.newThread(threadData).subscribe({
        next: () => {
          alert('Thread uploaded!');
          this.router.navigate(['/forum']);
        },
        error: (err) => {
          console.error('Upload error', err);

          if (err.error) {
            if (err.error.details) {
              alert(
                'Validation failed:\n' +
                  Object.entries(err.error.details)
                    .map(
                      ([field, info]: any) => `${field}: ${info.message || JSON.stringify(info)}`,
                    )
                    .join('\n'),
              );
            } else {
              alert('Upload failed: ' + (err.error.error || 'Unknown server error.'));
            }
          } else if (err.message) {
            alert('Upload failed: ' + err.message);
          } else {
            alert('Upload failed: Unknown error');
          }
        },
      });
    };

    if (this.pictureFile) {
      this.avatarService.sendImageFileToServer(this.pictureFile).subscribe({
        next: (res: any) => {
          const imageFilename = res?.file?.filename;
          finalizeAndPost(imageFilename);
        },
        error: (err) => {
          console.error('Image upload error', err);
          alert('Image upload failed.');
        },
      });
    } else {
      finalizeAndPost(null);
    }
  }
}
