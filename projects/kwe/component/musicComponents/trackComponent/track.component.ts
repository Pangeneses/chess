import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild, Input, ElementRef } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FilterComponent } from '../../utilityComponents/filterComponent/filter.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { PlatformService } from '../../../service/platformService/platform.service';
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
} from '../../../types/mediaTypes/media.types';
import { Track, TrackExtended } from '../../../types/trackTypes/track.types';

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

  track: Track = {
    TrackNumber: 0,
    TrackUserID: '',
    TrackAlbumID: '',
    TrackTitle: '',
    TrackContainer: {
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
      duration: 0,
      container: ContainerEnum.Unspecified,
    },
    TrackFilename: '',
    TrackDate: '',
  };

  constructor(
    private router: Router,
    private platformService: PlatformService,
    private trackService: TrackService,
  ) {
    this.platform = this.platformService.platform;
    console.log(this.trackID);
    this.track.TrackNumber = this.trackID;
  }

  ngOnInit(): void {}

  today = new Date();

  trackFile: File | null = null;
  trackURL = this.TRACK_REPO + '/ReDS.mp4';

  @ViewChild('videoPlayer') videoPlayer!: ElementRef<HTMLVideoElement>;

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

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

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      this.trackFile = input.files[0];

      const reader = new FileReader();

      reader.onload = () => (this.trackURL = reader.result as string);

      reader.readAsDataURL(this.trackFile);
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
          TrackContainer: {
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
            duration: 0,
            container: ContainerEnum.Unspecified,
          },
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
            // TODO: Optionally delete the uploaded file here since metadata failed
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
