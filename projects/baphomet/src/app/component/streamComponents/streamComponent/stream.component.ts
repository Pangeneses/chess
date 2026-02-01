// stream.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { UserService } from '@kwe/service/userService/user.service';
import { StreamDataService } from '@kwe/service/streamDataService/stream.data.service'

import { environment } from '@kwe/environments/environment';

import { EnumCategory } from "@kwe/types/enumTypes/enum.types";

@Component({
  selector: 'app-component-stream',
  imports: [
    CommonModule,
    HeaderComponent,
    FooterComponent,
    FormsModule,
  ],
  templateUrl: './stream.component.html',
  styleUrl: './stream.component.scss',
})
export class StreamComponent implements OnInit {

  readonly STREAM_REPO = environment.endpoints.cerberus.public + '/stream';

  CurrentUser: any = null;

  isStreamActive: boolean = false;
  currentStreamID: string | null = null;

  streamTitle: string = '';

  today = new Date();

  constructor(
    private userService: UserService,
    private streamDataService: StreamDataService
  ) {}

  ngOnInit(): void {
    this.userService.getCurrentUser.subscribe((userForm) => {
      if (userForm) {
        this.CurrentUser = userForm.getRawValue();
        this.streamTitle = this.CurrentUser.PerformerTag + ' Live';
        
        this.checkActiveStream();
      }
    });
  }

  EnumCategory = EnumCategory;
  selectedCategory: EnumCategory = EnumCategory.Unspecified;

  selectedAccessTier: number = 0;
  accessTierOptions = [
    { label: 'Free', value: 0 },
    { label: 'Tier 1', value: 1 },
    { label: 'Tier 2', value: 2 },
    { label: 'Tier 3', value: 3 },
    { label: 'Tier 4', value: 4 },
    { label: 'Premium', value: 5 },
  ];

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

  parseHashtags(raw: string): string[] {
    if (!raw) return [];

    return raw
      .split(/[\s,]+/)
      .map(tag => tag.trim())
      .filter(tag => /^#[A-Za-z0-9]{1,29}$/.test(tag))
      .slice(0, 5);
  }

  checkActiveStream(): void {
    // Check backend for active stream by performer ID
    // For now, placeholder
    this.isStreamActive = false;
  }

  toggleStream(): void {
    if (this.isStreamActive) {
      this.stopStream();
    } else {
      this.startStream();
    }
  }

  startStream(): void {
    if (!this.CurrentUser?.ID) {
      alert('Cannot start stream: missing performer ID.');
      return;
    }

    const streamData: any = {
      StreamPerformerID: this.CurrentUser.ID,
      StreamPerformerTag: this.CurrentUser.PerformerTag,
      StreamPerformerBio: this.CurrentUser.PerformerBio,
      StreamPerformerAvatar: this.CurrentUser.PerformerAvatar,
      StreamTitle: this.streamTitle,
      StreamDate: this.today.toISOString(),
      StreamAccessTier: this.selectedAccessTier,
      StreamCategory: this.selectedCategory,
      StreamHashtags: this.parseHashtags(this.hashtagInput),
      StreamVisibility: true,
    };

    this.streamDataService.postStream(streamData).subscribe({
      next: (response) => {
        this.isStreamActive = true;
        this.currentStreamID = response.StreamID;
        alert('Stream started!');
      },
      error: (err) => {
        console.error('Stream start error', err);
        alert('Failed to start stream: ' + (err.error?.error || err.message || 'Unknown error'));
      },
    });
  }

  stopStream(): void {
    if (!this.currentStreamID) {
      alert('No active stream to stop.');
      return;
    }

    this.streamDataService.deleteStream(this.currentStreamID).subscribe({
      next: () => {
        this.isStreamActive = false;
        this.currentStreamID = null;
        alert('Stream stopped!');
      },
      error: (err) => {
        console.error('Stream stop error', err);
        alert('Failed to stop stream: ' + (err.error?.error || err.message || 'Unknown error'));
      },
    });
  }
}