import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FilterComponent } from '../../utilityComponents/filterComponent/filter.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { PlatformService } from '../../../service/platformService/platform.service';
import { VideoService } from '../../../service/videoService/video.service';

import { environment } from '../../../environments/environment';

import { Filter } from '../../../types/filterTypes/filter.types';
import { VideoExtended } from '../../../types/videoTypes/video.types';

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
  readonly AVATAR_REPO = environment.endpoints.auth.public;

  videoChunk: VideoExtended[] = [];

  isLoading = false;
  hasMoreDown = true;
  hasMoreUp = true;
  readonly limit = 10;

  platform: string = '';

  constructor(
    private router: Router,
    private platformService: PlatformService,
    private videoService: VideoService,
  ) {
    this.videoService.videos$.subscribe((list) => {
      this.videoChunk = list;
    console.log('Videos received:', list);
    console.log('First video VideoPlot:', list[0]?.VideoPlot);
    });
    this.platform = this.platformService.platform;
  }

  ngOnInit(): void {
    this.fetch(this.filtered, undefined, undefined);
  }

  get lastCursor(): string | undefined {
    return this.videoChunk.length ? (this.videoChunk.at(-1) as any)?._id : undefined;
  }

  get firstCursor(): string | undefined {
    return this.videoChunk.length ? (this.videoChunk.at(0) as any)?._id : undefined;
  }

  videoTrackFN(_: number, video: VideoExtended): string {
    return video.VideoID;
  }

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }

  filtered: Filter | undefined = undefined;

  onFiltersChanged(filters: Filter): void {
    this.videoService.clearVideos();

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

    this.videoService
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
          console.error('Video fetch failed:', err);
          if (direction === 'up') {
            this.hasMoreUp = false;
          } else {
            this.hasMoreDown = false;
          }
          this.isLoading = false;
        },
      });
  }

  watchVideo(videoID: string): void {
    const video = this.videoChunk.find((t) => t.VideoID === videoID);
    if (video) {
      this.router.navigate(['/video'], { state: { video } });
    }
  }
}
