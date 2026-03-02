import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  ViewChild,
  Input,
  Output,
  ElementRef,
  ChangeDetectorRef,
  EventEmitter,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';

import { PlatformService } from '../../../service/platformService/platform.service';
import { MediaService } from '../../../service/mediaService/media.service';
import { TrackService } from '../../../service/trackService/track.service';

import { environment } from '../../../environments/environment';

import { RoleEnum } from '../../../types/enumTypes/enum.types';
import {
  VideoCodecEnum,
  BitRate,
  AudioCodecEnum,
  SampleRate,
  BitDepth,
  ContainerEnum,
  MultiMediaMetadata,
} from '../../../types/mediaTypes/media.types';

import { TrackExtended } from '../../../types/albumTypes/album.types';

@Component({
  selector: 'app-component-track',
  imports: [CommonModule, FormsModule],
  templateUrl: './track.component.html',
  styleUrl: './track.component.scss',
})
export class TrackComponent implements OnInit {
  readonly TRACK_REPO = environment.endpoints.cerberus.public + '/track';

  userRole: RoleEnum = RoleEnum.Unauthorized;
  platform = '';

  @Input() Update(){this.cdr.detectChanges()};

  @Input() trackNumber!: number;
  @Input() albumID!: string;
  @Input() userID!: string;

  @Output() trackUploaded = new EventEmitter<TrackExtended>();
  @Output() trackValidated = new EventEmitter<boolean>();
  @Output() uploadProgress = new EventEmitter<number>();

  trackFile: File | null = null;
  trackURL: string = this.TRACK_REPO + '/ReDS.mp4';

