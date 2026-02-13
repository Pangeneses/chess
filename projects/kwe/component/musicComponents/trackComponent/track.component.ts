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
  MediaMetadata,
} from '../../../types/mediaTypes/media.types';
import { Track, TrackExtended } from '../../../types/trackTypes/track.types';

import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile } from '@ffmpeg/util';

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

  ffmpeg = new FFmpeg();
  ffmpegLoaded = false;

  constructor(
    private router: Router,
    private platformService: PlatformService,
    private trackService: TrackService,
  ) {
    this.platform = this.platformService.platform;
  }

  async ngOnInit(): Promise<void> {
    this.track.TrackNumber = this.trackID;

    if (!this.ffmpegLoaded) {
      await this.ffmpeg.load({
        coreURL: 'https://unpkg.com/@ffmpeg/core@0.12.10/dist/ffmpeg-core.js',
        wasmURL: 'https://unpkg.com/@ffmpeg/core@0.12.10/dist/ffmpeg-core.wasm',
        workerURL: 'https://unpkg.com/@ffmpeg/core@0.12.10/dist/ffmpeg-core.worker.js',
      });

      this.ffmpeg.on('log', ({ type, message }) => {
        this.ffmpegLogBuffer.push(message);
      });

      this.ffmpegLoaded = true;
    }
  }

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
    duration: 0,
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

  onFileSelectTriggered(): void {
    this.fileInput.nativeElement.click();
  }

  async onFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      this.trackFile = input.files[0];

      const reader = new FileReader();
      reader.onload = () => (this.trackURL = reader.result as string);
      reader.readAsDataURL(this.trackFile);

      this.trackMetadata = await this.probeMediaMetadataFFmpeg(this.trackFile);
      console.log('Metadata:', this.trackMetadata);
    }
  }

  ffmpegLogBuffer: string[] = [];

  private async probeMediaMetadataFFmpeg(file: File): Promise<MediaMetadata> {
    if (!this.ffmpegLoaded) {
      throw new Error('FFmpeg not loaded');
    }

    // Clear previous logs
    this.ffmpegLogBuffer = [];

    // Write file into FFmpeg FS
    await this.ffmpeg.writeFile('input', await fetchFile(file));

    // Run ffprobe-equivalent
    try {
      await this.ffmpeg.exec(['-i', 'input']);
    } catch {
      // FFmpeg always throws on -i without output, ignore
    }

    const logs = this.ffmpegLogBuffer.join('\n');

    // Parse metadata
    const vcodec = this.parseVideoCodec(logs);
    const acodec = this.parseAudioCodec(logs);
    const width = this.parseWidth(logs);
    const height = this.parseHeight(logs);
    const fps = this.parseFPS(logs);
    const bitrate = this.parseBitrate(logs);
    const samplerate = this.parseSampleRate(logs);
    const channels = this.parseChannels(logs);
    const bitDepth = this.parseBitDepth(logs);
    const duration = this.parseDuration(logs);

    return {
      video: {
        vcodec,
        bitrate,
        width,
        height,
        fps,
      },
      audio: {
        acodec,
        samplerate,
        bitDepth,
        channels,
      },
      duration,
      container: this.detectContainer(file.name),
    };
  }

  private parseVideoCodec(log: string): VideoCodecEnum {
    if (/Video: h264/i.test(log)) return VideoCodecEnum.H264;
    if (/Video: hevc|h265/i.test(log)) return VideoCodecEnum.H265;
    if (/Video: vp9/i.test(log)) return VideoCodecEnum.VP9;
    if (/Video: av1/i.test(log)) return VideoCodecEnum.AV1;
    if (/Video: mpeg4/i.test(log)) return VideoCodecEnum.MPEG4;
    if (/Video: prores/i.test(log)) return VideoCodecEnum.ProRes;
    if (/Video: dnxhd/i.test(log)) return VideoCodecEnum.DNxHD;
    return VideoCodecEnum.Unspecified;
  }

  private parseAudioCodec(log: string): AudioCodecEnum {
    if (/Audio: flac/i.test(log)) return AudioCodecEnum.FLAC;
    if (/Audio: pcm/i.test(log)) return AudioCodecEnum.PCM;
    if (/Audio: mp3/i.test(log)) return AudioCodecEnum.MP3;
    if (/Audio: aac/i.test(log)) return AudioCodecEnum.AAC;
    if (/Audio: opus/i.test(log)) return AudioCodecEnum.OPUS;
    if (/Audio: ogg/i.test(log)) return AudioCodecEnum.OGG;
    if (/Audio: alac/i.test(log)) return AudioCodecEnum.ALAC;
    if (/Audio: ac3/i.test(log)) return AudioCodecEnum.AC3;
    if (/Audio: eac3/i.test(log)) return AudioCodecEnum.EAC3;
    if (/Audio: truehd/i.test(log)) return AudioCodecEnum.TRUEHD;
    if (/Audio: dts/i.test(log)) return AudioCodecEnum.DTS;
    return AudioCodecEnum.Unspecified;
  }
  private parseWidth(log: string): number {
    const match = log.match(/, (\d+)x\d+/);
    return match ? parseInt(match[1], 10) : 0;
  }

  private parseHeight(log: string): number {
    const match = log.match(/, \d+x(\d+)/);
    return match ? parseInt(match[1], 10) : 0;
  }

  private parseFPS(log: string): number {
    const match = log.match(/(\d+(?:\.\d+)?) fps/);
    return match ? Math.round(parseFloat(match[1])) : 0;
  }
  private parseBitrate(log: string): BitRate {
    const match = log.match(/bitrate: (\d+) kb\/s/);
    if (!match) return BitRate.Unspecified;

    const kbps = parseInt(match[1], 10);

    if (kbps < 1000) return BitRate.V500K;
    if (kbps < 2000) return BitRate.V1M;
    if (kbps < 4000) return BitRate.V2M;
    if (kbps < 6000) return BitRate.V4M;
    if (kbps < 8000) return BitRate.V6M;
    if (kbps < 12000) return BitRate.V8M;
    if (kbps < 16000) return BitRate.V12M;
    if (kbps < 20000) return BitRate.V16M;
    if (kbps < 35000) return BitRate.V20M;
    if (kbps < 50000) return BitRate.V35M;
    if (kbps < 100000) return BitRate.V50M;
    return BitRate.V100M;
  }
  private parseSampleRate(log: string): SampleRate {
    const match = log.match(/(\d+) Hz/);
    if (!match) return SampleRate.Unspecified;

    const sr = parseInt(match[1], 10);
    return sr as SampleRate;
  }
  private parseChannels(log: string): number {
    const match = log.match(/Audio:.*?, (\d+) channels/);
    return match ? parseInt(match[1], 10) : 0;
  }
  private parseBitDepth(log: string): BitDepth {
    const match = log.match(/(\d+)-bit/);
    return match ? (parseInt(match[1], 10) as BitDepth) : BitDepth.Unspecified;
  }
  private parseDuration(log: string): number {
    const match = log.match(/Duration: (\d+):(\d+):(\d+\.\d+)/);
    if (!match) return 0;

    const [_, h, m, s] = match;
    return parseInt(h) * 3600 + parseInt(m) * 60 + parseFloat(s);
  }

  private detectContainer(filename: string): ContainerEnum {
    const ext = filename.split('.').pop()?.toLowerCase();

    switch (ext) {
      case 'mp4':
        return ContainerEnum.MP4;
      case 'mkv':
        return ContainerEnum.MKV;
      case 'mov':
        return ContainerEnum.MOV;
      case 'avi':
        return ContainerEnum.AVI;
      case 'webm':
        return ContainerEnum.WEBM;
      default:
        return ContainerEnum.Unspecified;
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
