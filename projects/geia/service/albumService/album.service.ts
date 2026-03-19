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
  readonly ALBUM_API = environment.endpoints.cerberus.baseV1 + '/album';
  readonly COVER_API = environment.endpoints.cerberus.data + '/cover';

  private readonly STORAGE_KEY = 'album_v1';

  private albumsSubject = new BehaviorSubject<AlbumExtended[]>([]);
  readonly albums$ = this.albumsSubject.asObservable();

  private activeFilterKey = '';

  constructor(private http: HttpClient) {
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

  /* -------------------------------------------------------
     Persistence
  ------------------------------------------------------- */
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
  private normalizeAlbum = (data: any): AlbumExtended => {
    return {
      AlbumID: data.AlbumID ?? data._id ?? '',
      AlbumUserID: data.AlbumUserID ?? '',
      AlbumCover: data.AlbumCover ?? '',
      AlbumTitle: data.AlbumTitle ?? '',
      AlbumCredits: Array.isArray(data.AlbumCredits) ? data.AlbumCredits : [],
      AlbumCategory: data.AlbumCategory ?? {
        category: CategoryEnum.Unspecified,
        subcategory: UnspecifiedEnum.Unspecified,
      },
      AlbumArtist: data.AlbumArtist ?? '',
      AlbumHashtags: Array.isArray(data.AlbumHashtags) ? data.AlbumHashtags : [],
      AlbumDate: data.AlbumDate ?? new Date().toISOString(),
      AlbumVisibility: data.AlbumVisibility ?? true,
    };
  };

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

    [...this.albumsSubject.value, ...incoming].forEach((album) => {
      if (album.AlbumID) map.set(album.AlbumID, album);
    });

    const merged = [...map.values()].sort(
      (a, b) => new Date(b.AlbumDate).getTime() - new Date(a.AlbumDate).getTime(),
    );

    this.persist(merged);
    this.albumsSubject.next(merged);
  }

  /* -------------------------------------------------------
     CRUD Operations
  ------------------------------------------------------- */
  createAlbum(album: Album): Observable<AlbumExtended> {
    return this.http.post<any>(`${this.ALBUM_API}`, album).pipe(
      map((response) => {
        const albumData = response.Album || response;
        return this.normalizeAlbum(albumData);
      }),
      tap((newAlbum) => {
        this.merge([newAlbum]);
      }),
      catchError((err) => {
        console.error('Create album error:', err);
        throw err;
      }),
    );
  }

  newAlbum(album: Album): Observable<any> {
    return this.createAlbum(album);
  }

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

    return this.http.get<AlbumsResponse>(`${this.ALBUM_API}/chunk`, { params }).pipe(
      map((res) => res.Albums || []),
      map((arr) => arr.map(this.normalizeAlbum)),
      tap((list) => {
        if (list.length) this.merge(list);
      }),
      map((list) => list.length > 0),
      catchError((err) => {
        console.error('Fetch chunk error:', err);
        return of(false);
      }),
    );
  }

  getAlbumByID(id: string): Observable<AlbumExtended> {
    return this.http.get<any>(`${this.ALBUM_API}/${id}`).pipe(
      map((response) => {
        const albumData = response.Album || response;
        return this.normalizeAlbum(albumData);
      }),
      tap((album) => {
        this.merge([album]);
      }),
      catchError((err) => {
        console.error('Get album by ID error:', err);
        throw err;
      }),
    );
  }

  updateAlbum(id: string, album: Album): Observable<AlbumExtended> {
    return this.http.put<any>(`${this.ALBUM_API}/${id}`, album).pipe(
      map((response) => {
        const albumData = response.Album || response;
        return this.normalizeAlbum(albumData);
      }),
      tap((updatedAlbum) => {
        this.merge([updatedAlbum]);
      }),
      catchError((err) => {
        console.error('Update album error:', err);
        throw err;
      }),
    );
  }

  patchAlbum(id: string, updates: Partial<Album>): Observable<AlbumExtended> {
    return this.http.patch<any>(`${this.ALBUM_API}/${id}`, updates).pipe(
      map((response) => {
        const albumData = response.Album || response;
        return this.normalizeAlbum(albumData);
      }),
      tap((updatedAlbum) => {
        this.merge([updatedAlbum]);
      }),
      catchError((err) => {
        console.error('Patch album error:', err);
        throw err;
      }),
    );
  }

  deleteAlbum(id: string): Observable<void> {
    return this.http.delete<void>(`${this.ALBUM_API}/${id}`).pipe(
      tap(() => {
        const current = this.albumsSubject.value;
        const filtered = current.filter((album) => album.AlbumID !== id);
        this.persist(filtered);
        this.albumsSubject.next(filtered);
      }),
      catchError((err) => {
        console.error('Delete album error:', err);
        throw err;
      }),
    );
  }

  /* -------------------------------------------------------
     Album Cover Operations
  ------------------------------------------------------- */
  uploadAlbumCover(formData: FormData): Observable<{ filename: string }> {
    return this.http.post<any>(`${this.COVER_API}`, formData).pipe(
      map((res) => ({
        filename: res.filename || res.file?.filename || '',
      })),
      catchError((err) => {
        console.error('Upload album cover error:', err);
        throw err;
      }),
    );
  }

  deleteAlbumCover(filename: string): Observable<void> {
    return this.http.delete<void>(`${this.COVER_API}/${filename}`).pipe(
      catchError((err) => {
        console.error('Delete album cover error:', err);
        throw err;
      }),
    );
  }

  getAlbumCoverUrl(filename: string): string {
    return `${environment.endpoints.cerberus.public}/cover/${filename}`;
  }

  /* -------------------------------------------------------
     Local State Management
  ------------------------------------------------------- */
  addAlbumToState(album: AlbumExtended): void {
    this.merge([album]);
  }

  removeAlbumFromState(albumId: string): void {
    const current = this.albumsSubject.value;
    const filtered = current.filter((album) => album.AlbumID !== albumId);
    this.persist(filtered);
    this.albumsSubject.next(filtered);
  }

  updateAlbumInState(albumId: string, updates: Partial<AlbumExtended>): void {
    const current = this.albumsSubject.value;
    const updated = current.map((album) =>
      album.AlbumID === albumId ? { ...album, ...updates } : album,
    );
    this.persist(updated);
    this.albumsSubject.next(updated);
  }
}
