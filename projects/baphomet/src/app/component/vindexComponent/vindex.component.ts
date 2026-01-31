// vindex.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../headerComponent/header.component';
import { VNavComponent } from '../vnavComponent/vnav.component';
import { FooterComponent } from '../footerComponent/footer.component';

import { VideoDataService } from 'src/app/services/videoDataService/video.data.service';

import { environment } from '@kwe/environments/environment';

import { Video } from '../../types/videoTypes/video.types';
import { VideoFilters } from '../../types/videoTypes/video.types';

@Component({
  selector: 'app-component-vindex',
  imports: [
    CommonModule,
    HeaderComponent,
    VNavComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './vindex.component.html',
  styleUrl: './vindex.component.scss',
})
export class VIndexComponent implements OnInit {

  readonly VIDEO_REPO = environment.endpoints.feeds.public;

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
    this.videoDataService.videos$.subscribe(list => {
      this.videoChunk = list;
    });
  }

  onFiltersChanged(filters: VideoFilters): void {
    const videoFilters = {
      VideoCategory: filters.VideoCategory,
      VideoHashtags: filters?.VideoHashtag,
      VideoPerformerID: filters?.VideoPerformerID,
      VideoFrom: filters?.VideoFrom,
      VideoTo: filters?.VideoTo,
    };

    const key = JSON.stringify(videoFilters);
    this.videoDataService.resetForFilters(key);

    this.videoDataService.fetchChunk({
      limit: this.limit,
      cursor: undefined,
      filters: videoFilters,
    }).subscribe({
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

    this.videoDataService.fetchChunk({
      limit: this.limit,
      cursor: this.lastCursor,
      direction: 'down',
    }).subscribe({
      next: (hasMore) => {
        this.hasMoreDown = hasMore;
      },
      error: (err) => console.error(err),
    });
  }

  loadNewer(): void {
    if (!this.hasMoreUp) return;

    this.videoDataService.fetchChunk({
      limit: this.limit,
      cursor: this.firstCursor,
      direction: 'up',
    }).subscribe({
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