import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { interval, Subscription } from 'rxjs';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FilterComponent } from '../../utilityComponents/filterComponent/filter.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { PlatformService } from '../../../service/platformService/platform.service';
import { AlbumService } from '../../../service/albumService/album.service';

import { environment } from '../../../environments/environment';

import { Filter } from '../../../types/filterTypes/filter.types';
import { AlbumExtended } from '../../../types/albumTypes/album.types';

@Component({
  selector: 'app-component-collection',
  imports: [
    CommonModule,
    HeaderComponent,
    FilterComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './collection.component.html',
  styleUrl: './collection.component.scss',
})
export class CollectionComponent implements OnInit {
  readonly AVATAR_REPO = environment.endpoints.auth.public;

  albumChunk: AlbumExtended[] = [];

  isLoading = false;
  hasMoreDown = true;
  hasMoreUp = true;
  readonly limit = 10;

  platform: string = '';

  constructor(
    private router: Router,
    private platformService: PlatformService,
    private albumService: AlbumService,
  ) {
    this.platform = this.platformService.platform;
  }

  ngOnInit(): void {
  }

  albumTrackFN(_: number, album: AlbumExtended): string {
    return album.AlbumID;
  }

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }

  get lastCursor(): string | undefined {
    const cursor = this.albumChunk.length ? (this.albumChunk.at(-1) as any)?._id : undefined;
    return cursor;
  }

  get firstCursor(): string | undefined {
    const cursor = this.albumChunk.length ? (this.albumChunk.at(0) as any)?._id : undefined;
    return cursor;
  }

  filtered: Filter | undefined = undefined;

  onFiltersChanged(filters: Filter): void {
    this.albumService.clearAlbums();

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

    this.albumService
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
          console.error('Album fetch failed:', err);
          if (direction === 'up') {
            this.hasMoreUp = false;
          } else {
            this.hasMoreDown = false;
          }
          this.isLoading = false;
        },
      });
  }

  listenToAlbum(albumID: string): void {
    const album = this.albumChunk.find((t) => t.AlbumID === albumID);
    if (album) {
      this.router.navigate(['/album'], { state: { album } });
    }
  }
}