import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild, Input, ElementRef, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FilterComponent } from '../../utilityComponents/filterComponent/filter.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { PlatformService } from '../../../service/platformService/platform.service';
import { MediaService } from '../../../service/mediaService/media.service'
import { TrackService } from '../../../service/trackService/track.service';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';
import { RoleEnum } from '../../../types/enumTypes/enum.types';

import {
  VideoCodecEnum,
  BitRate,
  AudioCodecEnum,
  SampleRate,
  BitDepth,
  ContainerEnum,
  MediaMetadata,
} from '../../../types/mediaTypes/media.types';

import { Track } from '../../../types/trackTypes/track.types';

@Component({
  selector: 'app-component-track',
  imports: [
    CommonModule,
    HeaderComponent,
    FilterComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './track.component.html',
  styleUrl: './track.component.scss',
})
export class TrackComponent implements OnInit {
  readonly TRACK_REPO = environment.endpoints.cerberus.public + '/track';

  CurrentUser: UserExtended | null = null;
  userRole: RoleEnum = RoleEnum.Unauthorized;

  platform: string = '';

  @Input('trackID') trackID!: number;

  trackFile: File | null = null;
  trackURL: string = this.TRACK_REPO + '/ReDS.mp4';

  trackMetadata: MediaMetadata = {
    video: {
      vcodec: VideoCodecEnum.Unspecified,
      bitrate: BitRate.Unspecified,
      width: 0,
      height: 0,
      fps: 0,
    },
    audio: {
      acodec: AudioCodecEnum.Unspecified,
      samplerate: SampleRate.Unspecified,
      bitDepth: BitDepth.Unspecified,
      channels: 0,
    },
    duration: '',
    container: ContainerEnum.Unspecified,
  };

  track: Track = {
    TrackNumber: 0,
    TrackUserID: '',
    TrackAlbumID: '',
    TrackTitle: '',
    TrackContainer: this.trackMetadata,
    TrackFilename: '',
    TrackDate: '',
  };

  @ViewChild('videoPlayer') videoPlayer!: ElementRef<HTMLVideoElement>;
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  constructor(
    private router: Router,
    private platformService: PlatformService,
    private mediaService: MediaService,
    private trackService: TrackService,
    private cdr: ChangeDetectorRef,
  ) {
    this.platform = this.platformService.platform;
  }

  async ngOnInit(): Promise<void> {
    if (this.trackID) {
      this.track.TrackNumber = this.trackID;
    }

    this.track = { ...this.track, TrackNumber: this.trackID, TrackTitle: '' };

    this.videoPlayer.nativeElement.muted = false;
  }

  today = new Date();

  toggleFullscreen(event: Event): void {
    event.stopPropagation();

    const videoElement = this.videoPlayer.nativeElement;

    if (!document.fullscreenElement) {
      videoElement.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  }

  onFileSelectTriggered(): void {
    this.fileInput.nativeElement.click();
  }

  async onFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      this.trackFile = input.files[0];

      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result) {
          this.trackURL = reader.result as string;
        }
      };
      reader.readAsDataURL(this.trackFile);

      this.trackMetadata = await this.mediaService.probeMediaMetadata(this.trackFile);
      console.log('Metadata:', this.trackMetadata);

      this.track.TrackContainer = this.trackMetadata;

      this.cdr.detectChanges();
    }
  }

  submitVideo(): void {
    if (!this.track.TrackTitle) {
      alert('Title and info are required.');
      return;
    }

    if (!this.CurrentUser) {
      alert('Cannot submit video: missing user.');
      return;
    }

    if (!this.trackFile) {
      alert('Please select a video file to upload.');
      return;
    }

    const fileFormData = new FormData();
    fileFormData.append('file', this.trackFile);

    this.trackService.uploadVideoFile(fileFormData).subscribe({
      next: (uploadResponse) => {
        const trackData: Track = {
          TrackNumber: 0,
          TrackUserID: this.CurrentUser!.ID,
          TrackAlbumID: '',
          TrackTitle: this.track.TrackTitle,
          TrackContainer: this.trackMetadata,
          TrackFilename: uploadResponse,
          TrackDate: this.today.toISOString(),
        };

        this.trackService.newTrack(trackData).subscribe({
          next: () => {
            alert('Video uploaded!');
            this.router.navigate(['/repository']);
          },
          error: (err) => {
            console.error('Metadata creation error', err);
            alert('Failed to save video metadata');
          },
        });
      },
      error: (err) => {
        console.error('File upload error', err);
        alert('Failed to upload video file');
      },
    });
  }
}
