import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild, Input, ElementRef, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { HeaderComponent } from '../../siteComponents/headerComponent/header.component';
import { FilterComponent } from '../../utilityComponents/filterComponent/filter.component';
import { FooterComponent } from '../../siteComponents/footerComponent/footer.component';

import { PlatformService } from '../../../service/platformService/platform.service';
import { MediaService } from '../../../service/mediaService/media.service';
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

      if (this.isValidTrackMetadata(this.trackMetadata)) {
        this.track.TrackContainer = this.trackMetadata;
      }

      this.cdr.detectChanges();
    }
  }

  isValidContainer = true;
  isValidVCodec = true;
  isValidBitrate = true;
  isValidWidth = true;
  isValidHeight = true;
  isValidFPS = true;
  isValidSamplerate = true;
  isValidBitDepth= true;
  isValidAChannels = true;

  isValidTrackMetadata(meta: MediaMetadata): boolean {
    const { video, audio, container } = meta;

    const validContainers = [ContainerEnum.MP4, ContainerEnum.MKV];
    if (!validContainers.includes(container)) {
      this.isValidContainer = false;
    }

    // --- Video codec: must be H.264 or H.265 (your "mp4 or mkv" implies these) ---
    const validVCodecs = [VideoCodecEnum.H264, VideoCodecEnum.H265];
    if (!validVCodecs.includes(video.vcodec)) {
      this.isValidVCodec = false;
    }

    // --- Bitrate: must be <= 20 Mbps ---
    const maxBitrates = [
      BitRate.V500K,
      BitRate.V1M,
      BitRate.V2M,
      BitRate.V4M,
      BitRate.V6M,
      BitRate.V8M,
      BitRate.V12M,
      BitRate.V16M,
      BitRate.V20M,
    ];
    if (!maxBitrates.includes(video.bitrate)) {
      this.isValidBitrate = false;
    }

    // --- Resolution: height <= 1440p ---
    if (video.width > 2560) {
      this.isValidWidth = false;
    }
    if (video.height > 1440) {
      this.isValidHeight = false;
    }

    // --- FPS: must be exactly 30 ---
    if (video.fps !== 30) {
      this.isValidFPS = false;
    }

    // --- Audio codec: ANY is allowed ---
    // (no check needed)

    // --- Sample rate: <= 96 kHz ---
    if (audio.samplerate !== SampleRate.Unspecified && audio.samplerate > SampleRate.SR96000)  {
      this.isValidSamplerate = false;
    }

    // --- Bit depth: <= 24-bit ---
    if (audio.bitDepth !== BitDepth.Unspecified && audio.bitDepth > BitDepth.BD24)  {
      this.isValidBitDepth = false;
    }

    console.log(audio.channels);
    console.log(audio.channels == 0);

    if(audio.channels == 0){
      this.isValidAChannels = false;
    }

    console.log(
      this.isValidContainer,
      this.isValidVCodec,
      this.isValidBitrate,
      this.isValidWidth,
      this.isValidHeight,
      this.isValidFPS,
      this.isValidSamplerate,
      this.isValidBitDepth
    )

    if (
      this.isValidContainer == false ||
      this.isValidVCodec == false ||
      this.isValidBitrate == false ||
      this.isValidWidth == false ||
      this.isValidHeight == false ||
      this.isValidFPS == false ||
      this.isValidSamplerate == false ||
      this.isValidBitDepth == false ||
      this.isValidAChannels == false
    ) {
      this.isFailed = true;
      this.trackURL = this.TRACK_REPO + '/ReDS.mp4';
      return false;
    }

    return true;
  }

  isFailed = false;

  toggleOffFailWarning() {
    this.isFailed = false;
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
