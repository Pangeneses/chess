import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { StreamService } from '../../../service/streamService/stream.service';
import { environment } from '../../../environments/environment';
import { StreamExtended } from '../../../types/streamTypes/stream.types';

@Component({
  selector: 'app-component-stream',
  imports: [CommonModule, HeaderComponent, FooterComponent, RouterLink, RouterLinkActive],
  templateUrl: './stream.component.html',
  styleUrls: ['./stream.component.scss'],
})
export class StreamComponent implements OnInit, OnDestroy {
  @ViewChild('streamPlayer') streamPlayer!: ElementRef<HTMLVideoElement>;

  CurrentStream: StreamExtended | null = null;
  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private streamService: StreamService,
  ) {}

  get isLiveStream(): boolean {
    return !!this.CurrentStream?.isLive;
  }

  get videoSrc(): string | null {
    const f = this.CurrentStream?.StreamFilename;
    return f ? `${environment.endpoints.cerberus.public}/stream/${f}` : null;
  }

  get streamId(): string | null {
    return this.CurrentStream?.mediasoupStreamId ?? null;
  }

  get hashtags(): string | null {
    const tags = this.CurrentStream?.StreamHashtags;
    return tags && tags.length ? tags.join(', ') : null;
  }

  async ngOnInit(): Promise<void> {
    const navigation = this.router.currentNavigation();
    const stateStream = navigation?.extras?.state?.['stream'] || history.state?.stream;

    if (stateStream) {
      this.CurrentStream = stateStream;
      if (this.isLiveStream && this.streamId) {
        await this.startWatchingLiveStream(this.streamId);
      }
      this.loading = false;
      return;
    }

    this.route.queryParams.subscribe(async (params) => {
      const streamID = params['id'];
      if (!streamID) {
        this.error = 'No Stream ID provided.';
        this.loading = false;
        return;
      }

      const streamData = this.streamService.getStreamByID(streamID);
      if (!streamData) {
        this.error = 'Stream not found.';
        this.loading = false;
        return;
      }

      this.CurrentStream = streamData;

      if (this.isLiveStream && this.streamId) {
        await this.startWatchingLiveStream(this.streamId);
      }

      this.loading = false;
    });
  }

  async startWatchingLiveStream(id: string): Promise<void> {
    try {
      const remoteStream = await this.streamService.startConsuming(id);

      setTimeout(() => {
        const el = this.streamPlayer?.nativeElement;
        if (!el) return;

        el.removeAttribute('src');
        el.srcObject = remoteStream;
        el.muted = true;
        el.load();
        el.play().catch(() => {});
      }, 100);
    } catch {
      this.error = 'Failed to connect to live stream';
    }
  }

  ngOnDestroy(): void {
    if (this.isLiveStream && this.streamId) {
      this.streamService.stopConsuming(this.streamId);
    }
  }

  toggleFullscreen(event: Event): void {
    event.stopPropagation();
    const el = this.streamPlayer.nativeElement;
    if (!document.fullscreenElement) {
      el.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen();
    }
  }
}
