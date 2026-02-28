import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { PlatformService } from '../../../service/platformService/platform.service';
import { UserService } from '../../../service/userService/user.service';
import { ArtistService } from '../../../service/artistService/artist.service';
import { AlbumService } from '../../../service/albumService/album.service';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';
import { ArtistExtended } from '../../../types/artistType/artist.type';
import { AlbumExtended, TrackExtended } from '../../../types/albumTypes/album.types';

@Component({
  selector: 'app-component-album',
  imports: [CommonModule, HeaderComponent, FooterComponent, RouterLink, RouterLinkActive],
  templateUrl: './album.component.html',
  styleUrl: './album.component.scss',
})
export class AlbumComponent implements OnInit {
  readonly TRACK_REPO = environment.endpoints.cerberus.public + '/track';
  readonly COVER_REPO = environment.endpoints.cerberus.public + '/cover';

  CurrentArtist: ArtistExtended | null = null;
  CurrentUser: UserExtended | null = null;
  CurrentAlbum: AlbumExtended | null = null;

  platform: string = '';

  loading = true;
  error: string | null = null;

  @ViewChild('videoPlayer') videoPlayer!: ElementRef<HTMLVideoElement>;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private platformService: PlatformService,
    private userService: UserService,
    private artistService: ArtistService,
    private albumService: AlbumService,
    private cdr: ChangeDetectorRef,
  ) {
    this.platform = this.platformService.platform;
  }

  ngOnInit(): void {
    // Setup user subscription
    this.userService.currentUser$.subscribe((user) => {
      this.CurrentUser = user;

      const isSharedLink = sessionStorage.getItem('isSharedLink') === 'true';

      if (!this.CurrentUser && !isSharedLink) {
        this.router.navigate(['/landing']);
        return;
      }

      if (this.CurrentUser?.ID) {
        this.artistService.getArtistByUserID(this.CurrentUser.ID).subscribe({
          next: (artist) => {
            if (!artist) {
              console.log('No artist exists yet for this user.');
              return;
            }
            this.CurrentArtist = artist;
          },
          error: (err) => console.error('Failed to load artist:', err),
        });
      }
    });

    // Check for album from navigation state first
    const navigation = this.router.currentNavigation();
    const stateAlbum = navigation?.extras?.state?.['album'] || history.state?.album;

    if (stateAlbum) {
      this.CurrentAlbum = stateAlbum;
      this.loading = false;
      this.initializeFirstTrack();
      return;
    }

    // Check for album ID in query params (shared link flow)
    this.route.queryParams.subscribe((params) => {
      const albumID = params['id'];

      if (albumID) {
        this.loadAlbum(albumID);
      } else {
        this.error = 'No Album ID provided.';
        this.loading = false;
      }
    });
  }

  loadAlbum(albumID: string) {
    this.loading = true;

    this.albumService.getAlbumByID(albumID).subscribe({
      next: (response) => {
        const albumData = response.Album || response;

        if (!albumData) {
          this.error = 'Album not found.';
          this.loading = false;
          return;
        }

        this.CurrentAlbum = albumData;
        this.loading = false;
        console.log(this.CurrentAlbum);
        this.initializeFirstTrack();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading album:', err);
        this.error = 'Failed to load album.';
        this.loading = false;
      },
    });
  }

  initializeFirstTrack() {
    if (!this.CurrentAlbum?.AlbumTracks) return;

    const track = this.CurrentAlbum.AlbumTracks.find((a) => a.TrackNumber === 0);
    if (track) {
      this.mediaSource = this.TRACK_REPO + '/' + track.TrackFilename;
    }
  }

  async newLink() {
    if (!this.CurrentAlbum) return;

    const baseUrl = window.location.origin;
    const payload = `album|${this.CurrentAlbum.AlbumID}`;
    const shareToken = btoa(payload);
    const shareUrl = `${baseUrl}/gate/${shareToken}`;

    try {
      await navigator.clipboard.writeText(shareUrl);
      alert('Share link copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  }

  trackFN(_: number, track: TrackExtended): string {
    return track.TrackID;
  }

  mediaSource = '';
  playing = 0;

  onPlay(TrackNumber: number): void {
    if (!this.CurrentAlbum?.AlbumTracks) return;

    const track = this.CurrentAlbum.AlbumTracks.find((a) => a.TrackNumber === TrackNumber);
    if (track) {
      this.mediaSource = this.TRACK_REPO + '/' + track.TrackFilename;
      this.playing = track.TrackNumber;

      this.cdr.detectChanges();

      const el = this.videoPlayer.nativeElement;
      el.currentTime = 0;
      el.play();
    }
  }

  onVideoEnded() {
    if (!this.CurrentAlbum?.AlbumTracks) return;

    if (this.playing + 1 < this.CurrentAlbum.AlbumTracks.length) {
      this.playing = this.playing + 1;
      const track = this.CurrentAlbum.AlbumTracks.find((a) => a.TrackNumber === this.playing);
      if (!track) {
        alert('Playback failure!');
        return;
      }
      this.mediaSource = this.TRACK_REPO + '/' + track.TrackFilename;

      this.cdr.detectChanges();

      const el = this.videoPlayer.nativeElement;
      el.currentTime = 0;
      el.play();
    }
  }
}