  trackMetadata: MultiMediaMetadata = {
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

  track: Partial<TrackExtended> = {
    TrackNumber: 0,
    TrackUserID: '',
    TrackAlbumID: '',
    TrackTitle: '',
    TrackContainer: this.trackMetadata,
    TrackFilename: '',
    TrackDate: '',
  };

  trackID: string = '';

  isUploading = false;
  isUploaded = false;
  uploadError: string | null = null;

  @ViewChild('videoPlayer') videoPlayer!: ElementRef<HTMLVideoElement>;
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  constructor(
    private platformService: PlatformService,
    private mediaService: MediaService,
    private trackService: TrackService,
    private cdr: ChangeDetectorRef,
  ) {
    this.platform = this.platformService.platform;
  }

  ngOnInit(): void {
    this.track.TrackNumber = this.trackNumber ?? 0;
    this.track.TrackAlbumID = this.albumID ?? '';
    this.track.TrackUserID = this.userID ?? '';
    this.track.TrackDate = new Date().toISOString();
  }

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

      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result) {
          this.trackURL = reader.result as string;
        }
      };
      reader.readAsDataURL(this.trackFile);

      this.trackMetadata = await this.mediaService.probeMediaMetadata(this.trackFile);

      const isValid = this.isValidTrackMetadata(this.trackMetadata);
      this.trackValidated.emit(isValid);

      if (this.trackMetadata) {
        this.track.TrackContainer = this.trackMetadata;
        this.track.TrackDate = new Date().toISOString();
      }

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

  isValidTrackMetadata(meta: MultiMediaMetadata): boolean {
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
      console.log('Validation failed:', {
        container: this.isValidContainer,
        vcodec: this.isValidVCodec,
        bitrate: this.isValidBitrate,
        width: this.isValidWidth,
        height: this.isValidHeight,
        fps: this.isValidFPS,
        samplerate: this.isValidSamplerate,
        bitDepth: this.isValidBitDepth,
        channels: this.isValidAChannels,
      });

      this.isWarning = true;
      return false;
    }

    return true;
  }

  /* ---------------------------------------------
     UPLOAD TRACK
  --------------------------------------------- */
  public async uploadTrack(): Promise<TrackExtended> {
    console.log(`\n========== uploadTrack() START (Track #${this.track.TrackNumber}) ==========`);

    if (this.isUploaded && this.trackID) {
      return this.track as TrackExtended;
    }

    try {
      if (!this.trackFile) throw new Error(`Track ${this.track.TrackNumber} missing file`);
      if (!this.albumID) throw new Error(`Track ${this.track.TrackNumber} missing AlbumID`);
      if (!this.userID) throw new Error(`Track ${this.track.TrackNumber} missing UserID`);

      this.isUploading = true;
      this.uploadProgress.emit(0);

      //
      // STEP 1 — Upload file only
      //
      const fileForm = new FormData();
      fileForm.append('file', this.trackFile);

      const fileRes = await firstValueFrom(this.trackService.uploadTrackFile(fileForm));
      const filename = fileRes.filename;

      //
      // STEP 2 — Create track metadata
      //
      const metaForm = new FormData();
      metaForm.append('TrackUserID', this.userID);
      metaForm.append('TrackAlbumID', this.albumID);
      metaForm.append('TrackTitle', this.track.TrackTitle || '');
      metaForm.append('TrackNumber', this.track.TrackNumber!.toString());
      metaForm.append('TrackFilename', filename);
      metaForm.append('TrackContainer', JSON.stringify(this.track.TrackContainer));
      metaForm.append('TrackDate', this.track.TrackDate || new Date().toISOString());

      const trackRes = await firstValueFrom(this.trackService.createTrack(metaForm));

      //
      // STEP 3 — Save result
      //
      this.trackID = trackRes.TrackID;
      this.track.TrackID = trackRes.TrackID;
      this.track.TrackFilename = trackRes.TrackFilename;
      this.isUploaded = true;

      this.uploadProgress.emit(100);
      this.trackUploaded.emit(trackRes);

      return trackRes;
    } catch (err) {
      this.isUploading = false;
      this.uploadError = err instanceof Error ? err.message : 'Upload failed';
      throw err;
    }
  }

  /* ---------------------------------------------
     DELETE TRACK (Rollback)
  --------------------------------------------- */
  public async deleteTrack(): Promise<void> {
    console.log(`\n========== deleteTrack() START (Track #${this.track.TrackNumber}) ==========`);

    if (!this.trackID) {
      console.log(`⚠ Track #${this.track.TrackNumber} has no ID, nothing to delete`);
      return;
    }

    try {
      console.log(`Deleting Track #${this.track.TrackNumber} (ID: ${this.trackID})…`);

      await firstValueFrom(this.trackService.deleteTrack(this.trackID));

      console.log(`✔ Track #${this.track.TrackNumber} deleted successfully`);

      // Optionally delete the file if separate endpoint
      if (this.track.TrackFilename) {
        try {
          await firstValueFrom(this.trackService.deleteTrackFile(this.track.TrackFilename));
          console.log(`✔ Track file deleted: ${this.track.TrackFilename}`);
        } catch (fileErr) {
          console.warn(`⚠ Failed to delete track file:`, fileErr);
        }
      }

      // Reset state
      this.trackID = '';
      this.isUploaded = false;
      this.track.TrackID = undefined;
      this.track.TrackFilename = '';

      console.log(`========== deleteTrack() END (Track #${this.track.TrackNumber}) ==========\n`);
    } catch (err) {
      console.error(`❌ deleteTrack() ERROR (Track #${this.track.TrackNumber})`, err);
      throw err;
    }
  }

  /* ---------------------------------------------
     Title + state
  --------------------------------------------- */
  onTitleInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.track.TrackTitle = input.value;
  }

  onVideoClick(event: MouseEvent): void {
    event.preventDefault();
  }

  isWarning = false;

  onCloseWarning(): void {
    this.isWarning = false;
  }

  /* ---------------------------------------------
     Public getters for parent component
  --------------------------------------------- */
  public isReady(): boolean {
    return !!this.trackFile && !this.isFailed && !!this.track.TrackTitle;
  }

  public hasFile(): boolean {
    return !!this.trackFile;
  }

  public isValid(): boolean {
    return !this.isFailed;
  }

  public getTrackData(): Partial<TrackExtended> {
    return { ...this.track };
  }

  public getTrackID(): string {
    return this.trackID;
  }
}
