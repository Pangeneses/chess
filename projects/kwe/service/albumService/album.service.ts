import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';

import { environment } from '../../environments/environment';

import { Filter } from '../../types/filterTypes/filter.types';
import {
  VideoCodecEnum,
  BitRate,
  AudioCodecEnum,
  SampleRate,
  BitDepth,
  ContainerEnum,
} from '../../types/mediaTypes/media.types';
import { CategoryEnum, UnspecifiedEnum } from '../../types/enumTypes/enum.types';
import {
  Album,
  AlbumExtended,
  AlbumsResponse,
  Track,
  TrackExtended,
} from '../../types/albumTypes/album.types';

@Injectable({ providedIn: 'root' })
export class AlbumService {
  readonly ALBUM_API = environment.endpoints.cerberus.baseV1 + '/album';
  readonly COVER_API = environment.endpoints.cerberus.data + '/cover';
  readonly TRACK_API = environment.endpoints.cerberus.data + '/track';
  readonly TRACK_REPO = environment.endpoints.cerberus.public + '/track';

  private readonly STORAGE_KEY = 'album_v1';

  private albumsSubject = new BehaviorSubject<AlbumExtended[]>([]);
  readonly albums$ = this.albumsSubject.asObservable();

  private activeFilterKey = '';

  constructor(private http: HttpClient) {
    this.restore();
  }

  /* -------------------------------------------------------
     Persistence
  ------------------------------------------------------- */
  private restore(): void {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        this.albumsSubject.next(parsed.map((a) => this.normalizeAlbum(a)));
      }
    } catch {
      this.albumsSubject.next([]);
    }
  }

  private persist(list: AlbumExtended[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list.slice(0, 500)));
  }

  clearAlbums(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.albumsSubject.next([]);
  }

  getAlbums(): AlbumExtended[] {
    return this.albumsSubject.value;
  }

  /* -------------------------------------------------------
     Normalization
  ------------------------------------------------------- */
  private normalizeAlbum(data: any): AlbumExtended {
    return {
      AlbumID: data.AlbumID ?? '',
      AlbumUserID: data.AlbumUserID ?? '',
      AlbumCover: data.AlbumCover ?? '',
      AlbumTitle: data.AlbumTitle ?? '',
      AlbumCredits: Array.isArray(data.AlbumCredits) ? data.AlbumCredits : [],
      AlbumTracks: Array.isArray(data.AlbumTracks)
        ? data.AlbumTracks.map((t: any) => this.normalizeTrack(t))
        : [],
      AlbumCategory: data.AlbumCategory ?? {
        category: CategoryEnum.Unspecified,
        subcategory: UnspecifiedEnum.Unspecified,
      },
      AlbumHashtags: Array.isArray(data.AlbumHashtags) ? data.AlbumHashtags : [],
      AlbumDate: data.AlbumDate ?? new Date().toISOString(),
      AlbumVisibility: data.AlbumVisibility ?? true,
    };
  }

  private normalizeTrack(data: any): TrackExtended {
    return {
      TrackID: data.TrackID ?? '',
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
  }

  /* -------------------------------------------------------
     Filter Reset
  ------------------------------------------------------- */
  resetForFilters(filterKey: string): void {
    if (filterKey !== this.activeFilterKey) {
      this.activeFilterKey = filterKey;
      this.clearAlbums();
    }
  }

  /* -------------------------------------------------------
     Merge + Dedupe
  ------------------------------------------------------- */
  private merge(incoming: AlbumExtended[]): void {
    const map = new Map<string, AlbumExtended>();

    [...this.albumsSubject.value, ...incoming].forEach((t) => map.set(t.AlbumID, t));

    const merged = [...map.values()].sort(
      (a, b) => new Date(b.AlbumDate).getTime() - new Date(a.AlbumDate).getTime(),
    );

    this.persist(merged);
    this.albumsSubject.next(merged);
  }

  /* -------------------------------------------------------
     Chunk Fetch
  ------------------------------------------------------- */
  fetchChunk(options: {
    limit: number;
    lastID?: string;
    direction?: 'up' | 'down';
    filter: Filter | undefined;
  }): Observable<boolean> {
    let params = new HttpParams().set('limit', options.limit.toString());

    if (options.lastID) params = params.set('lastID', options.lastID);
    if (options.direction) params = params.set('direction', options.direction);
    if (options.filter?.FilterUserID)
      params = params.set('FilterUserID', options.filter.FilterUserID);

    if (
      options.filter?.FilterCategory &&
      options.filter?.FilterCategory.category !== CategoryEnum.Unspecified
    ) {
      params = params.set(
        'FilterCategory',
        options.filter.FilterCategory.category.replace(/[\s_]/g, ''),
      );
    }

    if (
      options.filter?.FilterCategory &&
      options.filter?.FilterCategory.subcategory !== UnspecifiedEnum.Unspecified
    ) {
      params = params.set(
        'FilterSubcategory',
        options.filter.FilterCategory.subcategory.replace(/[\s_]/g, ''),
      );
    }

    options.filter?.FilterHashtag?.forEach(
      (tag) => tag.trim() && (params = params.append('FilterHashtags', tag.trim())),
    );

    if (options.filter?.FilterFrom) {
      params = params.set('FilterFrom', options.filter.FilterFrom);
    } else {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      params = params.set('FilterFrom', startOfDay.toISOString());
    }

    if (options.filter?.FilterTo) {
      params = params.set('FilterTo', options.filter.FilterTo);
    } else {
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
      params = params.set('FilterTo', endOfDay.toISOString());
    }

    return this.http
      .get<AlbumsResponse>(`${environment.endpoints.cerberus.baseV1}/album/chunk`, {
        params,
        observe: 'response',
      })
      .pipe(
        tap((res) => {
          console.log('🔵 FULL HTTP RESPONSE:', res);
          console.log('🔵 STATUS:', res.status);
          console.log('🔵 HEADERS:', res.headers);
          console.log('🔵 RAW BODY:', res.body);
        }),
        map((res) => res.body), // extract the body
        map((body) => {
          console.log('🟢 BODY BEFORE MAPPING:', body);
          return body?.Albums ?? [];
        }),
        map((arr) => arr.map(this.normalizeAlbum)),
        tap((list) => {
          console.log('🟣 NORMALIZED LIST:', list);
          if (list.length) this.merge(list);
        }),
        map((list) => list.length > 0),
        catchError((err) => {
          console.log('🔴 HTTP ERROR:', err);
          return of(false);
        }),
      );
  }

  /* -------------------------------------------------------
     Single Album
  ------------------------------------------------------- */
  newAlbum(album: Album): Observable<any> {
    console.log(album);
    return this.http.post(`${this.ALBUM_API}`, album);
  }

  uploadAlbumCover(formData: FormData): Observable<{ filename: string }> {
    return this.http.post<any>(`${this.COVER_API}`, formData).pipe(
      map((res) => ({
        filename: res.file?.filename,
      })),
    );
  }

  getAlbumByID(id: string): Observable<AlbumExtended> {
    return this.http.get<AlbumExtended>(`${this.ALBUM_API}/${id}`);
  }

  getTrackByID(id: string): Observable<TrackExtended> {
    return this.http.get<TrackExtended>(`${this.TRACK_API}/${id}`);
  }

  uploadVideoFile(formData: FormData): Observable<any> {
    return this.http.post(`${this.TRACK_API}`, formData);
  }
}
