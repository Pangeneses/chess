import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FilterComponent } from '@kwe/component/filterComponent/filter.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { VideoDataService } from '@kwe/service/videoDataService/video.data.service';

import { environment } from '@kwe/environments/environment';

import { Filter } from '@kwe/types/filterTypes/filter.types';
import { VideoExtended } from '@kwe/types/videoTypes/video.types';

@Component({
  selector: 'app-component-movies',
  imports: [
    CommonModule,
    HeaderComponent,
    FilterComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './movies.component.html',
  styleUrl: './movies.component.scss',
})
export class MoviesComponent implements OnInit {
  readonly VIDEO_REPO = environment.endpoints.cerberus.public + '/video';

  videoChunk: VideoExtended[] = [];

  isLoading = false;
  hasMore = true;
  readonly limit = 10;

  constructor(
    private router: Router,
    private videoDataService: VideoDataService,
  ) {
    this.videoDataService.videos$.subscribe((list) => {
      this.videoChunk = list;
    });
  }

  ngOnInit(): void {
    this.fetch();
  }

  get lastCursor(): string | undefined {
    return this.videoChunk.at(-1)?.VideoID;
  }

  get firstCursor(): string | undefined {
    return this.videoChunk.at(0)?.VideoID;
  }

  videoTrackFN(_: number, video: VideoExtended): string {
    return video.VideoID;
  }

  onFiltersChanged(filters: Filter): void {
    const key = JSON.stringify(filters);
    this.hasMore = true;

    this.videoDataService.resetForFilters(key);
    this.fetch(undefined, filters);
  }

  loadOlder(): void {
    if (this.isLoading || !this.hasMore) return;
    this.fetch(this.lastCursor, undefined, 'down');
  }

  loadNewer(): void {
    if (this.isLoading) return;
    this.fetch(this.firstCursor, undefined, 'up');
  }

  private fetch(cursor?: string, filters?: Filter, direction?: 'up' | 'down'): void {
    this.isLoading = true;

    this.videoDataService
      .fetchChunk({
        limit: this.limit,
        cursor,
        direction,
        filters,
      })
      .subscribe({
        next: (hasMore) => {
          this.hasMore = hasMore;
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Video fetch failed:', err);
          this.isLoading = false;
          this.hasMore = false;
        },
      });
  }

  watchVideo(videoID: string): void {
    const video = this.videoChunk.find((v) => v.VideoID === videoID);
    if (video) {
      this.router.navigate(['/video'], { state: { video } });
    }
  }
}