import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  Input,
  Output,
  ElementRef,
  ChangeDetectorRef,
  EventEmitter,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { PlatformService } from '../../../service/platformService/platform.service';
import { MediaService } from '../../../service/mediaService/media.service';
import { AlbumService } from '../../../service/albumService/album.service';

import { environment } from '../../../environments/environment';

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

import { Track } from '../../../types/albumTypes/album.types';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-component-track',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './track.component.html',
  styleUrl: './track.component.scss',
})
export class TrackComponent implements OnInit, OnDestroy {
  readonly TRACK_REPO = environment.endpoints.cerberus.public + '/track';

  userRole: RoleEnum = RoleEnum.Unauthorized;
  platform = '';

  @Input('trackID') trackID!: number;
  @Output() trackChanged = new EventEmitter<Track & { _file?: File }>();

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

  track: Track & { _file?: File } = {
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
    private platformService: PlatformService,
    private mediaService: MediaService,
    private albumService: AlbumService,
    private cdr: ChangeDetectorRef,
  ) {
    this.platform = this.platformService.platform;
  }

  async ngOnInit(): Promise<void> {
    this.track.TrackNumber = this.trackID ?? 0;
    this.emitTrack();
  }

  today = new Date();

  /* ---------------------------------------------
     Video UI
  --------------------------------------------- */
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
      this.track._file = this.trackFile;

      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result) {
          this.trackURL = reader.result as string;
        }
      };
      reader.readAsDataURL(this.trackFile);

      this.trackMetadata = await this.mediaService.probeMediaMetadata(this.trackFile);

      this.isValidTrackMetadata(this.trackMetadata);

      if (this.trackMetadata) {
        this.track.TrackContainer = this.trackMetadata;
        this.track.TrackDate = this.today.toISOString();
      }

      this.emitTrack();
      this.cdr.detectChanges();
    }
  }

  /* ---------------------------------------------
     Metadata validation
  --------------------------------------------- */
  isValidContainer = true;
  isValidVCodec = true;
  isValidBitrate = true;
  isValidWidth = true;
  isValidHeight = true;
  isValidFPS = true;
  isValidSamplerate = true;
  isValidBitDepth = true;
  isValidAChannels = true;
  isFailed = false;

  isValidTrackMetadata(meta: MediaMetadata): boolean {
    console.log('validating');

    const { video, audio, container } = meta;

    this.isValidContainer = true;
    this.isValidVCodec = true;
    this.isValidBitrate = true;
    this.isValidWidth = true;
    this.isValidHeight = true;
    this.isValidFPS = true;
    this.isValidSamplerate = true;
    this.isValidBitDepth = true;
    this.isValidAChannels = true;

    const validContainers = [ContainerEnum.MP4, ContainerEnum.MKV];
    if (!validContainers.includes(container)) this.isValidContainer = false;

    this.isValidContainer = false;

    const validVCodecs = [VideoCodecEnum.H264, VideoCodecEnum.H265];
    if (!validVCodecs.includes(video.vcodec)) this.isValidVCodec = false;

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
    if (!maxBitrates.includes(video.bitrate)) this.isValidBitrate = false;

    if (video.width > 2560) this.isValidWidth = false;
    if (video.height > 1440) this.isValidHeight = false;

    if (!(video.fps <= 30)) this.isValidFPS = false;

    if (audio.samplerate !== SampleRate.Unspecified && audio.samplerate > SampleRate.SR96000)
      this.isValidSamplerate = false;

    if (audio.bitDepth !== BitDepth.Unspecified && audio.bitDepth > BitDepth.BD24)
      this.isValidBitDepth = false;

    if (audio.channels === 0) this.isValidAChannels = false;

    this.isFailed =
      !this.isValidContainer ||
      !this.isValidVCodec ||
      !this.isValidBitrate ||
      !this.isValidWidth ||
      !this.isValidHeight ||
      !this.isValidFPS ||
      !this.isValidSamplerate ||
      !this.isValidBitDepth ||
      !this.isValidAChannels;

    if (this.isFailed) {
      console.log(
        this.isValidContainer,
        this.isValidVCodec,
        this.isValidBitrate,
        this.isValidWidth,
        this.isValidHeight,
        this.isValidFPS,
        this.isValidSamplerate,
        this.isValidBitDepth,
        this.isValidAChannels,
      );

      return false;
    }

    return true;
  }

  toggleOffFailWarning(): void {
    this.isFailed = false;
  }

  /* ---------------------------------------------
     UPLOAD TRACK (SCRUBBED + CORRECT)
  --------------------------------------------- */
  public async uploadTrack(): Promise<Track> {
    console.log(`\n========== uploadTrack() START (Track #${this.track.TrackNumber}) ==========`);

    try {
      if (!this.trackFile) {
        console.error(`❌ Track #${this.track.TrackNumber} has NO file`);
        throw new Error(`Track ${this.track.TrackNumber} missing file`);
      }

      console.log(`Track #${this.track.TrackNumber} file:`, {
        name: this.trackFile.name,
        size: this.trackFile.size,
        type: this.trackFile.type,
      });

      const form = new FormData();
      form.append('file', this.trackFile);

      console.log(`Sending upload request for Track #${this.track.TrackNumber}…`);

      const start = performance.now();
      const res = await firstValueFrom(this.albumService.uploadVideoFile(form));
      const duration = performance.now() - start;

      console.log(
        `✔ uploadVideoFile() RESPONSE for Track #${this.track.TrackNumber} in ${duration.toFixed(0)}ms`,
        res,
      );

      if (!res || !res.filename) {
        console.error(`❌ Invalid response for Track #${this.track.TrackNumber}`, res);
        throw new Error(`Invalid upload response for Track ${this.track.TrackNumber}`);
      }

      this.track.TrackFilename = res.filename;

      console.log(`✔ Track #${this.track.TrackNumber} assigned filename: ${res.filename}`);

      console.log(`========== uploadTrack() END (Track #${this.track.TrackNumber}) ==========\n`);
      return this.track;
    } catch (err) {
      console.error(`❌ uploadTrack() ERROR (Track #${this.track.TrackNumber})`, err);
      throw err; // important: propagate to Promise.race
    }
  }

  /* ---------------------------------------------
     Title + emit
  --------------------------------------------- */
  onTitleInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.track.TrackTitle = input.value;
    this.emitTrack();
  }

  private emitTrack(): void {
    this.trackChanged.emit(this.track);
  }

  onVideoClick(event: MouseEvent) {
    event.preventDefault();
  }

  ngOnDestroy() {
    console.log(`TrackComponent #${this.trackID} destroyed`);
  }
}
