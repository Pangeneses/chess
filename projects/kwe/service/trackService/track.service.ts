import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';

import { environment } from '../../environments/environment';

import {
  VideoCodecEnum,
  BitRate,
  AudioCodecEnum,
  SampleRate,
  BitDepth,
  ContainerEnum,
} from '../../types/mediaTypes/media.types';
import { TrackExtended } from '../../types/albumTypes/album.types';

@Injectable({ providedIn: 'root' })
export class TrackService {
  readonly TRACK_API = environment.endpoints.cerberus.data + '/track';
  readonly TRACK_REPO = environment.endpoints.cerberus.public + '/track';

  private readonly STORAGE_KEY = 'tracks_v1';

  private tracksSubject = new BehaviorSubject<TrackExtended[]>([]);
  readonly tracks$ = this.tracksSubject.asObservable();

  constructor(private http: HttpClient) {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        this.tracksSubject.next(parsed.map((t) => this.normalizeTrack(t)));
      }
    } catch (err) {
      console.error('Failed to load tracks from storage:', err);
      this.tracksSubject.next([]);
    }
  }

  /* -------------------------------------------------------
     Persistence
  ------------------------------------------------------- */
  private persist(list: TrackExtended[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list.slice(0, 500)));
    } catch (err) {
      console.error('Failed to persist tracks:', err);
    }
  }

  clearTracks(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.tracksSubject.next([]);
  }

  getTracks(): TrackExtended[] {
    return this.tracksSubject.value;
  }

  /* -------------------------------------------------------
     Normalization
  ------------------------------------------------------- */
  private normalizeTrack = (data: any): TrackExtended => {
    return {
      TrackID: data.TrackID ?? data._id ?? '',
      TrackNumber: data.TrackNumber ?? 0,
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
        duration: '',
        container: ContainerEnum.Unspecified,
      },
      TrackDate: data.TrackDate ?? '',
    };
  };

  /* -------------------------------------------------------
     Merge + Dedupe
  ------------------------------------------------------- */
  private merge(incoming: TrackExtended[]): void {
    const map = new Map<string, TrackExtended>();

    [...this.tracksSubject.value, ...incoming].forEach((t) => {
      if (t.TrackID) map.set(t.TrackID, t);
    });

    const merged = [...map.values()].sort(
      (a, b) => new Date(b.TrackDate).getTime() - new Date(a.TrackDate).getTime(),
    );

    this.persist(merged);
    this.tracksSubject.next(merged);
  }

  /* -------------------------------------------------------
     Single Track CRUD
  ------------------------------------------------------- */
  createTrack(track: FormData): Observable<TrackExtended> {
    return this.http.post<any>(`${this.TRACK_API}`, track).pipe(
      map((response) => {
        const trackData = response.Track || (response.Tracks && response.Tracks[0]);
        return this.normalizeTrack(trackData);
      }),
      tap((track) => {
        this.merge([track]);
      }),
      catchError((err) => {
        console.error('Create track error:', err);
        throw err;
      }),
    );
  }

  getTrackByID(id: string): Observable<TrackExtended> {
    return this.http.get<any>(`${this.TRACK_API}/${id}`).pipe(
      map((response) => {
        const trackData = response.Track || response;
        return this.normalizeTrack(trackData);
      }),
      tap((track) => {
        this.merge([track]);
      }),
      catchError((err) => {
        console.error('Get track error:', err);
        throw err;
      }),
    );
  }

  getTracksByAlbumID(albumId: string): Observable<TrackExtended[]> {
    const params = new HttpParams().set('TrackAlbumID', albumId).set('sort', 'TrackNumber');

    return this.http.get<any>(`${this.TRACK_API}/chunk`, { params }).pipe(
      map((response) => {
        const tracksData = response.Tracks || response;
        return Array.isArray(tracksData) ? tracksData.map((t) => this.normalizeTrack(t)) : [];
      }),
      tap((tracks) => {
        this.merge(tracks);
      }),
      catchError((err) => {
        console.error('Get tracks by album error:', err);
        return of([]);
      }),
    );
  }

  getTrackList(trackIDs: string[]): Observable<TrackExtended[]> {
    if (!trackIDs || trackIDs.length === 0) {
      return of([]);
    }

    let params = new HttpParams();

    params = params.set('ids', trackIDs.join(','));

    return this.http.get<any>(`${this.TRACK_API}/list`, { params }).pipe(
      map((response) => {
        const tracksData = response.Tracks || response;
        return Array.isArray(tracksData) ? tracksData.map((t) => this.normalizeTrack(t)) : [];
      }),
      tap((tracks) => {
        this.merge(tracks);
      }),
      catchError((err) => {
        console.error('Get track list error:', err);
        return of([]);
      }),
    );
  }

  updateTrack(id: string, track: Partial<TrackExtended>): Observable<TrackExtended> {
    return this.http.put<any>(`${this.TRACK_API}/${id}`, track).pipe(
      map((response) => {
        const trackData = response.Track || response;
        return this.normalizeTrack(trackData);
      }),
      tap((updatedTrack) => {
        this.merge([updatedTrack]);
      }),
      catchError((err) => {
        console.error('Update track error:', err);
        throw err;
      }),
    );
  }

  patchTrack(id: string, updates: Partial<TrackExtended>): Observable<TrackExtended> {
    return this.http.patch<any>(`${this.TRACK_API}/${id}`, updates).pipe(
      map((response) => {
        const trackData = response.Track || response;
        return this.normalizeTrack(trackData);
      }),
      tap((updatedTrack) => {
        this.merge([updatedTrack]);
      }),
      catchError((err) => {
        console.error('Patch track error:', err);
        throw err;
      }),
    );
  }

  deleteTrack(id: string): Observable<void> {
    return this.http.delete<void>(`${this.TRACK_API}/${id}`).pipe(
      tap(() => {
        const current = this.tracksSubject.value;
        const filtered = current.filter((t) => t.TrackID !== id);
        this.persist(filtered);
        this.tracksSubject.next(filtered);
      }),
      catchError((err) => {
        console.error('Delete track error:', err);
        throw err;
      }),
    );
  }

  /* -------------------------------------------------------
     File Upload/Delete
  ------------------------------------------------------- */
  uploadTrackFile(formData: FormData): Observable<any> {
    return this.http.post(`${this.TRACK_API}`, formData).pipe(
      tap((response: any) => {
        const trackData = response.Track || (response.Tracks && response.Tracks[0]);
        if (trackData) {
          const normalized = this.normalizeTrack(trackData);
          this.merge([normalized]);
        }
      }),
      catchError((err) => {
        console.error('Upload track file error:', err);
        throw err;
      }),
    );
  }

  deleteTrackFile(filename: string): Observable<void> {
    return this.http.delete<void>(`${this.TRACK_REPO}/${filename}`).pipe(
      catchError((err) => {
        console.error('Delete track file error:', err);
        throw err;
      }),
    );
  }

  /* -------------------------------------------------------
     Helper: Get track URL
  ------------------------------------------------------- */
  getTrackUrl(filename: string): string {
    return `${this.TRACK_REPO}/${filename}`;
  }

  /* -------------------------------------------------------
     Local State Management
  ------------------------------------------------------- */
  addTrackToState(track: TrackExtended): void {
    this.merge([track]);
  }

  removeTrackFromState(trackId: string): void {
    const current = this.tracksSubject.value;
    const filtered = current.filter((t) => t.TrackID !== trackId);
    this.persist(filtered);
    this.tracksSubject.next(filtered);
  }

  updateTrackInState(trackId: string, updates: Partial<TrackExtended>): void {
    const current = this.tracksSubject.value;
    const updated = current.map((t) => (t.TrackID === trackId ? { ...t, ...updates } : t));
    this.persist(updated);
    this.tracksSubject.next(updated);
  }
}
