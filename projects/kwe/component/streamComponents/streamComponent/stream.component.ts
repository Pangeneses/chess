import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  inject,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
// TODO: adjust this import to your actual service path
import { StreamService } from '../../../services/stream.service';

interface StreamCategory {
  category?: string;
  subcategory?: string;
}

interface Stream {
  StreamID: string;
  StreamUserID: string;
  StreamUsername: string;
  StreamAvatar: string;
  StreamUserBio: string;
  StreamTitle: string;
  StreamPlot: string;
  StreamDate: string;
  StreamCategory?: StreamCategory;
  StreamFilename?: string;
  StreamHashtags?: string[];
  StreamVisibility: boolean;
  isLive: boolean;
  mediasoupStreamId?: string;
  StreamEndedAt?: string;
}

@Component({
  selector: 'app-stream',
  templateUrl: './stream.component.html',
  styleUrls: ['./stream.component.scss'],
})
export class StreamComponent implements OnInit, OnDestroy {
  @ViewChild('streamPlayer', { static: true })
  streamPlayer?: ElementRef<HTMLVideoElement>;

  CurrentStream: Stream | null = null;

  isLiveStream = false;
  videoSrc: string | null = null;

  loading = true;
  error: string | null = null;

  streamId: string | null = null;
  hashtags: string | null = null;

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly streamService = inject(StreamService);

  // if your StreamService tracks live consumers by key, keep it here
  private liveStreamKey: string | null = null;

  ngOnInit(): void {
    // assume route param is either StreamID or mediasoupStreamId
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');

      if (!id) {
        this.error = 'Missing stream identifier.';
        this.loading = false;
        return;
      }

      this.loadStream(id);
    });
  }

  ngOnDestroy(): void {
    this.teardownLivePlayback();
  }

  toggleFullscreen(event: Event): void {
    const video = this.streamPlayer?.nativeElement;
    if (!video) {
      return;
    }

    if (!document.fullscreenElement) {
      video.requestFullscreen().catch((err) => {
        console.error('Error attempting to enable full-screen mode:', err);
      });
    } else {
      document.exitFullscreen().catch((err) => {
        console.error('Error attempting to exit full-screen mode:', err);
      });
    }

    event.stopPropagation();
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Core stream loading
  // ──────────────────────────────────────────────────────────────────────────

  private loadStream(id: string): void {
    this.loading = true;
    this.error = null;

    /**
     * You likely already have a way to get the current stream.
     * Two common patterns:
     *
     * 1) From a cached list (streams$) + find():
     *    this.streamService.streams$.pipe(take(1)).subscribe(...)
     *
     * 2) Direct fetch by id:
     *    this.streamService.getStreamById(id).subscribe(...)
     *
     * I’ll implement (1) assuming you have streams$ like BroadcastsComponent.
     */

    this.streamService.streams$.pipe(/* take(1) if you use rxjs */).subscribe({
      next: (streams: Stream[]) => {
        const stream =
          streams.find((s) => s.StreamID === id) ??
          streams.find((s) => s.mediasoupStreamId === id);

        if (!stream) {
          this.error = 'Stream not found.';
          this.loading = false;
          return;
        }

        this.setCurrentStream(stream);
      },
      error: (err: unknown) => {
        console.error('Error loading stream from streams$:', err);
        this.error = 'Failed to load stream.';
        this.loading = false;
      },
    });
  }

  private setCurrentStream(stream: Stream): void {
    this.CurrentStream = stream;

    this.isLiveStream = !!stream.isLive;
    this.streamId = stream.mediasoupStreamId ?? null;

    this.hashtags = Array.isArray(stream.StreamHashtags)
      ? stream.StreamHashtags.join(' ')
      : null;

    if (this.isLiveStream && this.streamId) {
      this.setupLivePlayback(this.streamId);
    } else {
      this.setupVodPlayback(stream);
    }
  }

  // ──────────────────────────────────────────────────────────────────────────
  // VOD playback (non‑live)
  // ──────────────────────────────────────────────────────────────────────────

  private setupVodPlayback(stream: Stream): void {
    this.teardownLivePlayback();

    const video = this.streamPlayer?.nativeElement;
    if (video) {
      // clear any previous live srcObject
      video.srcObject = null;
    }

    // Whatever your VOD URL scheme is, wire it here.
    // For now, just use StreamFilename directly if present.
    const filename = stream.StreamFilename || '';

    if (!filename) {
      this.videoSrc = null;
      this.error = 'No recorded video available for this stream.';
      this.loading = false;
      return;
    }

    // Example: if your files are served from /media/streams/
    // adjust this to your real path.
    this.videoSrc = filename;
    this.loading = false;
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Live playback (mediasoup)
  // ──────────────────────────────────────────────────────────────────────────

  private setupLivePlayback(mediasoupStreamId: string): void {
    const video = this.streamPlayer?.nativeElement;
    if (!video) {
      this.error = 'Video element not available.';
      this.loading = false;
      return;
    }

    // ensure the <video> tag does not have a stale src URL
    this.videoSrc = null;
    video.srcObject = null;

    this.loading = true;
    this.error = null;

    /**
     * This part depends on how your StreamService exposes the viewer MediaStream.
     *
     * From your logs, you already have:
     *   startConsuming() called with streamId ...
     *   viewer mediaStream MediaStream { ... }
     *
     * I’ll assume you can get a MediaStream back from a method like:
     *   this.streamService.startConsuming(mediasoupStreamId)
     * that returns Promise<MediaStream> or Observable<MediaStream>.
     *
     * Adjust this to your actual API; the important bits are:
     *   - set video.srcObject = mediaStream
     *   - keep isLiveStream true
     *   - do NOT set [attr.src] for live (template already does that)
     */

    // Example with Promise-style API:
    this.liveStreamKey = mediasoupStreamId;

    this.streamService
      .startConsuming(mediasoupStreamId)
      .then((mediaStream: MediaStream) => {
        if (!this.streamPlayer) {
          return;
        }

        const el = this.streamPlayer.nativeElement;
        el.srcObject = mediaStream;

        // autoplay is already on the element; just ensure play() is called
        el
          .play()
          .catch((err) =>
            console.warn('Autoplay failed, user gesture may be required:', err),
          );

        this.loading = false;
      })
      .catch((err: unknown) => {
        console.error('Error starting live consumption:', err);
        this.error = 'Unable to start live stream.';
        this.loading = false;
      });
  }

  private teardownLivePlayback(): void {
    if (this.liveStreamKey) {
      try {
        // again, adjust to your real API
        this.streamService.stopConsuming(this.liveStreamKey);
      } catch (err) {
        console.warn('Error stopping live consumer:', err);
      }
    }

    const video = this.streamPlayer?.nativeElement;
    if (video && video.srcObject instanceof MediaStream) {
      video.srcObject.getTracks().forEach((t) => t.stop());
      video.srcObject = null;
    }

    this.liveStreamKey = null;
  }
}
