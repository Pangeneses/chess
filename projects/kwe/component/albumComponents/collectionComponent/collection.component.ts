import { CommonModule } from '@angular/common';
import { Component, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FilterComponent } from '../../utilityComponents/filterComponent/filter.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { PlatformService } from '../../../service/platformService/platform.service';
import { AlbumService } from '../../../service/albumService/album.service';
import { TrackService } from '../../../service/trackService/track.service';

import { environment } from '../../../environments/environment';

import { Filter } from '../../../types/filterTypes/filter.types';
import { UserExtended } from '../../../types/userTypes/user.types';
import { ArtistExtended } from '../../../types/artistType/artist.type';
import { AlbumExtended, TrackExtended } from '../../../types/albumTypes/album.types';
import { ArtistService } from '../../../service/artistService/artist.service';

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
export class CollectionComponent {
  readonly ALBUM_COVER_REPO = environment.endpoints.cerberus.public + '/cover';

  CurrentArtist!: ArtistExtended;
  CurrentUser!: UserExtended;

  albumChunk: AlbumExtended[] = [];
  albumTracksMap = new Map<string, TrackExtended[]>();

  isLoading = false;
  hasMoreDown = true;
  hasMoreUp = true;
  readonly limit = 10;

  platform = '';
  filtered: Filter | undefined = undefined;

  constructor(
    private router: Router,
    private platformService: PlatformService,
    private artistService: ArtistService,
    private albumService: AlbumService,
    private trackService: TrackService,
    private cdr: ChangeDetectorRef,
  ) {
    this.platform = this.platformService.platform;
    this.albumService.albums$.subscribe((list) => {
      console.log('Albums updated:', list.length);
      this.albumChunk = list;
      // Load tracks for newly fetched albums
      this.loadTracksForAlbums(list);
    });
  }

  ngOnInit(): void {
    this.fetch(this.filtered);
  }

  onUserChanged(user: UserExtended): void {
    this.CurrentUser = user;
    this.artistService.getArtistByUserID(this.CurrentUser.ID).subscribe({
      next: (artist: ArtistExtended) => {
        if (!artist) {
          console.log('No artist exists yet for this user.');
          return;
        }

        this.CurrentArtist = artist;
      },
      error: (err) => console.error('Failed to load artist:', err),
    });
    this.cdr.detectChanges();
  }

  /* ---------------------------------------------
     Load Tracks for Albums
  --------------------------------------------- */
  private loadTracksForAlbums(albums: AlbumExtended[]): void {
    albums.forEach(album => {
      // Skip if already loaded
      if (this.albumTracksMap.has(album.AlbumID)) {
        return;
      }

      this.trackService.getTracksByAlbumID(album.AlbumID).subscribe({
        next: (tracks) => {
          this.albumTracksMap.set(album.AlbumID, tracks.sort((a, b) => a.TrackNumber - b.TrackNumber));
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error(`Failed to load tracks for album ${album.AlbumID}:`, err);
          this.albumTracksMap.set(album.AlbumID, []);
        }
      });
    });
  }

  getAlbumTracks(albumID: string): TrackExtended[] {
    return this.albumTracksMap.get(albumID) || [];
  }

  /* ---------------------------------------------
     TrackBy
  --------------------------------------------- */
  albumFN(_: number, album: AlbumExtended): string {
    return album.AlbumID;
  }

  trackFN(_: number, track: TrackExtended): string {
    return track.TrackID;
  }

  /* ---------------------------------------------
     Helpers
  --------------------------------------------- */
  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }

  get lastCursor(): string | undefined {
    return this.albumChunk.at(-1)?.AlbumID;
  }

  get firstCursor(): string | undefined {
    return this.albumChunk.at(0)?.AlbumID;
  }

  /* ---------------------------------------------
     Filters
  --------------------------------------------- */
  onFiltersChanged(filters: Filter): void {
    this.albumService.clearAlbums();
    this.albumTracksMap.clear();
    this.filtered = filters;

    this.albumChunk = [];
    this.hasMoreDown = true;
    this.hasMoreUp = true;

    this.fetch(filters, undefined, 'down');
  }

  /* ---------------------------------------------
     Pagination
  --------------------------------------------- */
  loadOlder(): void {
    if (!this.hasMoreUp || this.isLoading) return;
    this.fetch(this.filtered, this.firstCursor, 'up');
  }

  loadNewer(): void {
    if (!this.hasMoreDown || this.isLoading) return;
    this.fetch(this.filtered, this.lastCursor, 'down');
  }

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
     Navigate to album
  --------------------------------------------- */
  listenToAlbum(albumID: string): void {
    const album = this.albumChunk.find((a) => a.AlbumID === albumID);
    if (album) {
      this.router.navigate(['/album'], { state: { album } });
    }
  }
}