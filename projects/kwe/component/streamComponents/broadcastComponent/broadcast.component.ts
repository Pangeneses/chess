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
    private userService: UserService,
    private streamService: StreamService,
  ) {
    console.log('BroadcastComponent constructor');
  }

  ngOnInit(): void {
    console.log('BroadcastComponent ngOnInit');

    this.userService.currentUser$.subscribe((user) => {
      console.log('BroadcastComponent currentUser$ update', user);

      this.CurrentUser = user;

      if (this.CurrentUser === null) {
        console.log('BroadcastComponent no user, redirecting');
        this.router.navigate(['/']);
        return;
      }

      this.userRole = this.CurrentUser?.Role || RoleEnum.Unauthorized;
      console.log('BroadcastComponent userRole set', this.userRole);
    });
  }

  onCategoryChanged(filter: CategoryFilter): void {
    console.log('BroadcastComponent onCategoryChanged', filter);
    this.categoryFilter = filter;
  }

  onHashtagInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    console.log('BroadcastComponent onHashtagInput raw', raw);

    const cleaned = raw.replace(/[^#a-zA-Z0-9 ]/g, '');
    console.log('BroadcastComponent onHashtagInput cleaned', cleaned);

    this.hashtagInput = cleaned
      .split(/\s+/)
      .filter(Boolean)
      .map((tag) => (tag.startsWith('#') ? tag : '#' + tag))
      .join(' ');

    console.log('BroadcastComponent onHashtagInput final', this.hashtagInput);
  }

  onHashtagKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Backspace') {
      const val = this.hashtagInput;
      const cursor = (event.target as HTMLInputElement).selectionStart ?? val.length;

      console.log('BroadcastComponent onHashtagKeyDown', { val, cursor });

      if (cursor >= 2 && val[cursor - 2] === ' ' && val[cursor - 1] === '#') {
        event.preventDefault();
        this.hashtagInput = val.slice(0, cursor - 2) + val.slice(cursor);
        console.log('BroadcastComponent onHashtagKeyDown removed orphan #', this.hashtagInput);
      }
    }
  }

  parseHashtags(raw: string): string[] {
    console.log('BroadcastComponent parseHashtags raw', raw);

    if (!raw) return [];

    const parsed = raw
      .split(/[\s,]+/)
      .map((tag) => tag.trim())
      .filter((tag) => /^#[A-Za-z0-9]{1,29}$/.test(tag))
      .slice(0, 5);

    console.log('BroadcastComponent parseHashtags parsed', parsed);
    return parsed;
  }

  async startBroadcast(): Promise<void> {
    console.log('BroadcastComponent startBroadcast called');

    if (!this.streamTitle || !this.richTextContent) {
      console.log('BroadcastComponent missing title/content');
      alert('Title and content are required.');
      return;
    }

    if (this.categoryFilter.category === CategoryEnum.Unspecified) {
      console.log('BroadcastComponent missing category');
      alert('Please specify category.');
      return;
    }

    try {
      console.log('BroadcastComponent requesting getUserMedia');
      this.localStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1920, height: 1080 },
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });

      console.log('BroadcastComponent localStream tracks', this.localStream.getTracks());
      this.localStream.getVideoTracks().forEach((t) => {
        console.log('BroadcastComponent video track', {
          kind: t.kind,
          readyState: t.readyState,
          settings: t.getSettings(),
          constraints: t.getConstraints(),
        });
      });

      this.localPreview.nativeElement.srcObject = this.localStream;
      console.log('BroadcastComponent preview attached');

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

      console.log('BroadcastComponent calling startProducing with', streamData);
      this.streamId = await this.streamService.startProducing(this.localStream, streamData);

      console.log('BroadcastComponent stream live with ID', this.streamId);
      this.isLive = true;

      alert(`Stream live! ID: ${this.streamId}`);
    } catch (err) {
      console.error('BroadcastComponent startBroadcast error', err);
      alert('Failed to start broadcast');
    }
  }

  stopBroadcast(): void {
    console.log('BroadcastComponent stopBroadcast called');

    if (this.localStream) {
      console.log('BroadcastComponent stopping local tracks');
      this.localStream.getTracks().forEach((track) => track.stop());
    }

    if (this.streamId) {
      console.log('BroadcastComponent calling stopProducing', this.streamId);
      this.streamService.stopProducing(this.streamId);
    }

    this.isLive = false;
    this.streamId = null;

    console.log('BroadcastComponent broadcast stopped');
  }

  openViewerPreview(): void {
    console.log('BroadcastComponent openViewerPreview', this.streamId);

    if (this.streamId) {
      window.open(`/stream?id=${this.streamId}`, '_blank');
    }
  }

  toggleFullscreen(event: Event): void {
    event.stopPropagation();
    console.log('BroadcastComponent toggleFullscreen');

    const streamElement = this.localPreview.nativeElement;

    if (!document.fullscreenElement) {
      console.log('BroadcastComponent entering fullscreen');
      streamElement.requestFullscreen().catch((err: Error) => {
        console.error('BroadcastComponent fullscreen error', err);
      });
    } else {
      console.log('BroadcastComponent exiting fullscreen');
      document.exitFullscreen();
    }
  }
}
