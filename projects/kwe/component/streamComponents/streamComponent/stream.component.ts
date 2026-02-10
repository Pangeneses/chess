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

  CurrentStream: StreamExtended | null = null;

  loading = true;
  error: string | null = null;
  isLiveStream = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private streamService: StreamService,
  ) {}

  async ngOnInit(): Promise<void> {
    const navigation = this.router.currentNavigation();
    const stateStream = navigation?.extras?.state?.['stream'] || history.state?.stream;

    if (stateStream) {
      this.CurrentStream = stateStream;
      this.isLiveStream = stateStream.isLive;
      console.log('Stream from state:', this.CurrentStream);

      if (this.isLiveStream) {
        await this.startWatchingLiveStream(stateStream.mediasoupStreamId);
      }

      this.loading = false;
      return;
    }

    this.route.queryParams.subscribe(async (params) => {
      const streamID = params['id'];

      if (streamID) {
        await this.loadStream(streamID);
      } else {
        this.error = 'No Stream ID provided.';
        this.loading = false;
      }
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

    this.CurrentStream = streamData;
    this.isLiveStream = streamData.isLive;

    if (this.isLiveStream && streamData.mediasoupStreamId) {
      await this.startWatchingLiveStream(streamData.mediasoupStreamId);
    }

    this.loading = false;
  }

  async startWatchingLiveStream(mediasoupStreamId: string): Promise<void> {
    try {
      const remoteStream = await this.streamService.startConsuming(mediasoupStreamId);

      console.log('remote tracks:', remoteStream.getTracks());
      remoteStream.getTracks().forEach((t) => console.log('track', t.kind, t.readyState));

      setTimeout(() => {
        const el = this.streamPlayer?.nativeElement;
        if (!el) {
          console.warn('streamPlayer not ready');
          return;
        }

        el.srcObject = remoteStream;
        el.muted = true; // allow autoplay
        setTimeout(() => {
          const el = this.streamPlayer.nativeElement;
          console.log('videoWidth:', el.videoWidth, 'videoHeight:', el.videoHeight);
        }, 1000);
        el.onloadedmetadata = () => {
          console.log('metadata loaded, calling play()');
          //el.play().catch((err) => console.error('play() failed:', err));
          //el.onplaying = () => console.log('video element is playing');
          //el.onpause = () => console.log('video element is paused');
        };
      }, 100);

      console.log('Connected to live stream:', mediasoupStreamId);
    } catch (err) {
      console.error('Failed to connect to live stream:', err);
      this.error = 'Failed to connect to live stream';
    }
  }

  ngOnDestroy(): void {
    if (this.isLiveStream && this.CurrentStream?.mediasoupStreamId) {
      this.streamService.stopConsuming(this.CurrentStream.mediasoupStreamId);
    }
  }

  toggleFullscreen(event: Event): void {
    event.stopPropagation();

    const streamElement = this.streamPlayer.nativeElement;

    if (!document.fullscreenElement) {
      streamElement.requestFullscreen().catch((err: Error) => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  }

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }
}
