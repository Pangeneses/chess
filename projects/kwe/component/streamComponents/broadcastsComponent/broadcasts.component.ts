import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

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
export class BroadcastsComponent implements OnInit {
  readonly AVATAR_REPO = environment.endpoints.auth.public;

  streamChunk: StreamExtended[] = [];

  isLoading = false;
  hasMoreDown = true;
  hasMoreUp = true;
  readonly limit = 10;

  platform: string = '';

  constructor(
    private router: Router,
    private platformService: PlatformService,
    private streamService: StreamService,
  ) {
    this.streamService.streams$.subscribe((list) => {
      this.streamChunk = list;
    console.log('Streams received:', list);
    console.log('First stream StreamPlot:', list[0]?.StreamPlot);
    });
    this.platform = this.platformService.platform;
  }

  ngOnInit(): void {
    this.fetch(this.filtered, undefined, undefined);
  }

  get lastCursor(): string | undefined {
    return this.streamChunk.length ? (this.streamChunk.at(-1) as any)?._id : undefined;
  }

  get firstCursor(): string | undefined {
    return this.streamChunk.length ? (this.streamChunk.at(0) as any)?._id : undefined;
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
    if (!this.hasMoreUp) return;

    this.fetch(this.filtered, this.firstCursor, 'up');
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

  watchStream(streamID: string): void {
    const stream = this.streamChunk.find((t) => t.StreamID === streamID);
    if (stream) {
      this.router.navigate(['/stream'], { state: { stream } });
    }
  }
}
