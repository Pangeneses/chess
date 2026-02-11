import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';

import { environment } from '../../environments/environment';

import { Filter } from '../../types/filterTypes/filter.types';
import { CategoryEnum, UnspecifiedEnum } from '../../types/enumTypes/enum.types';
import { Album, AlbumExtended, AlbumsResponse } from '../../types/albumTypes/album.types';

@Injectable({ providedIn: 'root' })
export class AlbumService {
  private readonly endpoints = environment.endpoints;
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
        this.albumsSubject.next(parsed.map(this.normalize));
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
  private normalize = (d: any): AlbumExtended => ({
    AlbumID: d.AlbumID ?? '',
    AlbumUserID: d.AlbumUserID ?? '',
    AlbumUsername: d.AlbumUsername ?? '',
    AlbumBandName: d.AlbumBandName ?? '',
    AlbumCover: d.AlbumCover ?? '',
    AlbumTitle: d.AlbumTitle ?? '',

    // FIXED: AlbumInfo is an array of strings
    AlbumInfo: Array.isArray(d.AlbumInfo) ? d.AlbumInfo : [],

    // FIXED: AlbumTracks is always an array
    AlbumTracks: Array.isArray(d.AlbumTracks) ? d.AlbumTracks : [],

    AlbumDate: d.AlbumDate ?? new Date().toISOString(),

    // FIXED: AlbumCategory is { category, subcategory }
    AlbumCategory: d.AlbumCategory ?? {
      category: CategoryEnum.Unspecified,
      subcategory: UnspecifiedEnum.Unspecified,
    },

    AlbumHashtags: Array.isArray(d.AlbumHashtags) ? d.AlbumHashtags : [],
    AlbumVisibility: d.AlbumVisibility ?? true,
  });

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

    /* ---------- FilterUserID ---------- */
    if (options.filter?.FilterUserID) {
      params = params.set('FilterUserID', options.filter.FilterUserID);
    }

    /* ---------- Category ---------- */
    if (
      options.filter?.FilterCategory &&
      options.filter.FilterCategory.category !== CategoryEnum.Unspecified
    ) {
      params = params.set(
        'FilterCategory',
        options.filter.FilterCategory.category.replace(/[\s_]/g, ''),
      );
    }

    /* ---------- Subcategory ---------- */
    if (
      options.filter?.FilterCategory &&
      options.filter.FilterCategory.subcategory !== UnspecifiedEnum.Unspecified
    ) {
      params = params.set(
        'FilterSubcategory',
        options.filter.FilterCategory.subcategory.replace(/[\s_]/g, ''),
      );
    }

    /* ---------- Hashtags ---------- */
    options.filter?.FilterHashtag?.forEach((tag) => {
      const trimmed = tag.trim();
      if (trimmed) params = params.append('FilterHashtag', trimmed);
    });

    /* ---------- Date Range ---------- */
    if (options.filter?.FilterFrom) {
      params = params.set('FilterFrom', options.filter.FilterFrom);
    }

    if (options.filter?.FilterTo) {
      params = params.set('FilterTo', options.filter.FilterTo);
    }

    return this.http
      .get<AlbumsResponse>(`${this.endpoints.cerberus.baseV1}/album/chunk`, { params })
      .pipe(
        map((res) => res.Albums),
        map((arr) => arr.map(this.normalize)),
        tap((list) => {
          if (list.length) this.merge(list);
        }),
        map((list) => list.length > 0), // <-- boolean returned to component
        catchError(() => of(false)),
      );
  }

  /* -------------------------------------------------------
     Single Album
  ------------------------------------------------------- */
  getAlbumByID(id: string): Observable<any> {
    return this.http.get(`${this.endpoints.cerberus.baseV1}/album/${id}`);
  }

  newAlbum(album: Album): Observable<any> {
    return this.http.post(`${this.endpoints.cerberus.baseV1}/album`, album);
  }

  uploadAlbumFile(formData: FormData): Observable<{ filename: string }> {
  return this.http.post<{ filename: string }>(
    `${this.endpoints.cerberus.baseV1}/album/upload`,
    formData
  );
}

}
