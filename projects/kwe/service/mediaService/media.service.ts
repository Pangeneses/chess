import { Injectable } from '@angular/core';

import {
  VideoCodecEnum,
  BitRate,
  AudioCodecEnum,
  SampleRate,
  BitDepth,
  ContainerEnum,
  MediaMetadata,
} from '../../types/mediaTypes/media.types';

import MediaInfo from 'mediainfo.js';
import { FormatType } from 'mediainfo.js';

interface MediaInfoFactoryOptions<TFormat extends FormatType> {
  coverData?: boolean;
  chunkSize?: number;
  format?: TFormat;
  full?: boolean;
  locateFile?: (path: string, prefix: string) => string;
}

@Injectable({ providedIn: 'root' })
export class MediaService {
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

  constructor(
  ) {
  }

  public async probeMediaMetadata(file: File): Promise<MediaMetadata> {
    const options: MediaInfoFactoryOptions<'object'> = {
      format: 'object',
      locateFile: (path: string, prefix: string) => {
        return `https://pangeneses.com/data/${path}`;
      },
    };

    try {
      const mediaInfo = await MediaInfo(options);

      const result = await mediaInfo.analyzeData(
        () => file.size,
        async (size, offset) => {
          const buffer = await file.slice(offset, offset + size).arrayBuffer();
          return new Uint8Array(buffer);
        },
      );

      const tracks = Array.isArray(result?.media?.track) ? result.media.track : [];

      const general: any = tracks.find((t) => t['@type'] === 'General') || {};
      const video: any = tracks.find((t) => t['@type'] === 'Video') || {};
      const audio: any = tracks.find((t) => t['@type'] === 'Audio') || {};

      console.log(general, video, audio);

      console.log(
        this.mapVideoCodec(video?.Format),
        this.mapBitrate(video?.BitRate ? video.BitRate.toString() : undefined),
        parseInt(video.Width.toString(), 10),
        parseInt(video.Height.toString(), 10),
        Math.round(parseFloat(video.FrameRate.toString())),
        this.mapAudioCodec(audio?.Format),
        this.mapSampleRate(audio.SamplingRate.toString()),
        this.mapBitDepth(audio.BitDepth.toString()),
        parseInt(audio.Channels.toString(), 10),
        this.formatDuration(parseFloat(general.Duration.toString())),
        this.detectContainer(file.name)
      );

      return {
        video: {
          vcodec: this.mapVideoCodec(video?.Format),
          bitrate: this.mapBitrate(video?.BitRate ? video.BitRate.toString() : undefined),
          width: video?.Width ? parseInt(video.Width.toString(), 10) : 0,
          height: video?.Height ? parseInt(video.Height.toString(), 10) : 0,
          fps: video?.FrameRate ? Math.round(parseFloat(video.FrameRate.toString())) : 0,
        },
        audio: {
          acodec: this.mapAudioCodec(audio?.Format),
          samplerate: this.mapSampleRate(
            audio?.SamplingRate ? audio.SamplingRate.toString() : undefined,
          ),
          bitDepth: this.mapBitDepth(audio?.BitDepth ? audio.BitDepth.toString() : undefined),
          channels: audio?.Channels ? parseInt(audio.Channels.toString(), 10) : 0,
        },
        duration: this.formatDuration(parseFloat(general.Duration.toString())),
        container: this.detectContainer(file.name),
      };
    } catch (error) {
      console.error('Error initializing MediaInfo:', error);
      throw new Error('Failed to probe media metadata.');
    }
  }

  private mapVideoCodec(format?: string): VideoCodecEnum {
    if (!format) return VideoCodecEnum.Unspecified;

    const f = format.toLowerCase();

    if (f.includes('avc') || f.includes('h.264') || f.includes('h264')) return VideoCodecEnum.H264;
    if (f.includes('hevc') || f.includes('h.265') || f.includes('h265')) return VideoCodecEnum.H265;
    if (f.includes('vp9')) return VideoCodecEnum.VP9;
    if (f.includes('av1')) return VideoCodecEnum.AV1;
    if (f.includes('mpeg-4') || f.includes('mpeg4')) return VideoCodecEnum.MPEG4;
    if (f.includes('prores')) return VideoCodecEnum.ProRes;
    if (f.includes('dnxhd') || f.includes('dnxhr')) return VideoCodecEnum.DNxHD;

    return VideoCodecEnum.Unspecified;
  }

  private mapAudioCodec(format?: string): AudioCodecEnum {
    if (!format) return AudioCodecEnum.Unspecified;

    const f = format.toLowerCase();

    if (f.includes('pcm')) return AudioCodecEnum.PCM;
    if (f.includes('wav')) return AudioCodecEnum.WAV;
    if (f.includes('flac')) return AudioCodecEnum.FLAC;
    if (f.includes('alac')) return AudioCodecEnum.ALAC;
    if (f.includes('mp3')) return AudioCodecEnum.MP3;
    if (f.includes('aac')) return AudioCodecEnum.AAC;
    if (f.includes('opus')) return AudioCodecEnum.OPUS;
    if (f.includes('ogg')) return AudioCodecEnum.OGG;

    if (f.includes('ac-3') || f.includes('ac3')) return AudioCodecEnum.AC3;
    if (f.includes('e-ac-3') || f.includes('eac3')) return AudioCodecEnum.EAC3;
    if (f.includes('truehd')) return AudioCodecEnum.TRUEHD;

    if (f.includes('dts-hd') || f.includes('dtshd')) return AudioCodecEnum.DTSHD;
    if (f.includes('dts')) return AudioCodecEnum.DTS;

    if (f.includes('dsd')) return AudioCodecEnum.DSD;
    if (f.includes('mqa')) return AudioCodecEnum.MQA;

    return AudioCodecEnum.Unspecified;
  }

  private mapBitrate(bps?: string): BitRate {
    if (!bps) return BitRate.Unspecified;

    const kbps = Math.round(parseInt(bps, 10) / 1000);

    if (kbps < 500) return BitRate.V500K;
    if (kbps < 1000) return BitRate.V1M;
    if (kbps < 2000) return BitRate.V2M;
    if (kbps < 4000) return BitRate.V4M;
    if (kbps < 6000) return BitRate.V6M;
    if (kbps < 8000) return BitRate.V8M;
    if (kbps < 12000) return BitRate.V12M;
    if (kbps < 16000) return BitRate.V16M;
    if (kbps < 20000) return BitRate.V20M;
    if (kbps < 35000) return BitRate.V35M;
    if (kbps < 50000) return BitRate.V50M;
    if (kbps < 100000) return BitRate.V100M;

    return BitRate.Lossless;
  }

  private mapSampleRate(sr?: string): SampleRate {
    if (!sr) return SampleRate.Unspecified;

    const value = parseInt(sr, 10);
    return (SampleRate[value] as SampleRate) ?? SampleRate.Unspecified;
  }

  private mapBitDepth(depth?: string): BitDepth {
    if (!depth) return BitDepth.Unspecified;

    const value = parseInt(depth, 10);
    return (BitDepth[value] as BitDepth) ?? BitDepth.Unspecified;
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

  private formatDuration(totalSeconds: number): string {
    if (!totalSeconds || isNaN(totalSeconds)) return '00:00:00';

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = Math.floor(totalSeconds % 60);

    const pad = (n: number) => n.toString().padStart(2, '0');

    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

}
