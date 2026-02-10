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
  readonly VIDEO_REPO = environment.endpoints.cerberus.public + '/stream';

  @ViewChild('streamPlayer') streamPlayer!: ElementRef<HTMLVideoElement>;

  private _stream: StreamExtended | null = null;

  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private streamService: StreamService,
  ) {}

  /* ------------------ GETTERS (fix all template errors) ------------------ */

  get CurrentStream(): StreamExtended | null {
    return this._stream;
  }

  get isLiveStream(): boolean {
    return !!this._stream?.isLive;
  }

  get videoSrc(): string | null {
    const f = this._stream?.StreamFilename;
    return f ? `${this.VIDEO_REPO}/${f}` : null;
  }

  get streamId(): string | null {
    return this._stream?.mediasoupStreamId ?? null;
  }

  get hashtags(): string {
    return this._stream?.StreamHashtags?.join(', ') ?? '';
  }

  /* ---------------------------------------------------------------------- */

  async ngOnInit(): Promise<void> {
    const navigation = this.router.currentNavigation();
    const stateStream = navigation?.extras?.state?.['stream'] || history.state?.stream;

    if (stateStream) {
      this._stream = stateStream;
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
      await this.loadStream(streamID);
    });
  }

  async loadStream(streamID: string): Promise<void> {
    this.loading = true;

    const streamData = this.streamService.getStreamByID(streamID);
    if (!streamData) {
      this.error = 'Stream not found.';
      this.loading = false;
      return;
    }

    this._stream = streamData;

    if (this.isLiveStream && this.streamId) {
      await this.startWatchingLiveStream(this.streamId);
    }

    this.loading = false;
  }

  async startWatchingLiveStream(mediasoupStreamId: string): Promise<void> {
    try {
      const remoteStream = await this.streamService.startConsuming(mediasoupStreamId);

      setTimeout(() => {
        const el = this.streamPlayer?.nativeElement;
        if (!el) return;

        el.srcObject = remoteStream;
        el.muted = true;
      }, 100);
    } catch (err) {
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

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }
}
