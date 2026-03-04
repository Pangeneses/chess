import { CommonModule } from '@angular/common';
import { Component, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { switchMap, tap, EMPTY } from 'rxjs';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { TimesliderComponent } from '../../../component/utilityComponents/timesliderComponent/timeslider.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { PlatformService } from '../../../service/platformService/platform.service';
import { ArtistService } from '../../../service/artistService/artist.service';
import { AlbumService } from '../../../service/albumService/album.service';
import { TrackService } from '../../../service/trackService/track.service';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';
import { ArtistExtended } from '../../../types/artistType/artist.type';
import { AlbumExtended, TrackExtended } from '../../../types/albumTypes/album.types';

@Component({
  selector: 'app-component-album',
  imports: [
    CommonModule,
    HeaderComponent,
    TimesliderComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './album.component.html',
  styleUrl: './album.component.scss',
})
export class AlbumComponent {
  readonly TRACK_REPO = environment.endpoints.cerberus.public + '/track';
  readonly COVER_REPO = environment.endpoints.cerberus.public + '/cover';

  CurrentUser: UserExtended | null = null;
  CurrentArtist: ArtistExtended | null = null;
  CurrentAlbum: AlbumExtended | null = null;
  albumTracks: TrackExtended[] = [];

  platform: string = '';

  loading = true;
  error: string | null = null;

  @ViewChild('videoPlayer') videoPlayer!: ElementRef<HTMLVideoElement>;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private platformService: PlatformService,
    private artistService: ArtistService,
    private albumService: AlbumService,
    private trackService: TrackService,
    private cdr: ChangeDetectorRef,
  ) {
    this.platform = this.platformService.platform;
  }

  onUserChanged(user: UserExtended): void {
    this.CurrentUser = user;

    const nav = this.router.currentNavigation();
    const navAlbum = nav?.extras?.state?.['album'] || history.state?.album;

    this.route.queryParams
      .pipe(
        switchMap((params) => {
          const albumID = params['id'];

          if (navAlbum) {
            this.CurrentAlbum = navAlbum;
            this.loading = false;
            this.loadAlbumTracks(navAlbum.AlbumID);

            return this.artistService.getArtistByUserID(navAlbum.AlbumUserID);
          }

          if (albumID) {
            return this.albumService.getAlbumByID(albumID).pipe(
              tap((album) => {
                this.CurrentAlbum = album;
                this.loadAlbumTracks(album.AlbumID);
              }),
              switchMap((album) => this.artistService.getArtistByUserID(album.AlbumUserID)),
            );
          }

          if (user.Username === 'guestuser') {
            this.error = 'No Album ID provided.';
            this.loading = false;
            this.router.navigate(['/collection']);
          }

          return EMPTY;
        }),
      )
      .subscribe({
        next: (artist) => {
          if (!artist) {
            console.log('No artist exists yet for this user.');
            return;
          }
          this.CurrentArtist = artist;
          this.cdr.detectChanges();
        },
        error: (err) => console.error('Failed to load artist:', err),
      });
  }

  loadAlbum(albumID: string): void {
    this.loading = true;

    this.albumService.getAlbumByID(albumID).subscribe({
      next: (albumData) => {
        if (!albumData) {
          this.error = 'Album not found.';
          this.loading = false;
          return;
        }

        this.CurrentAlbum = albumData;
        this.loading = false;

        console.log('Album loaded:', this.CurrentAlbum);

        // Load tracks for this album
        this.loadAlbumTracks(albumData.AlbumID);

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading album:', err);
        this.error = 'Failed to load album.';
        this.loading = false;
      },
    });
  }

  loadAlbumTracks(albumID: string): void {
    this.trackService.getTracksByAlbumID(albumID).subscribe({
      next: (tracks) => {
        this.albumTracks = tracks.sort((a, b) => a.TrackNumber - b.TrackNumber);
        console.log('Tracks loaded:', this.albumTracks.length);

        this.initializeFirstTrack();

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading tracks:', err);
      },
    });
  }

  initializeFirstTrack(): void {
    if (!this.albumTracks || this.albumTracks.length === 0) return;

    const track = this.albumTracks.find((t) => t.TrackNumber === 0) || this.albumTracks[0];
    if (track) {
      this.mediaSource = this.TRACK_REPO + '/' + track.TrackFilename;
    }
  }

  async newLink(): Promise<void> {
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

  playing: number | null = null;
  isPlaying = false;
  isPaused = false;

  duration = 0;
  currentTime = 0;

  onPlay(trackNumber: number): void {
    if (!this.albumTracks?.length) return;

    const track = this.albumTracks.find((t) => t.TrackNumber === trackNumber);
    if (!track) return;

    const el = this.videoPlayer.nativeElement;
    const isSameTrack = this.playing === trackNumber;

    if (isSameTrack && this.isPaused) {
      el.play();
      this.isPlaying = true;
      this.isPaused = false;
      return;
    }

    this.playing = trackNumber;
    this.mediaSource = this.TRACK_REPO + '/' + track.TrackFilename;
    this.isPlaying = false;
    this.isPaused = false;
    this.currentTime = 0;
    this.duration = 0;
    this.cdr.detectChanges();

    el.load();
    el.play();
    this.isPlaying = true;
  }

  onSeek(time: number): void {
    this.videoPlayer.nativeElement.currentTime = time;
    this.currentTime = time;
  }

  onNativeTimeUpdate(): void {
    this.currentTime = this.videoPlayer.nativeElement.currentTime;
    this.cdr.detectChanges();
  }

  onNativeLoadedMetadata(): void {
    this.duration = this.videoPlayer.nativeElement.duration || 0;
    this.cdr.detectChanges();
  }

  onPause(): void {
    const el = this.videoPlayer.nativeElement;
    el.pause();
    this.isPlaying = false;
    this.isPaused = true;
  }

  onStop(): void {
    const el = this.videoPlayer.nativeElement;
    el.pause();
    el.currentTime = 0;
    this.isPlaying = false;
    this.isPaused = false;
    this.playing = null;
    this.currentTime = 0;
  }

  onVideoEnded(): void {
    if (!this.albumTracks?.length) return;
    const nextNumber = (this.playing ?? 0) + 1;
    const next = this.albumTracks.find((t) => t.TrackNumber === nextNumber);

    if (!next) {
      this.isPlaying = false;
      this.isPaused = false;
      this.playing = null;
      this.currentTime = 0;
      return;
    }

    this.playing = next.TrackNumber;
    this.mediaSource = this.TRACK_REPO + '/' + next.TrackFilename;
    this.currentTime = 0;
    this.duration = 0;
    this.cdr.detectChanges();

    const el = this.videoPlayer.nativeElement;
    el.load();
    el.play();
    this.isPlaying = true;
    this.isPaused = false;
  }
}
