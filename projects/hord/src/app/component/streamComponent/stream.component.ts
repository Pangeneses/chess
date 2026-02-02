import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { HeaderComponent } from '../headerComponent/header.component';
import { FilterComponent } from '@kwe/component/filterComponent/filter.component';
import { FooterComponent } from '../footerComponent/footer.component';

import { StreamViewService } from '../../services/streamViewService/stream.view.service';
import { StreamExtended } from '@kwe/types/streamTypes/stream.types';
import { Filter } from '@kwe/types/filterTypes/filter.types';

import { environment } from '@kwe/environments/environment';

@Component({
  selector: 'app-component-stream',
  imports: [CommonModule, HeaderComponent, FilterComponent, FooterComponent],
  templateUrl: './stream.component.html',
  styleUrl: './stream.component.scss',
})
export class StreamComponent implements OnInit {
  readonly AVATAR_REPO = environment.endpoints.cerberus.public;

  streamChunk: StreamExtended[] = [];
  hasMoreDown = true;
  hasMoreUp = true;

  readonly limit = 10;

  constructor(
    private router: Router,
    private streamViewService: StreamViewService,
  ) {}

  get lastCursor(): string | undefined {
    return this.streamChunk.length ? this.streamChunk.at(-1)?.StreamID : undefined;
  }

  get firstCursor(): string | undefined {
    return this.streamChunk.length ? this.streamChunk.at(0)?.StreamID : undefined;
  }

  streamTrackFN(_: number, stream: StreamExtended): string {
    return stream.StreamID;
  }

  ngOnInit(): void {}

  onFiltersChanged(filters: Filter): void {
    // Map generic filters to stream-specific properties
    const streamFilters = {
      StreamCategory: filters.FilterCategory,
      StreamHashtags: filters.FilterHashtag,
      StreamUserID: filters.FilterUserID,
      StreamFrom: filters.FilterFrom,
      StreamTo: filters.FilterTo,
    };

    this.streamViewService.clearStreams();

    this.streamViewService
      .fetchStreamChunk({
        limit: this.limit,
        lastID: undefined,
        ...streamFilters,
      })
      .subscribe({
        next: (hasMore) => {
          this.streamChunk = this.streamViewService.getCurrentStreams();
          this.hasMoreDown = hasMore;
        },
        error: (err) => {
          console.error('Filter fetch failed:', err);
        },
      });
  }

  loadOlder(): void {
    if (!this.hasMoreDown) return;

    this.streamViewService
      .fetchStreamChunk({
        limit: this.limit,
        lastID: this.lastCursor,
        direction: 'down',
      })
      .subscribe({
        next: (hasMore) => {
          this.streamChunk = this.streamViewService.getCurrentStreams();
          this.hasMoreDown = hasMore;
        },
        error: (err) => console.error(err),
      });
  }

  loadNewer(): void {
    if (!this.hasMoreUp) return;

    this.streamViewService
      .fetchStreamChunk({
        limit: this.limit,
        lastID: this.firstCursor,
        direction: 'up',
      })
      .subscribe({
        next: (hasMore) => {
          this.streamChunk = this.streamViewService.getCurrentStreams();
          this.hasMoreUp = hasMore;
        },
        error: (err) => console.error(err),
      });
  }

  loadMore(): void {
    this.loadOlder();
  }

  viewStream(streamID: string): void {
    this.router.navigate(['/stream', streamID]);
  }
}