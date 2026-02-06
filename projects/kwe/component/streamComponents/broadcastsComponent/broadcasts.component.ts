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
  hasMore = true;
  readonly limit = 10;

  platform: string = '';

  constructor(
    private router: Router,
    private platformService: PlatformService,
    private streamService: StreamService,
  ) {
    this.streamService.streams$.subscribe((list) => {
      this.streamChunk = list;
    });
    this.platform = this.platformService.platform;
  }

  ngOnInit(): void {
    this.fetch();
  }

  get lastCursor(): string | undefined {
    return this.streamChunk.at(-1)?.StreamID;
  }

  get firstCursor(): string | undefined {
    return this.streamChunk.at(0)?.StreamID;
  }

  streamTrackFN(_: number, stream: StreamExtended): string {
    return stream.StreamID;
  }

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }

  onFiltersChanged(filters: Filter): void {
    const key = JSON.stringify(filters);
    this.hasMore = true;

    this.streamService.resetForFilters(key);
    this.fetch(this.lastCursor, 'down', filters);
  }

  loadOlder(): void {
    if (this.isLoading || !this.hasMore) return;
    this.fetch(this.lastCursor, 'down', undefined);
  }

  loadNewer(): void {
    if (this.isLoading) return;
    this.fetch(this.lastCursor, 'up', undefined);
  }

  private fetch(
    lastID?: string, 
    direction?: 'up' | 'down', 
    filter?: Filter): void {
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
          this.hasMore = hasMore;
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Stream fetch failed:', err);
          this.isLoading = false;
          this.hasMore = false;
        },
      });
  }

  watchStream(streamID: string): void {
    const stream = this.streamChunk.find((v) => v.StreamID === streamID);
    if (stream) {
      this.router.navigate(['/stream'], { state: { stream } });
    }
  }
}
