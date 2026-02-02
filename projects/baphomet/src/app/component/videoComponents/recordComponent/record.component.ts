import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { UserService } from '@kwe/service/userService/user.service';
import { VideoDataService } from '@kwe/service/videoDataService/video.data.service';

import { environment } from '@kwe/environments/environment';

import { EnumCategory } from '@kwe/types/enumTypes/enum.types';

@Component({
  selector: 'app-component-record',
  imports: [
    CommonModule,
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
  readonly VIDEO_REPO = environment.endpoints.cerberus.public;

  CurrentUser: any = null;

  videoTitle: string = '';
  videoDescription: string = '';

  videoFile: File | null = null;
  videoPreviewURL: string | null = null;

  isUploading = false;
  uploadProgress = 0;

  today = new Date();

  constructor(
    private router: Router,
    private userService: UserService,
    private videoDataService: VideoDataService,
  ) {}

  ngOnInit(): void {
    this.userService.currentUser$.subscribe((userForm) => {
      if (userForm) {
        this.CurrentUser = userForm.getRawValue();
      }
    });
  }

  EnumCategory = EnumCategory;
  categoryOptions = Object.entries(EnumCategory).map(([key, value]) => ({
    label: value,
    value: key,
  }));
  selectedCategory: keyof typeof EnumCategory = 'Unspecified';

  categoryTrackFN(index: number, category: { label: string; value: string }): string {
    return category.value;
  }

  selectedAccessTier: number = 0;
  accessTierOptions = [
    { label: 'Free', value: 0 },
    { label: 'Tier 1', value: 1 },
    { label: 'Tier 2', value: 2 },
    { label: 'Tier 3', value: 3 },
    { label: 'Tier 4', value: 4 },
    { label: 'Premium', value: 5 },
  ];

  accessTierTrackFN(index: number, tier: { label: string; value: number }): number {
    return tier.value;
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

  onVideoFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];

      // Validate file type
      const validTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'];
      if (!validTypes.includes(file.type)) {
        alert('Please select a valid video file (MP4, WebM, OGG, or MOV)');
        return;
      }

      // Validate file size (e.g., max 500MB)
      const maxSize = 500 * 1024 * 1024; // 500MB in bytes
      if (file.size > maxSize) {
        alert('File size must be less than 500MB');
        return;
      }

      this.videoFile = file;

      // Create preview URL
      if (this.videoPreviewURL) {
        URL.revokeObjectURL(this.videoPreviewURL);
      }
      this.videoPreviewURL = URL.createObjectURL(this.videoFile);
    }
  }

  removeVideo(): void {
    if (this.videoPreviewURL) {
      URL.revokeObjectURL(this.videoPreviewURL);
    }
    this.videoFile = null;
    this.videoPreviewURL = null;

    // Reset file input
    const fileInput = document.getElementById('videoFileInput') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  validateForm(): string | null {
    if (!this.videoTitle.trim()) {
      return 'Video title is required';
    }

    if (this.videoTitle.length < 3) {
      return 'Video title must be at least 3 characters';
    }

    if (this.videoTitle.length > 100) {
      return 'Video title must be less than 100 characters';
    }

    if (!this.videoFile) {
      return 'Please select a video file';
    }

    if (!this.CurrentUser?.ID) {
      return 'User not logged in';
    }

    if (this.selectedCategory === 'Unspecified') {
      return 'Please select a category';
    }

    return null;
  }

  submitVideo(): void {
    const validationError = this.validateForm();
    if (validationError) {
      alert(validationError);
      return;
    }

    if (!this.videoFile) return;

    this.isUploading = true;
    this.uploadProgress = 0;

    const videoData: any = {
      VideoUserID: this.CurrentUser.ID,
      VideoTitle: this.videoTitle.trim(),
      VideoDate: this.today.toISOString(),
      VideoAccessTier: this.selectedAccessTier,
      VideoCategory: this.selectedCategory as EnumCategory,
      VideoHashtags: this.parseHashtags(this.hashtagInput),
      VideoVisibility: true,
    };

    // Create form and patch values
    const videoForm = this.videoDataService.formBuilder();
    videoForm.patchValue(videoData);

    // Simulate upload progress (in real app, use HttpClient progress events)
    const progressInterval = setInterval(() => {
      if (this.uploadProgress < 90) {
        this.uploadProgress += 10;
      }
    }, 200);

    // Upload video
    this.videoDataService.createVideo(videoForm, this.videoFile).subscribe({
      next: (response) => {
        clearInterval(progressInterval);
        this.uploadProgress = 100;

        setTimeout(() => {
          alert('Video uploaded successfully!');
          this.router.navigate(['/movies']);
        }, 500);
      },
      error: (err) => {
        clearInterval(progressInterval);
        this.isUploading = false;
        this.uploadProgress = 0;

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

  cancel(): void {
    if (this.isUploading) {
      if (!confirm('Upload in progress. Are you sure you want to cancel?')) {
        return;
      }
    }

    this.removeVideo();
    this.router.navigate(['/movies']);
  }
}