// vnew.component.ts
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FooterComponent } from '../../footerComponent/footer.component';

import { PerformerService } from '@kwe/service/performerService/performer.service';
import { VideoDataService } from '../../../../../kwe/service/videoDataService/video-data.service';

import { environment } from '@kwe/environments/environment';

import { EnumCategory } from "@kwe/types/enumTypes/enum.types";

@Component({
  selector: 'app-component-vnew',
  imports: [
    CommonModule,
    HeaderComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
    FormsModule,
  ],
  templateUrl: './vnew.component.html',
  styleUrl: './vnew.component.scss',
})
export class VNewComponent implements OnInit {

  readonly VIDEO_REPO = environment.endpoints.feeds.public;

  CurrentPerformer: any = null;

  videoTitle: string = '';
  videoDescription: string = '';

  videoFile: File | null = null;
  videoPreviewURL: string | null = null;

  today = new Date();

  constructor(
    private router: Router,
    private performerService: PerformerService,
    private videoDataService: VideoDataService
  ) {}

  ngOnInit(): void {
    this.performerService.currentPerformer$.subscribe((performerForm) => {
      if (performerForm) {
        this.CurrentPerformer = performerForm.getRawValue();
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
      .map(tag => tag.startsWith('#') ? tag : '#' + tag)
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
      .map(tag => tag.trim())
      .filter(tag => /^#[A-Za-z0-9]{1,29}$/.test(tag))
      .slice(0, 5);
  }

  onVideoFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.videoFile = input.files[0];

      // Create preview URL
      this.videoPreviewURL = URL.createObjectURL(this.videoFile);
    }
  }

  submitVideo(): void {
    if (!this.videoTitle || !this.videoFile) {
      alert('Title and video file are required.');
      return;
    }

    if (!this.CurrentPerformer?.ID) {
      alert('Cannot submit video: missing performer ID.');
      return;
    }

    const videoData: any = {
      VideoPerformerID: this.CurrentPerformer.ID,
      VideoPerformerTag: this.CurrentPerformer.PerformerTag,
      VideoPerformerBio: this.videoDescription || this.CurrentPerformer.PerformerBio,
      VideoPerformerAvatar: this.CurrentPerformer.PerformerAvatar,
      VideoTitle: this.videoTitle,
      VideoDate: this.today.toISOString(),
      VideoAccessTier: this.selectedAccessTier,
      VideoCategory: this.selectedCategory as EnumCategory,
      VideoHashtags: this.parseHashtags(this.hashtagInput),
      VideoVisibility: true,
    };

    this.videoDataService.createVideo(this.videoDataService.formBuilder().patchValue(videoData), this.videoFile).subscribe({
      next: () => {
        alert('Video uploaded!');
        this.router.navigate(['/video']);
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
                .join('\n')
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