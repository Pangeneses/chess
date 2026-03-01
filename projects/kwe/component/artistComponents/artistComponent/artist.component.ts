import { CommonModule } from '@angular/common';
import { Component, ChangeDetectorRef } from '@angular/core';
import { Router, ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { HeaderComponent } from '../../../component/siteComponents/headerComponent/header.component';

import { ArtistService } from '../../../service/artistService/artist.service';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';
import { ArtistExtended } from '../../../types/artistType/artist.type';

@Component({
  selector: 'app-component-artist',
  imports: [FormsModule, CommonModule, HeaderComponent, RouterLink, RouterLinkActive],
  templateUrl: './artist.component.html',
  styleUrl: './artist.component.scss',
})
export class ArtistComponent {
  readonly ABANNER_REPO = environment.endpoints.cerberus.public + '/abanner';

  CurrentUser: UserExtended | null = null;
  CurrentArtist: ArtistExtended | null = null;

  abannerURL = '';
  artistName = '';
  artistAbout = '';
  artistLocation = '';

  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private artistService: ArtistService,
    private cdr: ChangeDetectorRef,
  ) {}

  onUserChanged(user: UserExtended): void {
    const navigation = this.router.currentNavigation();
    const stateArtist = navigation?.extras?.state?.['artist'] || history.state?.artist;

    console.log(stateArtist);

    if (stateArtist) {
      this.CurrentArtist = stateArtist;
      this.loading = false;
      return;
    }

    this.route.queryParams.subscribe((params) => {
      const artistID = params['id'];

      if (artistID) {
        this.loadArtist(artistID);
      } else {
        this.error = 'No Artist ID provided.';
        this.loading = false;
      }
    });
    this.cdr.detectChanges();
  }

  loadArtist(artistID: string) {
    this.loading = true;

    this.artistService.getArtistByID(artistID).subscribe({
      next: (response) => {
        const artistData = response.Artist || response;

        if (!artistData) {
          this.error = 'Artist not found.';
          this.loading = false;
          return;
        }

        this.CurrentArtist = artistData;
        this.setArtistData(artistData);
        this.loading = false;
        console.log(this.CurrentArtist);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading artist:', err);
        this.error = 'Failed to load artist.';
        this.loading = false;
      },
    });
  }

  setArtistData(artist: ArtistExtended) {
    this.artistName = artist.Name;
    this.artistAbout = artist.About;
    this.artistLocation = artist.Location;

    if (artist.ABanner) {
      this.abannerURL = this.ABANNER_REPO + '/' + artist.ABanner;
    }
  }

  async newLink() {
    if (!this.CurrentArtist) return;

    const baseUrl = window.location.origin;
    const payload = `artist|${this.CurrentArtist.ArtistID}`;
    const shareToken = btoa(payload);
    const shareUrl = `${baseUrl}/gate/${shareToken}`;

    try {
      await navigator.clipboard.writeText(shareUrl);
      alert('Share link copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  }
}
