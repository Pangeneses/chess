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

  filtered: Filter | undefined = undefined;

  private refreshSubscription?: Subscription;

  constructor(
    private router: Router,
    private platformService: PlatformService,
    private streamService: StreamService,
  ) {
    console.log('BroadcastsComponent constructor');

    this.streamService.streams$.subscribe((list) => {
      console.log('BroadcastsComponent streams$ subscription, list length', list.length);
      this.streamChunk = list;
      this.separateLiveStreams();
    });

    this.platform = this.platformService.platform;
    console.log('BroadcastsComponent platform', this.platform);
  }

  ngOnInit(): void {
    console.log('BroadcastsComponent ngOnInit');

    console.log('BroadcastsComponent initial fetch with filtered', this.filtered);
    this.fetch(this.filtered, undefined, undefined);

    this.refreshSubscription = interval(30000).subscribe(() => {
      console.log('BroadcastsComponent refresh tick, hasLiveStreams', this.hasLiveStreams);
      if (this.hasLiveStreams) {
        console.log('BroadcastsComponent refresh fetching down with filtered', this.filtered);
        this.fetch(this.filtered, undefined, 'down');
      }
    });
  }

  ngOnDestroy(): void {
    console.log('BroadcastsComponent ngOnDestroy');
    if (this.refreshSubscription) {
      console.log('BroadcastsComponent unsubscribing refreshSubscription');
      this.refreshSubscription.unsubscribe();
    } else {
      console.log('BroadcastsComponent no refreshSubscription to unsubscribe');
    }
  }

  get lastCursor(): string | undefined {
    const cursor = this.streamChunk.length ? (this.streamChunk.at(-1) as any)?._id : undefined;
    console.log('BroadcastsComponent lastCursor', cursor);
    return cursor;
  }

  get firstCursor(): string | undefined {
    const cursor = this.streamChunk.length ? (this.streamChunk.at(0) as any)?._id : undefined;
    console.log('BroadcastsComponent firstCursor', cursor);
    return cursor;
  }

  get archivedStreams(): StreamExtended[] {
    const archived = this.streamChunk.filter((s) => !s.isLive);
    console.log('BroadcastsComponent archivedStreams length', archived.length);
    return archived;
  }

  get hasLiveStreams(): boolean {
    const hasLive = this.liveStreams.length > 0;
    console.log('BroadcastsComponent hasLiveStreams', hasLive);
    return hasLive;
  }

  private separateLiveStreams(): void {
    this.liveStreams = this.streamChunk.filter((s) => s.isLive);
    console.log(
      'BroadcastsComponent separateLiveStreams, liveStreams length',
      this.liveStreams.length,
      'streamChunk length',
      this.streamChunk.length,
    );
  }

  streamTrackFN(_: number, stream: StreamExtended): string {
    const id = stream.StreamID;
    console.log('BroadcastsComponent streamTrackFN StreamID', id);
    return id;
  }

  CleanNBSP(text: string): string {
    const cleaned = text?.replace(/\u00A0/g, ' ') ?? '';
    console.log('BroadcastsComponent CleanNBSP input length', text?.length, 'output length', cleaned.length);
    return cleaned;
  }

  onFiltersChanged(filters: Filter): void {
    console.log('BroadcastsComponent onFiltersChanged filters', filters);

    this.streamService.clearStreams();
    console.log('BroadcastsComponent streams cleared after filter change');

    this.filtered = filters;
    console.log('BroadcastsComponent filtered set', this.filtered);

    this.fetch(this.filtered, undefined, 'down');
  }

  loadOlder(): void {
    console.log('BroadcastsComponent loadOlder called, hasMoreDown', this.hasMoreDown);
    if (!this.hasMoreDown) {
      console.log('BroadcastsComponent loadOlder aborted, no more down');
      return;
    }

    const cursor = this.lastCursor;
    console.log('BroadcastsComponent loadOlder using lastCursor', cursor);
    this.fetch(this.filtered, cursor, 'down');
  }

  loadNewer(): void {
    console.log('BroadcastsComponent loadNewer called, hasMoreUp', this.hasMoreUp);
    if (!this.hasMoreUp) {
      console.log('BroadcastsComponent loadNewer aborted, no more up');
      return;
    }

    const cursor = this.firstCursor;
    console.log('BroadcastsComponent loadNewer using firstCursor', cursor);
    this.fetch(this.filtered, cursor, 'up');
  }

  private fetch(filter: Filter | undefined, lastID?: string, direction?: 'up' | 'down'): void {
    console.log('BroadcastsComponent fetch called with', {
      filter,
      lastID,
      direction,
      limit: this.limit,
    });

    this.isLoading = true;
    console.log('BroadcastsComponent isLoading set to true');

    this.streamService
      .fetchChunk({
        limit: this.limit,
        lastID,
        direction,
        filter,
      })
      .subscribe({
        next: (hasMore) => {
          console.log('BroadcastsComponent fetch next, hasMore', hasMore, 'direction', direction);

          if (direction === 'up') {
            this.hasMoreUp = hasMore;
            console.log('BroadcastsComponent hasMoreUp set to', hasMore);
          } else {
            this.hasMoreDown = hasMore;
            console.log('BroadcastsComponent hasMoreDown set to', hasMore);
          }

          this.isLoading = false;
          console.log('BroadcastsComponent isLoading set to false (next)');
        },
        error: (err) => {
          console.error('BroadcastsComponent fetch error', err);

          if (direction === 'up') {
            this.hasMoreUp = false;
            console.log('BroadcastsComponent hasMoreUp set to false due to error');
          } else {
            this.hasMoreDown = false;
            console.log('BroadcastsComponent hasMoreDown set to false due to error');
          }

          this.isLoading = false;
          console.log('BroadcastsComponent isLoading set to false (error)');
        },
      });
  }

  watchStream(stream: StreamExtended): void {
    console.log('BroadcastsComponent watchStream called with stream', stream);

    if (stream.isLive) {
      console.log(
        'BroadcastsComponent navigating to live stream with mediasoupStreamId',
        stream.mediasoupStreamId,
      );
      this.router.navigate(['/stream'], {
        queryParams: { id: stream.mediasoupStreamId },
        state: { stream },
      });
    } else {
      console.log('BroadcastsComponent navigating to archived stream with StreamID', stream.StreamID);
      this.router.navigate(['/stream'], {
        queryParams: { id: stream.StreamID },
        state: { stream },
      });
    }
  }

  getStreamDuration(stream: StreamExtended): string {
    console.log('BroadcastsComponent getStreamDuration called with stream', {
      StreamID: stream.StreamID,
      isLive: stream.isLive,
      StreamDate: stream.StreamDate,
      StreamEndedAt: stream.StreamEndedAt,
    });

    if (stream.isLive) {
      const now = new Date();
      const start = new Date(stream.StreamDate);
      const diffMs = now.getTime() - start.getTime();
      const minutes = Math.floor(diffMs / 60000);
      const hours = Math.floor(minutes / 60);

      console.log('BroadcastsComponent live duration calc', {
        now,
        start,
        diffMs,
        minutes,
        hours,
      });

      if (hours > 0) {
        const result = `${hours}h ${minutes % 60}m`;
        console.log('BroadcastsComponent live duration result', result);
        return result;
      }

      const result = `${minutes}m`;
      console.log('BroadcastsComponent live duration result', result);
      return result;
    }

    if (stream.StreamEndedAt) {
      const start = new Date(stream.StreamDate);
      const end = new Date(stream.StreamEndedAt);
      const diffMs = end.getTime() - start.getTime();
      const minutes = Math.floor(diffMs / 60000);
      const hours = Math.floor(minutes / 60);

      console.log('BroadcastsComponent archived duration calc', {
        start,
        end,
        diffMs,
        minutes,
        hours,
      });

      if (hours > 0) {
        const result = `${hours}h ${minutes % 60}m`;
        console.log('BroadcastsComponent archived duration result', result);
        return result;
      }

      const result = `${minutes}m`;
      console.log('BroadcastsComponent archived duration result', result);
      return result;
    }

    console.log('BroadcastsComponent getStreamDuration no duration available, returning empty string');
    return '';
  }
}
