import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { CategoryComponent } from '../../utilityComponents/categoryComponent/category.component';
import { DocumentComponent } from '../../utilityComponents/documentComponent/document.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { UserService } from '../../../service/userService/user.service';
import { VideoService } from '../../../service/videoService/video.service';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';
import {
  RoleEnum,
  CategoryFilter,
  CategoryEnum,
  UnspecifiedEnum,
} from '../../../types/enumTypes/enum.types';

@Component({
  selector: 'app-component-record',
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
  templateUrl: './record.component.html',
  styleUrl: './record.component.scss',
})
export class RecordComponent implements OnInit {
  readonly VIDEO_REPO = environment.endpoints.cerberus.public + '/video';

  CurrentUser: UserExtended | null = null;

  userRole: RoleEnum = RoleEnum.Unauthorized;

  richTextContent: string = '';

  constructor(
    private router: Router,
    private userService: UserService,
    private videoService: VideoService,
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

  videoTitle: string = '';

  today = new Date();

  videoFile: File | null = null;
  videoURL = this.VIDEO_REPO + '/ReDS.mp4';

  @ViewChild('videoPlayer') videoPlayer!: ElementRef<HTMLVideoElement>;

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  toggleFullscreen(event: Event): void {
    event.stopPropagation();

    const videoElement = this.videoPlayer.nativeElement;

    if (!document.fullscreenElement) {
      videoElement.requestFullscreen().catch((err) => {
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
      this.videoFile = input.files[0];

      const reader = new FileReader();

      reader.onload = () => (this.videoURL = reader.result as string);

      reader.readAsDataURL(this.videoFile);
    }
  }

  submitVideo(): void {

    console.log(this.CurrentUser?.ID, this.videoTitle, this.richTextContent,
      this.categoryFilter, this.today.toISOString(), this.parseHashtags(this.hashtagInput));

    if (!this.videoTitle || !this.richTextContent) {
      alert('Title and content are required.');

      return;
    }

    if (!this.CurrentUser?.ID) {
      alert('Cannot submit video: missing user ID.');

      return;
    }

    const videoData: any = {
      VideoUserID: this.CurrentUser.ID,
      VideoTitle: this.videoTitle,
      VideoPlot: this.richTextContent,
      VideoCategory: this.categoryFilter,
      VideoDate: this.today.toISOString(),
      VideoHashtags: this.parseHashtags(this.hashtagInput),
    };

    this.videoService.newVideo(videoData).subscribe({
      next: () => {
        alert('Video uploaded!');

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
