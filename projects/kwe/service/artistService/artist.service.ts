import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { map, tap, catchError, switchMap } from 'rxjs/operators';

import { environment } from '../../environments/environment';

import { Filter } from '../../types/filterTypes/filter.types';
import { Artist, ArtistExtended } from '../../types/artistType/artist.type';

@Injectable({ providedIn: 'root' })
export class ArtistService {
  readonly ARTIST_API = environment.endpoints.cerberus.baseV1 + '/artist';
  readonly ABANNER_API = environment.endpoints.cerberus.data + '/abanner';

  private readonly STORAGE_KEY = 'artists_v1';

  private artistsSubject = new BehaviorSubject<ArtistExtended[]>([]);
  readonly artists$ = this.artistsSubject.asObservable();

  private activeFilterKey = '';

  constructor(private http: HttpClient) {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        this.artistsSubject.next(parsed.map(this.normalize));
      }
    } catch {
      this.artistsSubject.next([]);
    }
  }

  /* ---------- persistence ---------- */

  private persist(list: ArtistExtended[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list.slice(0, 500)));
  }

  clearArtists(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.artistsSubject.next([]);
  }

  getArtists(): ArtistExtended[] {
    return this.artistsSubject.value;
  }

  /* ---------- normalization ---------- */

  private normalize = (a: any): ArtistExtended => ({
    ArtistID: a.ArtistID ?? '',
    UserID: a.UserID ?? '',
    Name: a.Name ?? '',
    ABanner: a.ABanner ?? '',
    About: a.About ?? '',
    Location: a.Location ?? '',
  });

  /* ---------- filter reset ---------- */

  resetForFilters(filterKey: string): void {
    if (filterKey !== this.activeFilterKey) {
      this.activeFilterKey = filterKey;
      this.clearArtists();
    }
  }

  /* ---------- merge + dedupe ---------- */

  private merge(incoming: ArtistExtended[]): void {
    const map = new Map<string, ArtistExtended>();

    [...this.artistsSubject.value, ...incoming].forEach((a) => map.set(a.ArtistID, a));

    const merged = [...map.values()].sort((a, b) => a.Name.localeCompare(b.Name));

    this.persist(merged);
    this.artistsSubject.next(merged);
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

    // Optional: filter by user
    if (options.filter?.FilterUserID) {
      params = params.set('FilterUserID', options.filter.FilterUserID);
    }

    return this.http.get<any>(`${this.ARTIST_API}/chunk`, { params }).pipe(
      map((res) => res.Artists),
      map((arr) => arr.map(this.normalize)),
      tap((list) => {
        if (list.length) this.merge(list);
      }),
      map((list) => list.length > 0),
      catchError(() => of(false)),
    );
  }

  /* ---------- single ---------- */

  getArtist(id: string): ArtistExtended | null {
    const list = this.artistsSubject.value;
    return list.find((a) => a.ArtistID === id) ?? null;
  }

  getArtistByID(id: string): Observable<any> {
    return this.http.get(`${this.ARTIST_API}/${id}`).pipe(
      map((response: any) => response.Artist), 
    );
  }

  getArtistByUserID(id: string) {
    return this.http
      .get<{ Artist: ArtistExtended }>(`${this.ARTIST_API}/user/${id}`)
      .pipe(map((res) => res.Artist));
  }

  /* ---------- create / update artist ---------- */

  saveArtist(artist: Artist, abannerFile: File): Observable<ArtistExtended | null> {
    if (!artist.UserID) {
      return throwError(() => new Error('Missing UserID'));
    }

    if (!artist.Name || !artist.Location) {
      return throwError(() => new Error('Missing required artist fields'));
    }

    if (!abannerFile) {
      return throwError(() => new Error('ABanner is required'));
    }

    const maxSize = 1 * 1024 * 1024;
    if (abannerFile.size > maxSize) {
      return throwError(() => new Error('ABanner file size exceeds 4MB'));
    }

    const payload: Artist = { ...artist };

    const formData = new FormData();
    formData.append('file', abannerFile);

    return this.http.post<any>(this.ABANNER_API, formData).pipe(
      switchMap((uploadRes) => {
        payload.ABanner = uploadRes.file.filename;
        console.log(payload);
        return this.http.post<ArtistExtended>(this.ARTIST_API, payload);
      }),

      catchError((err) => {
        console.error('Artist save failed:', err);

        // Rollback if banner was uploaded
        if (payload.ABanner) {
          this.http.delete(`${this.ABANNER_API}/${payload.ABanner}`).subscribe({
            next: () => console.log('Rolled back ABanner:', payload.ABanner),
            error: (delErr) => console.error('Failed to delete orphaned ABanner:', delErr),
          });
        }

        return throwError(() => err);
      }),
    );
  }
}
