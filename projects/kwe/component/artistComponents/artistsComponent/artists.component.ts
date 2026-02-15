import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FilterComponent } from '../../utilityComponents/filterComponent/filter.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { PlatformService } from '../../../service/platformService/platform.service';
import { UserService } from '../../../service/userService/user.service';
import { ArtistService } from '../../../service/artistService/artist.service';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';
import { ArtistExtended } from '../../../types/artistType/artist.type';
import { Filter } from '../../../types/filterTypes/filter.types';

@Component({
  selector: 'app-component-artists',
  imports: [
    CommonModule,
    HeaderComponent,
    FilterComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './artists.component.html',
  styleUrl: './artists.component.scss',
})
export class ArtistsComponent implements OnInit {
  readonly AVATAR_REPO = environment.endpoints.auth.public;
  readonly ABANNER_REPO = environment.endpoints.cerberus.public + '/abanner';

  CurrentUser: UserExtended | null = null;

  artistChunk: ArtistExtended[] = [];

  isLoading = false;
  hasMoreDown = true;
  hasMoreUp = true;
  readonly limit = 10;

  platform: string = '';

  constructor(
    private router: Router,
    private platformService: PlatformService,
    private userService: UserService,
    private artistService: ArtistService,
  ) {
    this.artistService.artists$.subscribe((list) => {
      this.artistChunk = list;
    });
    this.platform = this.platformService.platform;
  }

  ngOnInit(): void {
    this.userService.currentUser$.subscribe((user) => {
      this.CurrentUser = user;

      if (this.CurrentUser === null) {
        this.router.navigate(['/']);
        return;
      }
      this.fetch(this.filtered, undefined, undefined);
    });
  }

  get lastCursor(): string | undefined {
    return this.artistChunk.length ? (this.artistChunk.at(-1) as any)?._id : undefined;
  }

  get firstCursor(): string | undefined {
    return this.artistChunk.length ? (this.artistChunk.at(0) as any)?._id : undefined;
  }

  artistTrackFN(_: number, artist: ArtistExtended): string {
    return artist.ArtistID;
  }

  CleanNBSP(text: string): string {
    return text?.replace(/\u00A0/g, ' ') ?? '';
  }

  filtered: Filter | undefined = undefined;

  onFiltersChanged(filters: Filter): void {
    this.artistService.clearArtists();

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

    this.artistService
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
          console.error('Thread fetch failed:', err);
          if (direction === 'up') {
            this.hasMoreUp = false;
          } else {
            this.hasMoreDown = false;
          }
          this.isLoading = false;
        },
      });
  }

  readArtist(artistID: string): void {
    const artist = this.artistChunk.find((t) => t.ArtistID === artistID);
    if (artist) {
      this.router.navigate(['/artist'], { state: { artist } });
    }
  }
}
