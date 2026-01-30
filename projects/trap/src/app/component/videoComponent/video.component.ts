import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../headerComponent/header.component';
import { FilterComponent, ContentFilters } from '../filterComponent/filter.component';
import { FooterComponent } from '../footerComponent/footer.component';

import { VideoService } from '../../services/videoService/video.service';
import { Video } from 'src/app/types/videoTypes/video.types';
import { environment } from '@kwe/environments/environment';

@Component({
  selector: 'app-component-video',
  imports: [
    CommonModule,
    HeaderComponent,
    FilterComponent,
    FooterComponent,
  ],
  templateUrl: './video.component.html',
  styleUrl: './video.component.scss',
})
export class VideoComponent {

  readonly AVATAR_REPO = environment.endpoints.feeds.public;

  videoChunk: Video[] = [];

  isLoading = false;
  hasMore = true;

  readonly limit = 10;

  constructor(
    private router: Router,
    private videoService: VideoService,
  ) {
    this.videoService.stream$.subscribe(list => {
      this.videoChunk = list;
    });
  }

  get lastCursor(): string | undefined {
    return this.videoChunk.at(-1)?.VideoID;
  }

  get firstCursor(): string | undefined {
    return this.videoChunk.at(0)?.VideoID;
  }

  videoTrackFN(_: number, video: Video): string {
    return video.VideoID;
  }

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }

  onFiltersChanged(filters: ContentFilters): void {
    // Map generic filters to video-specific properties
    const videoFilters = {
      VideoCategory: filters.Category,
      VideoHashtags: filters.Hashtags,
      VideoPerformerID: filters.PerformerID,
      VideoFrom: filters.From,
      VideoTo: filters.To,
    };

    const key = JSON.stringify(videoFilters);
    this.hasMore = true;

    this.videoService.resetForFilters(key);
    this.fetch(undefined, videoFilters);
  }

  loadOlder(): void {
    if (this.isLoading || !this.hasMore) return;
    this.fetch(this.lastCursor, undefined, 'down');
  }

  loadNewer(): void {
    if (this.isLoading) return;
    this.fetch(this.firstCursor, undefined, 'up');
  }

  private fetch(
    cursor?: string,
    filters?: any,
    direction?: 'up' | 'down'
  ): void {

    this.isLoading = true;

    this.videoService.fetchChunk({
      limit: this.limit,
      cursor,
      direction,
      filters,
    }).subscribe({
      next: hasMore => {
        this.hasMore = hasMore;
        this.isLoading = false;
      },
      error: err => {
        console.error('Video fetch failed:', err);
        this.isLoading = false;
        this.hasMore = false;
      }
    });
  }

  viewVideo(videoID: string): void {
    const video = this.videoChunk.find(v => v.VideoID === videoID);
    if (video) {
      this.router.navigate(['/video', videoID], { state: { video } });
    }
  }
}