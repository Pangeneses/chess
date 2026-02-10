import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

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

  @ViewChild('streamPlayer', { static: false })
  streamPlayer!: ElementRef<HTMLVideoElement>;

  CurrentStream: StreamExtended | null = null;

  loading = true;
  error: string | null = null;
  isLiveStream = false;

  private querySub: any;

  constructor(
    private router: Router,
    private streamService: StreamService,
  ) {}

  async ngOnInit(): Promise<void> {
    const navigation = this.router.currentNavigation();
    const stateStream = navigation?.extras?.state?.['stream'] ?? history.state?.stream;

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
  }

  async startWatchingLiveStream(mediasoupStreamId: string): Promise<void> {
    try {
      const mediaStream = await this.streamService.startConsuming(mediasoupStreamId);

      const attach = () => {
        const el = this.streamPlayer?.nativeElement;
        if (!el) {
          console.warn('StreamComponent streamPlayer not ready');
          return;
        }

        el.removeAttribute('src');
        el.srcObject = mediaStream;
        el.muted = true;

        el.load();
        const playPromise = el.play().catch((err) => console.warn('play() rejected', err));
        if (playPromise?.catch) {
          playPromise.catch((err) => console.warn('video play() rejected', err));
        }

        el.onloadedmetadata = () => {
          console.log('metadata loaded');
        };

        return true;
      };

      if (!attach()) {
        setTimeout(() => attach(), 0);
      }
    } catch (err) {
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
