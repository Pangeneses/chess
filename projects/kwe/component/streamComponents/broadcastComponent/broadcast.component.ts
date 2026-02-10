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

  @ViewChild('localPreview', { static: false }) localPreview!: ElementRef<HTMLVideoElement>;

  isLive = false;
  localStream: MediaStream | null = null;
  streamId: string | null = null;

  categoryFilter: CategoryFilter = {
    category: CategoryEnum.Unspecified,
    subcategory: UnspecifiedEnum.Unspecified,
  };

  hashtagInput: string = '';
  streamTitle: string = '';
  today = new Date();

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
      alert('Please specify category.');
      return;
    }

    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      this.localStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1920, height: 1080 },
        audio: true,
      });
      console.log('Producer video tracks:', this.localStream.getVideoTracks());
      this.localStream.getVideoTracks().forEach((t) => {
        console.log('Producer track:', t.kind, t.readyState);
        console.log('settings:', t.getSettings());
        console.log('constraints:', t.getConstraints());
      });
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

      this.isLive = true;

      alert(`Stream live! ID: ${this.streamId}`);
    } catch (err) {
      console.error('Broadcast start error:', err);
      alert('Failed to start broadcast');
    }
  }

  stopBroadcast(): void {
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => track.stop());
    }

    if (this.streamId) {
      this.streamService.stopProducing(this.streamId);
    }

    this.isLive = false;
    this.streamId = null;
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
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  }
}
