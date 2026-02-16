import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { map, tap, catchError, switchMap } from 'rxjs/operators';

import { environment } from '../../environments/environment';

import { Filter } from '../../types/filterTypes/filter.types';
import { Artist, ArtistExtended } from '../../types/artistType/artist.type';

@Injectable({ providedIn: 'root' })
export class ArtistService {
  readonly endpoints = environment.endpoints;

  private readonly STORAGE_KEY = 'artists_v1';

  private artistsSubject = new BehaviorSubject<ArtistExtended[]>([]);
  readonly artists$ = this.artistsSubject.asObservable();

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
        this.artistsSubject.next(parsed.map(this.normalize));
      }
    } catch {
      this.artistsSubject.next([]);
    }
  }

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

    return this.http.get<any>(`${this.endpoints.cerberus.baseV1}/artist/chunk`, { params }).pipe(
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

  getArtistByID(id: string): ArtistExtended | null {
    const list = this.artistsSubject.value;
    return list.find((a) => a.ArtistID === id) ?? null;
  }

  getArtistByUserID(id: string) {
    return this.http
      .get<{ Artist: ArtistExtended }>(`${this.endpoints.cerberus.baseV1}/artist/user/${id}`)
      .pipe(map((res) => res.Artist));
  }

  /* ---------- create / update artist ---------- */

  saveArtist(artist: Artist, abannerFile: File): boolean {
    if (!artist.UserID) return false;
    if (!artist.Name || !artist.Location) return false;

    if (!abannerFile) {
      alert('ABanner is required.');
      return false;
    }

    const payload: Artist = { ...artist };

    const maxSize = 4 * 1024 * 1024;
    if (abannerFile.size > maxSize) {
      alert('ABanner file size is too large! Max size is 4MB.');
      return false;
    }

    const formData = new FormData();
    formData.append('file', abannerFile);

    this.http
      .post<any>(`${this.endpoints.cerberus.data}/abanner`, formData)
      .pipe(
        switchMap((res: any) => {
          payload.ABanner = res.file.filename;

          return this.http.post<any>(`${this.endpoints.cerberus.baseV1}/artist`, payload);
        }),
        catchError((err) => {
          console.error('ABanner upload failed:', err);
          alert('Failed to upload abanner. Please try again.');
          return throwError(() => err);
        }),
      )
      .subscribe({
        next: () => {
          console.log('Artist saved successfully');
        },
        error: (err) => {
          console.error('Save artist failed:', err);

          if (payload.ABanner) {
            this.http
              .delete(`${this.endpoints.cerberus.data}/abanner/${payload.ABanner}`)
              .subscribe({
                next: () => console.log('Rolled back abanner:', payload.ABanner),
                error: (delErr) => console.error('Failed to delete orphaned abanner:', delErr),
              });
          }

          alert('Failed to save artist. Please try again.');
        },
      });

    return true;
  }

  updateArtist(artist: ArtistExtended, abannerFile: File | null): Observable<any> {
    if (!artist.UserID) {
      return throwError(() => new Error('Missing UserID'));
    }

    const payload: ArtistExtended = { ...artist };

    if (!abannerFile) {
      return this.http.put<any>(
        `${this.endpoints.cerberus.baseV1}/artist/${artist.ArtistID}`,
        payload,
      );
    }

    const maxSize = 4 * 1024 * 1024;
    if (abannerFile.size > maxSize) {
      return throwError(() => new Error('ABanner file too large'));
    }

    const formData = new FormData();
    formData.append('file', abannerFile);

    return this.http.post<any>(`${this.endpoints.cerberus.data}/abanner`, formData).pipe(
      switchMap((res) => {
        payload.ABanner = res.file.filename;

        return this.http.post<any>(`${this.endpoints.cerberus.baseV1}/artist`, payload).pipe(
          tap(() => {
            if (artist.ABanner) {
              this.http
                .delete(`${this.endpoints.cerberus.data}/abanner/${artist.ABanner}`)
                .subscribe();
            }
          }),
        );
      }),
      catchError((err) => {
        console.error('Update failed:', err);

        if (payload.ABanner) {
          this.http
            .delete(`${this.endpoints.cerberus.data}/abanner/${payload.ABanner}`)
            .subscribe();
        }

        return throwError(() => err);
      }),
    );
  }
}
