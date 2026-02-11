import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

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
  readonly ALBUM_COVER_REPO = environment.endpoints.auth.public + '/cover';

  albumChunk: AlbumExtended[] = [];

  isLoading = false;
  hasMoreDown = true;
  hasMoreUp = true;
  readonly limit = 10;

  platform = '';

  filtered: Filter | undefined = undefined;

  constructor(
    private router: Router,
    private platformService: PlatformService,
    private albumService: AlbumService,
  ) {
    this.platform = this.platformService.platform;
  }

  ngOnInit(): void {}

  /* ---------------------------------------------
     TrackBy for ngFor
  --------------------------------------------- */
  albumTrackFN(_: number, album: AlbumExtended): string {
    return album.AlbumID;
  }

  /* ---------------------------------------------
     Clean NBSP
  --------------------------------------------- */
  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }

  /* ---------------------------------------------
     Cursors 
  --------------------------------------------- */
  get lastCursor(): string | undefined {
    return this.albumChunk.at(-1)?.AlbumID;
  }

  get firstCursor(): string | undefined {
    return this.albumChunk.at(0)?.AlbumID;
  }

  /* ---------------------------------------------
     Filters changed
  --------------------------------------------- */
  onFiltersChanged(filters: Filter): void {
    this.albumService.clearAlbums();
    this.filtered = filters;

    // Reset state
    this.albumChunk = [];
    this.hasMoreDown = true;
    this.hasMoreUp = true;

    this.fetch(filters, undefined, 'down');
  }

  /* ---------------------------------------------
     Load older (scroll up)
  --------------------------------------------- */
  loadOlder(): void {
    if (!this.hasMoreUp || this.isLoading) return;
    this.fetch(this.filtered, this.firstCursor, 'up');
  }

  /* ---------------------------------------------
     Load newer (scroll down)
  --------------------------------------------- */
  loadNewer(): void {
    if (!this.hasMoreDown || this.isLoading) return;
    this.fetch(this.filtered, this.lastCursor, 'down');
  }

  /* ---------------------------------------------
     Fetch chunk 
  --------------------------------------------- */
  private fetch(
    filter: Filter | undefined,
    lastID?: string,
    direction: 'up' | 'down' = 'down',
  ): void {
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

          if (direction === 'up') this.hasMoreUp = false;
          else this.hasMoreDown = false;

          this.isLoading = false;
        },
      });
  }

  /* ---------------------------------------------
     Navigate to album (set-theoretic: element selection)
  --------------------------------------------- */
  listenToAlbum(albumID: string): void {
    const album = this.albumChunk.find((a) => a.AlbumID === albumID);
    if (album) {
      this.router.navigate(['/album'], { state: { album } });
    }
  }
}
