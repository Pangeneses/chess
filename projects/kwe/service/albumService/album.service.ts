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

  /* ---------- persistence ---------- */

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

  /* ---------- normalization ---------- */

  private normalize = (d: any): AlbumExtended => ({
    AlbumID: d.AlbumID ?? '',
    AlbumUserID: d.AlbumUserID ?? '',
    AlbumUsername: d.AlbumUsername ?? '',
    AlbumAvatar: d.AlbumAvatar ?? '',
    AlbumTitle: d.AlbumTitle ?? '',
    AlbumInfo: d.AlbumInfo ?? '',
    AlbumTracks: Array.isArray(d.AlbumTracks) ? d.AlbumTracks : [],
    AlbumDate: d.AlbumDate ?? new Date().toISOString(),
    AlbumCategory: d.AlbumCategory ?? {
      category: CategoryEnum.Unspecified,
      subcategory: UnspecifiedEnum.Unspecified,
    },
    AlbumHashtags: Array.isArray(d.AlbumHashtags) ? d.AlbumHashtags : [],
    AlbumVisibility: true,
  });

  /* ---------- filter reset ---------- */

  resetForFilters(filterKey: string): void {
    if (filterKey !== this.activeFilterKey) {
      this.activeFilterKey = filterKey;
      this.clearAlbums();
    }
  }

  /* ---------- merge + dedupe ---------- */

  private merge(incoming: AlbumExtended[]): void {
    const map = new Map<string, AlbumExtended>();

    [...this.albumsSubject.value, ...incoming].forEach((t) => map.set(t.AlbumID, t));

    const merged = [...map.values()].sort(
      (a, b) => new Date(b.AlbumDate).getTime() - new Date(a.AlbumDate).getTime(),
    );

    this.persist(merged);
    this.albumsSubject.next(merged);
  }

  /* ---------- chunk fetch ---------- */

  fetchChunk(options: {
    limit: number;
    lastID?: string;
    direction?: 'up' | 'down';
    filter: Filter | undefined;
  }): Observable<boolean> {
    let params = new HttpParams().set('limit', options.limit.toString());

    if (options.lastID) params = params.set('lastID', options.lastID);
    if (options.direction) params = params.set('direction', options.direction);
    if (options.filter?.FilterUserID) params = params.set('FilterUserID', options.filter.FilterUserID);

    if (options.filter?.FilterCategory && options.filter?.FilterCategory.category !== CategoryEnum.Unspecified) {
      params = params.set('FilterCategory', options.filter.FilterCategory.category.replace(/[\s_]/g, ''));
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
      .get<AlbumsResponse>(`${this.endpoints.cerberus.baseV1}/album/chunk`, { params })
      .pipe(
        map((res) => res.Albums),
        map((arr) => arr.map(this.normalize)),
        tap((list) => {
          if (list.length) this.merge(list);
        }),
        map((list) => list.length > 0),
        catchError(() => of(false)),
      );
  }

  /* ---------- single ---------- */

  getAlbumByID(id: string): Observable<any> {
    return this.http.get(`${this.endpoints.cerberus.baseV1}/album/${id}`);
  }

  newAlbum(album: Album): Observable<any> {
    return this.http.post(`${this.endpoints.cerberus.baseV1}/album`, album);
  }
}
