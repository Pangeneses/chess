import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { UserService } from '../../../service/userService/user.service';
import { ArtistService } from '../../../service/artistService/artist.service';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';
import { ArtistExtended } from '@kwe/types/artistType/artist.type';

@Component({
  selector: 'app-component-artist',
  imports: [FormsModule, CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './artist.component.html',
  styleUrl: './artist.component.scss',
})
export class ArtistComponent implements OnInit {
  readonly ABANNER_REPO = environment.endpoints.cerberus.public + '/abanner';

  CurrentArtist: ArtistExtended | null = null;
  CurrentUser: UserExtended | null = null;

  abannerURL = this.ABANNER_REPO + '/25f13215-abe6-499b-8507-4b38b0b8ca11.webp';

  artistName: string = '';
  artistAbout: string = '';
  artistLocation: string = '';

  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private userService: UserService,
    private artistService: ArtistService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    // Check for artist from navigation state first
    const navigation = this.router.currentNavigation();
    const stateArtist = navigation?.extras?.state?.['artist'] || history.state?.artist;

    if (stateArtist) {
      this.CurrentArtist = stateArtist;
      this.setArtistData(stateArtist);
      this.loading = false;
      return;
    }

    // Check for artist ID in query params (shared link flow)
    this.route.queryParams.subscribe((params) => {
      const artistID = params['id'];

      if (artistID) {
        this.loadArtist(artistID);
      } else {
        // No ID provided, try to load by current user
        this.loadArtistByUser();
      }
    });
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

  loadArtistByUser() {
    this.userService.currentUser$.subscribe((user) => {
      this.CurrentUser = user;

      const isSharedLink = sessionStorage.getItem('isSharedLink') === 'true';

      if (!this.CurrentUser && !isSharedLink) {
        this.router.navigate(['/landing']);
        return;
      }

      if (this.CurrentUser?.ID) {
        this.artistService.getArtistByUserID(this.CurrentUser.ID).subscribe({
          next: (response) => {
            const artistData = response.Artist || response;

            if (!artistData) {
              console.log('No artist exists yet for this user.');
              this.loading = false;
              return;
            }

            this.CurrentArtist = artistData;
            this.setArtistData(artistData);
            this.loading = false;
          },
          error: (err) => {
            console.error('Failed to load artist:', err);
            this.loading = false;
          },
        });
      }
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