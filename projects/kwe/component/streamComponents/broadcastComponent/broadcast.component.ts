import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { CategoryComponent } from '../../utilityComponents/categoryComponent/category.component';
import { DocumentComponent } from '../../utilityComponents/documentComponent/document.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { UserService } from '../../../service/userService/user.service';
import { StreamService } from '../../../service/streamService/stream.service';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';
import {
  RoleEnum,
  CategoryFilter,
  CategoryEnum,
  UnspecifiedEnum,
} from '../../../types/enumTypes/enum.types';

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
  readonly VIDEO_REPO = environment.endpoints.cerberus.public + '/stream';

  CurrentUser: UserExtended | null = null;

  userRole: RoleEnum = RoleEnum.Unauthorized;

  richTextContent: string = '';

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

  streamFile: File | null = null;
  streamURL = this.VIDEO_REPO + '/ReDS.mp4';

  @ViewChild('streamPlayer') streamPlayer!: ElementRef<HTMLVideoElement>;

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  toggleFullscreen(event: Event): void {
    event.stopPropagation();

    const streamElement = this.streamPlayer.nativeElement;

    if (!document.fullscreenElement) {
      streamElement.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  }

  onFileSelectTriggered(): void {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      this.streamFile = input.files[0];

      const reader = new FileReader();

      reader.onload = () => (this.streamURL = reader.result as string);

      reader.readAsDataURL(this.streamFile);
    }
  }

  submitStream(): void {
    if (!this.streamTitle || !this.richTextContent) {
      alert('Title and content are required.');
      return;
    }

    if (!this.CurrentUser) {
      alert('Cannot submit stream: missing user.');
      return;
    }

    if (!this.streamFile) {
      alert('Please select a stream file to upload.');
      return;
    }

    const fileFormData = new FormData();
    fileFormData.append('file', this.streamFile);

    this.streamService.uploadStreamFile(fileFormData).subscribe({
      next: (uploadResponse) => {
        console.log('File uploaded:', uploadResponse);

        const streamData = {
          StreamUserID: this.CurrentUser!.ID,
          StreamTitle: this.streamTitle,
          StreamPlot: this.richTextContent,
          StreamDate: this.today.toISOString(),
          StreamCategory: this.categoryFilter,
          StreamHashtags: this.parseHashtags(this.hashtagInput),
          StreamFilename: uploadResponse.filename,
          StreamVisibility: true,
        };

        this.streamService.newStream(streamData).subscribe({
          next: () => {
            alert('Stream uploaded!');
            this.router.navigate(['/repository']);
          },
          error: (err) => {
            console.error('Metadata creation error', err);
            // TODO: Optionally delete the uploaded file here since metadata failed
            alert('Failed to save stream metadata');
          },
        });
      },
      error: (err) => {
        console.error('File upload error', err);
        alert('Failed to upload stream file');
      },
    });
  }
}
