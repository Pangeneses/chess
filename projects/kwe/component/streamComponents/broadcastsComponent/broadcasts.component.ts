import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { interval, Subscription } from 'rxjs';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FilterComponent } from '../../utilityComponents/filterComponent/filter.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { PlatformService } from '../../../service/platformService/platform.service';
import { StreamService } from '../../../service/streamService/stream.service';

import { environment } from '../../../environments/environment';

import { Filter } from '../../../types/filterTypes/filter.types';
import { StreamExtended } from '../../../types/streamTypes/stream.types';

@Component({
  selector: 'app-component-broadcasts',
  imports: [
    CommonModule,
    HeaderComponent,
    FilterComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './broadcasts.component.html',
  styleUrl: './broadcasts.component.scss',
})
export class BroadcastsComponent implements OnInit, OnDestroy {
  readonly AVATAR_REPO = environment.endpoints.auth.public;

  streamChunk: StreamExtended[] = [];
  liveStreams: StreamExtended[] = [];

  isLoading = false;
  hasMoreDown = true;
  hasMoreUp = true;
  readonly limit = 10;

  platform: string = '';

  private refreshSubscription?: Subscription;

  constructor(
    private router: Router,
    private platformService: PlatformService,
    private streamService: StreamService,
  ) {
    this.streamService.streams$.subscribe((list) => {
      this.streamChunk = list;
      this.separateLiveStreams();
      console.log('Streams received:', list);
      console.log('Live streams:', this.liveStreams);
      console.log('Archived streams:', this.archivedStreams);
    });
    this.platform = this.platformService.platform;
  }

  ngOnInit(): void {
    this.fetch(this.filtered, undefined, undefined);
    
    // Refresh live streams every 30 seconds
    this.refreshSubscription = interval(30000).subscribe(() => {
      if (this.hasLiveStreams) {
        this.fetch(this.filtered, undefined, 'down');
      }
    });
  }

  ngOnDestroy(): void {
    this.refreshSubscription?.unsubscribe();
  }

  get lastCursor(): string | undefined {
    return this.streamChunk.length ? (this.streamChunk.at(-1) as any)?._id : undefined;
  }

  get firstCursor(): string | undefined {
    return this.streamChunk.length ? (this.streamChunk.at(0) as any)?._id : undefined;
  }

  get archivedStreams(): StreamExtended[] {
    return this.streamChunk.filter((s) => !s.isLive);
  }

  get hasLiveStreams(): boolean {
    return this.liveStreams.length > 0;
  }

  private separateLiveStreams(): void {
    this.liveStreams = this.streamChunk.filter((s) => s.isLive);
  }

  streamTrackFN(_: number, stream: StreamExtended): string {
    return stream.StreamID;
  }

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }

  filtered: Filter | undefined = undefined;

  onFiltersChanged(filters: Filter): void {
    this.streamService.clearStreams();

    this.filtered = filters;

    this.fetch(this.filtered, undefined, 'down');
  }

  loadOlder(): void {
    if (!this.hasMoreDown) return;

    this.fetch(this.filtered, this.lastCursor, 'down');
  }

  loadNewer(): void {
    if (!this.hasMoreUp) return;

    this.fetch(this.filtered, this.firstCursor, 'up');
  }

  private fetch(filter: Filter | undefined, lastID?: string, direction?: 'up' | 'down'): void {
    this.isLoading = true;

    this.streamService
      .fetchChunk({
        limit: this.limit,
        lastID,
        direction,
        filter,
      })
      .subscribe({
        next: (hasMore) => {
          if (direction === 'up') {
            this.hasMoreUp = hasMore;
          } else {
            this.hasMoreDown = hasMore;
          }
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Stream fetch failed:', err);
          if (direction === 'up') {
            this.hasMoreUp = false;
          } else {
            this.hasMoreDown = false;
          }
          this.isLoading = false;
        },
      });
  }

  watchStream(stream: StreamExtended): void {
    if (stream.isLive) {
      // Navigate with mediasoupStreamId for live streams
      this.router.navigate(['/stream'], { 
        queryParams: { id: stream.mediasoupStreamId },
        state: { stream } 
      });
    } else {
      // Navigate with StreamID for archived streams
      this.router.navigate(['/stream'], { 
        queryParams: { id: stream.StreamID },
        state: { stream } 
      });
    }
  }

  getStreamDuration(stream: StreamExtended): string {
    if (stream.isLive) {
      const now = new Date();
      const start = new Date(stream.StreamDate);
      const diffMs = now.getTime() - start.getTime();
      const minutes = Math.floor(diffMs / 60000);
      const hours = Math.floor(minutes / 60);
      
      if (hours > 0) {
        return `${hours}h ${minutes % 60}m`;
      }
      return `${minutes}m`;
    }
    
    if (stream.StreamEndedAt) {
      const start = new Date(stream.StreamDate);
      const end = new Date(stream.StreamEndedAt);
      const diffMs = end.getTime() - start.getTime();
      const minutes = Math.floor(diffMs / 60000);
      const hours = Math.floor(minutes / 60);
      
      if (hours > 0) {
        return `${hours}h ${minutes % 60}m`;
      }
      return `${minutes}m`;
    }
    
    return '';
  }
}