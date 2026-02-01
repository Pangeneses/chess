// video.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FilterComponent } from '@kwe/component/filterComponent/filter.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { VideoDataService } from '@kwe/service/videoDataService/video.data.service';

import { environment } from '@kwe/environments/environment';

import { EnumCategory } from '@kwe/types/enumTypes/enum.types';
import { Video, VideoFilters } from '@kwe/types/videoTypes/video.types';

@Component({
  selector: 'app-component-video',
  imports: [
    CommonModule,
    HeaderComponent,
    FilterComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './video.component.html',
  styleUrl: './video.component.scss',
})
export class VideoComponent implements OnInit {
  readonly VIDEO_REPO = environment.endpoints.cerberus.public + '/video';

  videoChunk: Video[] = [];
  hasMoreDown = true;
  hasMoreUp = true;

  readonly limit = 10;

  constructor(
    private router: Router,
    private videoDataService: VideoDataService,
  ) {}

  get lastCursor(): string | undefined {
    return this.videoChunk.at(-1)?.VideoID;
  }

  get firstCursor(): string | undefined {
    return this.videoChunk.at(0)?.VideoID;
  }

  videoTrackFN(_: number, video: Video): string {
    return video.VideoID;
  }

  ngOnInit(): void {
    this.videoDataService.videos$.subscribe((list) => {
      this.videoChunk = list;
    });
  }

  onFiltersChanged(filters: {
    FilterUserID?: string;
    FilterCategory?: EnumCategory;
    FilterHashtag?: string[];
    FilterFrom?: string;
    FilterTo?: string;
  }): void {
    const videoFilters: Partial<VideoFilters> = {
      VideoCategory: filters.FilterCategory,
      VideoHashtag: filters.FilterHashtag,
      VideoUserID: filters.FilterUserID,
      VideoFrom: filters.FilterFrom,
      VideoTo: filters.FilterTo,
    };

    const key = JSON.stringify(videoFilters);
    this.videoDataService.resetForFilters(key);

    this.videoDataService
      .fetchChunk({
        limit: this.limit,
        cursor: undefined,
        filters: videoFilters,
      })
      .subscribe({
        next: (hasMore) => {
          this.hasMoreDown = hasMore;
        },
        error: (err) => {
          console.error('Filter fetch failed:', err);
        },
      });
  }

  loadOlder(): void {
    if (!this.hasMoreDown) return;

    this.videoDataService
      .fetchChunk({
        limit: this.limit,
        cursor: this.lastCursor,
        direction: 'down',
      })
      .subscribe({
        next: (hasMore) => {
          this.hasMoreDown = hasMore;
        },
        error: (err) => console.error(err),
      });
  }

  loadNewer(): void {
    if (!this.hasMoreUp) return;

    this.videoDataService
      .fetchChunk({
        limit: this.limit,
        cursor: this.firstCursor,
        direction: 'up',
      })
      .subscribe({
        next: (hasMore) => {
          this.hasMoreUp = hasMore;
        },
        error: (err) => console.error(err),
      });
  }

  loadMore(): void {
    this.loadOlder();
  }

  watchVideo(videoID: string): void {
    this.router.navigate(['/vplayer'], {
      queryParams: { id: videoID },
    });
  }
}
