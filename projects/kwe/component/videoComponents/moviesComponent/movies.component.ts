import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { CategoryComponent } from '../../../component/utilityComponents/categoryComponent/category.component';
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
    CategoryComponent,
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
  hasMore = true;
  readonly limit = 10;

  platform: string = '';

  constructor(
    private router: Router,
    private platformService: PlatformService,
    private videoService: VideoService,
  ) {
    this.videoService.videos$.subscribe((list) => {
      this.videoChunk = list;
    });
    this.platform = this.platformService.platform;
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

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }

  onFiltersChanged(filters: Filter): void {
    const key = JSON.stringify(filters);
    this.hasMore = true;

    this.videoService.resetForFilters(key);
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

    this.videoService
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
          console.error('Thread fetch failed:', err);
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
