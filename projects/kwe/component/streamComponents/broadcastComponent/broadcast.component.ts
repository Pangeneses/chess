import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { CategoryComponent } from '../../../component/utilityComponents/categoryComponent/category.component';
import { DocumentComponent } from '../../utilityComponents/documentComponent/document.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { UserService } from '../../../service/userService/user.service';
import { StreamService } from '../../../service/streamService/stream.service';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';
import { RoleEnum, CategoryFilter, CategoryEnum, UnspecifiedEnum } from '../../../types/enumTypes/enum.types';

@Component({
  selector: 'app-component-broadcast',
  imports: [
    CommonModule,
    CategoryComponent,
    DocumentComponent,
    HeaderComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
    FormsModule,
  ],
  templateUrl: './broadcast.component.html',
  styleUrl: './broadcast.component.scss',
})
export class BroadcastComponent implements OnInit {
  readonly JBANNER_REPO = environment.endpoints.cerberus.public + '/jbanner';

  CurrentUser: UserExtended | null = null;

  userRole: RoleEnum = RoleEnum.Unauthorized;

  richTextContent: string = '';

  bannerURL = this.JBANNER_REPO + '/d741b779-9c57-472a-a983-5c1dcaef7426.webp';

  constructor(
    private router: Router,
    private userService: UserService,
    private streamService: StreamService,
  ) {}

  ngOnInit(): void {
    this.userService.currentUser$.subscribe((user) => {
      this.CurrentUser = user;

      if (this.CurrentUser === null) {
        this.router.navigate(['/']);
        return;
      }

      this.userRole = this.CurrentUser?.Role || RoleEnum.Unauthorized;
    });
  }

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

  streamTitle: string = '';

  today = new Date();

  submitStream(): void {
    if (!this.streamTitle || !this.richTextContent) {
      alert('Title and content are required.');

      return;
    }

    if (!this.CurrentUser?.ID) {
      alert('Cannot submit stream: missing user ID.');

      return;
    }

    const streamData: any = {
      StreamUserID: this.CurrentUser.ID,
      StreamTitle: this.streamTitle,
      StreamBody: this.richTextContent,
      StreamCategory: this.categoryFilter,
      StreamDate: this.today.toISOString(),
      StreamHashtags: this.parseHashtags(this.hashtagInput),
    };

    this.streamService.newStream(streamData).subscribe({
      next: () => {
        alert('Stream uploaded!');

        this.router.navigate(['/repository']);
      },
      error: (err) => {
        console.error('Upload error', err);

        if (err.error) {
          console.error('Backend error:', err.error);

          if (err.error.details) {
            console.error('Validation details:', err.error.details);

            alert(
              'Validation failed:\n' +
                Object.entries(err.error.details)
                  .map(([field, info]: any) => `${field}: ${info.message || JSON.stringify(info)}`)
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
  }
}
