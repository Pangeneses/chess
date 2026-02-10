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

  private querySub: any;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private streamService: StreamService,
  ) {
    console.log('StreamComponent constructor');
  }

  async ngOnInit(): Promise<void> {
    console.log('StreamComponent ngOnInit');

    const navigation = this.router.currentNavigation();
    const stateStream = navigation?.extras?.state?.['stream'] || history.state?.stream;

    console.log('StreamComponent stateStream', stateStream);

    if (stateStream) {
      this.CurrentStream = stateStream;
      this.isLiveStream = !!stateStream.isLive;

      console.log('StreamComponent using state stream', this.CurrentStream);

      if (this.isLiveStream && stateStream.mediasoupStreamId) {
        console.log('StreamComponent starting live stream from state');
        await this.startWatchingLiveStream(stateStream.mediasoupStreamId);
      }

      this.loading = false;
      return;
    }

    this.querySub = this.route.queryParams.subscribe(async (params) => {
      console.log('StreamComponent queryParams', params);

      const streamID = params['id'];

      if (streamID) {
        console.log('StreamComponent loading stream by ID', streamID);
        await this.loadStream(streamID);
      } else {
        console.log('StreamComponent no Stream ID provided');
        this.error = 'No Stream ID provided.';
        this.loading = false;
      }
    });
  }

  async loadStream(streamID: string): Promise<void> {
    console.log('StreamComponent loadStream called with', streamID);

    this.loading = true;

    const streamData = this.streamService.getStreamByID(streamID);
    console.log('StreamComponent loadStream streamData', streamData);

    if (!streamData) {
      console.log('StreamComponent stream not found');
      this.error = 'Stream not found.';
      this.loading = false;
      return;
    }

    this.CurrentStream = streamData;
    this.isLiveStream = !!streamData.isLive;

    console.log('StreamComponent loaded stream', {
      isLive: this.isLiveStream,
      mediasoupStreamId: streamData.mediasoupStreamId,
    });

    if (this.isLiveStream && streamData.mediasoupStreamId) {
      console.log('StreamComponent starting live stream');
      await this.startWatchingLiveStream(streamData.mediasoupStreamId);
    }

    this.loading = false;
  }

  async startWatchingLiveStream(mediasoupStreamId: string): Promise<void> {
    console.log('StreamComponent startWatchingLiveStream', mediasoupStreamId);

    try {
      const remoteStream = await this.streamService.startConsuming(mediasoupStreamId);

      console.log('StreamComponent remote tracks', remoteStream.getTracks());
      remoteStream.getTracks().forEach((t) => {
        console.log('StreamComponent track', {
          kind: t.kind,
          readyState: t.readyState,
          settings: t.getSettings?.(),
        });
      });

      setTimeout(() => {
        const el = this.streamPlayer?.nativeElement;

        if (!el) {
          console.warn('StreamComponent streamPlayer not ready');
          return;
        }

        console.log('StreamComponent attaching remote stream to video element');

        // Clear any file src and bind the live MediaStream
        el.removeAttribute('src');
        el.srcObject = remoteStream;
        el.muted = true;

        // Force load & play for some browsers
        el.load();
        const playPromise = el.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise.catch((err) => {
            console.warn('StreamComponent video play() rejected', err);
          });
        }

        setTimeout(() => {
          console.log('StreamComponent video element dimensions', {
            videoWidth: el.videoWidth,
            videoHeight: el.videoHeight,
          });
        }, 1000);

        el.onloadedmetadata = () => {
          console.log('StreamComponent metadata loaded');
        };
      }, 100);

      console.log('StreamComponent connected to live stream', mediasoupStreamId);
    } catch (err) {
      console.error('StreamComponent failed to connect to live stream', err);
      this.error = 'Failed to connect to live stream';
    }
  }

  ngOnDestroy(): void {
    console.log('StreamComponent ngOnDestroy');

    if (this.querySub) {
      this.querySub.unsubscribe();
    }

    if (this.isLiveStream && this.CurrentStream?.mediasoupStreamId) {
      console.log(
        'StreamComponent stopping consumption of live stream',
        this.CurrentStream.mediasoupStreamId,
      );
      this.streamService.stopConsuming(this.CurrentStream.mediasoupStreamId);
    }
  }

  toggleFullscreen(event: Event): void {
    event.stopPropagation();
    console.log('StreamComponent toggleFullscreen');

    const streamElement = this.streamPlayer.nativeElement;

    if (!document.fullscreenElement) {
      console.log('StreamComponent entering fullscreen');
      streamElement.requestFullscreen().catch((err: Error) => {
        console.error('StreamComponent fullscreen error', err);
      });
    } else {
      console.log('StreamComponent exiting fullscreen');
      document.exitFullscreen();
    }
  }

  CleanNBSP(text: string): string {
    const cleaned = text?.replace(/\u00A0/g, ' ') ?? '';
    console.log('StreamComponent CleanNBSP', { input: text, output: cleaned });
    return cleaned;
  }
}
