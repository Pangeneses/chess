import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '../../environments/environment';

import {
  VideoCodecEnum,
  BitRate,
  AudioCodecEnum,
  SampleRate,
  BitDepth,
  ContainerEnum
} from '../../types/mediaTypes/media.types';
import { Track, TrackExtended, TracksResponse } from '../../types/trackTypes/track.types';

@Injectable({ providedIn: 'root' })
export class TrackService {
  readonly TRACK_API = environment.endpoints.cerberus.baseV1 + '/track';
  readonly TRACK_REPO = environment.endpoints.cerberus.public + '/track';

  private readonly STORAGE_KEY = 'tracks_v1';

  private readonly tracksSubject = new BehaviorSubject<TrackExtended[]>([]);
  public readonly tracks$ = this.tracksSubject.asObservable();

  private activeFilterKey = '';

  constructor(private http: HttpClient) {
    this.restore();
  }

  /* ---------- persistence ---------- */

  private restore(): void {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        this.tracksSubject.next(parsed.map(this.normalize));
      }
    } catch {
      this.tracksSubject.next([]);
    }
  }

  private persist(list: TrackExtended[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list.slice(0, 500)));
  }

  clearTracks(): void {
    localStorage.removeItem('track');
    this.tracksSubject.next([]);
  }

  getTracks(): TrackExtended[] {
    return this.tracksSubject.value;
  }

  /* ---------- normalization ---------- */

private normalize(data: any): TrackExtended {
  return {
    TrackID: data.TrackID ?? '',
    TrackNumber: data.TrackNumber ?? '',
    TrackUserID: data.TrackUserID ?? '',
    TrackAlbumID: data.TrackAlbumID ?? '',
    TrackTitle: data.TrackTitle ?? '',
    TrackFilename: data.TrackFilename ?? '',
    TrackContainer: data.TrackContainer ?? {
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
    TrackDate: data.TrackDate ?? '',
  };
}


  /* ---------- filter reset ---------- */

  resetForFilters(filterKey: string): void {
    if (filterKey !== this.activeFilterKey) {
      this.activeFilterKey = filterKey;
      this.clearTracks();
    }
  }

  /* ---------- merge + dedupe ---------- */

  private merge(incoming: TrackExtended[]): void {
    const map = new Map<string, TrackExtended>();

    [...this.tracksSubject.value, ...incoming].forEach((t) => map.set(t.TrackID, t));

    const merged = [...map.values()].sort(
      (a, b) => new Date(b.TrackDate).getTime() - new Date(a.TrackDate).getTime(),
    );

    this.persist(merged);
    this.tracksSubject.next(merged);
  }

  private sortTracks(tracks: TrackExtended[]): TrackExtended[] {
    return [...tracks].sort((a, b) => +new Date(a.TrackDate) - +new Date(b.TrackDate));
  }

  /* ---------- chunk fetch ---------- */

  fetchTracks(trackIDs: string[]): Observable<TrackExtended[]> {
    let params = new HttpParams();

    trackIDs?.forEach((id) => {
      if (id?.trim()) params = params.append('TrackIDs', id.trim());
    });

    return this.http
      .get<TracksResponse>(`${this.TRACK_API}/batch`, { params })
      .pipe(
        map((res: TracksResponse) => {
          const tracks = res?.Tracks;
          if (!Array.isArray(tracks)) throw new Error('Invalid track payload');

          const normalized = tracks.map((p) => this.normalize(p));

          if (normalized.length) {
            const sorted = this.sortTracks(normalized);
            this.merge(sorted);
          }

          return normalized;
        }),
      );
  }

  /* ---------- single ---------- */

  newTrack(track: Track): Observable<any> {
    return this.http.post(`${this.TRACK_API}`, track);
  }

  uploadVideoFile(formData: FormData): Observable<any> {
    return this.http.post(`${this.TRACK_REPO}/`, formData);
  }

  getTrackByID(id: string): Observable<any> {
    return this.http.get(`${this.TRACK_API}/${id}`);
  }
}
