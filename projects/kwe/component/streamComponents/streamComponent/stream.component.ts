import { CommonModule } from '@angular/common';
import { Component, OnInit, AfterViewInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { TitleComponent } from '../../utilityComponents/titleComponent/title.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { StreamService } from '../../../service/streamService/stream.service';

import { environment } from '../../../environments/environment';
import { StreamExtended } from '../../../types/streamTypes/stream.types';

@Component({
  selector: 'app-component-stream',
  imports: [CommonModule, FormsModule, TitleComponent, HeaderComponent, FooterComponent],
  templateUrl: './stream.component.html',
  styleUrls: ['./stream.component.scss'],
})
export class StreamComponent implements OnInit, AfterViewInit, OnDestroy {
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

    console.log(this.CurrentStream); 

    if (this.isLiveStream && this.CurrentStream!.mediasoupStreamId) {
      await this.startWatchingLiveStream(this.CurrentStream!.mediasoupStreamId);
    }
    // ← archived streams just fall through, video element uses StreamFilename

    this.loading = false;
  }

  ngAfterViewInit(): void {
    if (!this.isLiveStream && this.CurrentStream?.StreamFilename) {
      const el = this.streamPlayer?.nativeElement;
      if (el) {
        el.src = `${this.VIDEO_REPO}/${this.CurrentStream.StreamFilename}`;
        el.load();
        el.play().catch(() => {});
      }
    }
  }

  async startWatchingLiveStream(mediasoupStreamId: string): Promise<void> {
    try {
      this.streamService.connectSocket();

      const mediaStream = await this.streamService.startConsuming(mediasoupStreamId);

      const attach = () => {
        const el = this.streamPlayer?.nativeElement;
        if (!el) return false;

        el.muted = true;
        el.removeAttribute('src');
        el.srcObject = mediaStream;

        this.debugVideoElement(el, mediaStream);

        el.load();
        el.play().catch(() => {});

        return true;
      };

      if (!attach()) {
        setTimeout(() => attach(), 0);
      }
    } catch {
      this.error = 'Failed to connect to live stream';
    }
  }

  onClose() {
    this.streamService.disconnectSocket();

    this.router.navigate(['/broadcasts']);
  }

  ngOnDestroy(): void {
    this.streamService.disconnectSocket();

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
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }

  private debugVideoElement(el: HTMLVideoElement, mediaStream: MediaStream): void {
    const tracks = mediaStream.getTracks();
    const videoTrack = mediaStream.getVideoTracks()[0];
    const audioTrack = mediaStream.getAudioTracks()[0];

    console.log('DEBUG viewer mediaStream', {
      id: mediaStream.id,
      active: mediaStream.active,
      trackCount: tracks.length,
    });

    console.log(
      'DEBUG viewer videoTrack',
      videoTrack && {
        id: videoTrack.id,
        kind: videoTrack.kind,
        readyState: videoTrack.readyState,
        settings: videoTrack.getSettings?.(),
      },
    );

    console.log(
      'DEBUG viewer audioTrack',
      audioTrack && {
        id: audioTrack.id,
        kind: audioTrack.kind,
        readyState: audioTrack.readyState,
        settings: audioTrack.getSettings?.(),
      },
    );

    console.log('DEBUG video element initial', {
      readyState: el.readyState,
      paused: el.paused,
      muted: el.muted,
      videoWidth: el.videoWidth,
      videoHeight: el.videoHeight,
      srcObject: !!el.srcObject,
    });

    el.onloadedmetadata = () => {
      console.log('DEBUG onloadedmetadata', {
        readyState: el.readyState,
        videoWidth: el.videoWidth,
        videoHeight: el.videoHeight,
      });
    };

    el.onloadeddata = () => {
      console.log('DEBUG onloadeddata', {
        readyState: el.readyState,
        videoWidth: el.videoWidth,
        videoHeight: el.videoHeight,
      });
    };

    el.onplaying = () => {
      console.log('DEBUG onplaying', {
        readyState: el.readyState,
        videoWidth: el.videoWidth,
        videoHeight: el.videoHeight,
      });
    };

    el.onstalled = () => {
      console.log('DEBUG onstalled');
    };

    el.onerror = () => {
      console.log('DEBUG onerror', el.error);
    };

    setTimeout(() => {
      console.log('DEBUG video element after 1s', {
        readyState: el.readyState,
        paused: el.paused,
        muted: el.muted,
        videoWidth: el.videoWidth,
        videoHeight: el.videoHeight,
      });
    }, 1000);
  }
}
