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
  ) {}

  async ngOnInit(): Promise<void> {
    const navigation = this.router.currentNavigation();
    const stateStream = navigation?.extras?.state?.['stream'];
    if (!stateStream) {
      this.router.navigate(['/']);
      return;
    }

    this.CurrentStream = stateStream;
    this.isLiveStream = !!stateStream.isLive;

    if (this.isLiveStream && this.CurrentStream!.mediasoupStreamId) {
      await this.startWatchingLiveStream(this.CurrentStream!.mediasoupStreamId);
    } else {
      this.router.navigate(['/']);
      return;
    }

    this.loading = false;
    return;
  }

  async startWatchingLiveStream(mediasoupStreamId: string): Promise<void> {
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
    if (this.querySub) {
      this.querySub.unsubscribe();
    }

    if (this.isLiveStream && this.CurrentStream?.mediasoupStreamId) {
      this.streamService.stopConsuming(this.CurrentStream.mediasoupStreamId);
    }
  }

  toggleFullscreen(event: Event): void {
    event.stopPropagation();

    const streamElement = this.streamPlayer.nativeElement;

    if (!document.fullscreenElement) {
      streamElement.requestFullscreen().catch((err: Error) => {
        console.error('StreamComponent fullscreen error', err);
      });
    } else {
      document.exitFullscreen();
    }
  }

  CleanNBSP(text: string): string {
    const cleaned = text?.replace(/\u00A0/g, ' ') ?? '';
    return cleaned;
  }
}
