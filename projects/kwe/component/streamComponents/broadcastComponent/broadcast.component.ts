import { CommonModule } from '@angular/common';
import { Component, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { CategoryComponent } from '../../utilityComponents/categoryComponent/category.component';
import { TitleComponent } from '../../utilityComponents/titleComponent/title.component';
import { DocumentComponent } from '../../utilityComponents/documentComponent/document.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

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
    TitleComponent,
    DocumentComponent,
    HeaderComponent,
    FooterComponent,
    FormsModule,
  ],
  templateUrl: './broadcast.component.html',
  styleUrl: './broadcast.component.scss',
})
export class BroadcastComponent {
  readonly VIDEO_REPO = environment.endpoints.cerberus.public + '/stream';

  CurrentUser: UserExtended | null = null;
  userRole: RoleEnum = RoleEnum.Unauthorized;

  richTextContent = '';

  @ViewChild('localPreview', { static: false }) localPreview!: ElementRef<HTMLVideoElement>;

  isLive = false;
  localStream: MediaStream | null = null;
  streamId: string | null = null;

  categoryFilter: CategoryFilter = {
    category: CategoryEnum.Unspecified,
    subcategory: UnspecifiedEnum.Unspecified,
  };

  hashtagInput = '';
  streamTitle = '';
  today = new Date();

  constructor(
    private router: Router,
    private streamService: StreamService,
    private cdr: ChangeDetectorRef,
  ) {}

  onUserChanged(user: UserExtended): void {
    this.CurrentUser = user;
    this.userRole = this.CurrentUser?.Role || RoleEnum.Unauthorized;
    this.cdr.detectChanges();
  }

  onCategoryChanged(filter: CategoryFilter): void {
    this.categoryFilter = filter;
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

  async startBroadcast(): Promise<void> {
    if (!this.streamTitle || !this.richTextContent) {
      alert('Title and content are required.');
      return;
    }

    if (this.categoryFilter.category === CategoryEnum.Unspecified) {
      alert('Cannot start stream: required catagory selection.');
      return;
    }

    if (
      this.categoryFilter.subcategory === 'Unspecified' &&
      !(
        this.categoryFilter.category === CategoryEnum.landing ||
        this.categoryFilter.category === CategoryEnum.machine
      )
    ) {
      alert('Cannot start stream: required subcatagory selection.');
      return;
    }

    this.streamService.connectSocket();

    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1920, height: 1080 },
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });

      this.isLive = true;
      this.cdr.detectChanges();

      this.localPreview.nativeElement.srcObject = this.localStream;

      const streamData = {
        StreamUserID: this.CurrentUser!.ID,
        StreamTitle: this.streamTitle,
        StreamPlot: this.richTextContent,
        StreamDate: new Date().toISOString(),
        StreamCategory: this.categoryFilter,
        StreamHashtags: this.parseHashtags(this.hashtagInput),
        StreamVisibility: true,
        isLive: true,
      };

      this.streamId = await this.streamService.startProducing(this.localStream, streamData);

      alert(`Stream live! ID: ${this.streamId}`);
    } catch (err) {
      this.isLive = false;
      console.error('BroadcastComponent startBroadcast error', err);
      alert('Failed to start broadcast');
    }
  }

  stopBroadcast(): void {
    this.streamService.disconnectSocket();

    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => track.stop());
    }

    if (this.streamId) {
      this.streamService.stopProducing(this.streamId);
    }

    this.isLive = false;
    this.streamId = null;

    this.router.navigate(['/broadcasts']);
  }

  openViewerPreview(): void {
    if (this.streamId) {
      window.open(`/stream?id=${this.streamId}`, '_blank');
    }
  }

  toggleFullscreen(event: Event): void {
    event.stopPropagation();

    const streamElement = this.localPreview.nativeElement;

    if (!document.fullscreenElement) {
      streamElement.requestFullscreen().catch((err: Error) => {
        console.error('BroadcastComponent fullscreen error', err);
      });
    } else {
      document.exitFullscreen();
    }
  }
}
