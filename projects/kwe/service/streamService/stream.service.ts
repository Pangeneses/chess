import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap, catchError, of } from 'rxjs';

import { environment } from '../../environments/environment';

import {
  CatagoryEnum,
  NewsEnum,
  AcademiaEnum,
  ScienceEnum,
  ArtsEnum,
  EntertainmentEnum,
  RedDragonSociety,
  HouseOfRedDragon,
} from '../../types/enumTypes/enum.types';
import { Stream, StreamExtended, StreamsResponse } from '../../types/streamTypes/stream.types';

@Injectable({ providedIn: 'root' })
export class StreamService {
  private readonly endpoints = environment.endpoints;

  private readonly STORAGE_KEY = 'stream_v1';

  private streamsSubject = new BehaviorSubject<StreamExtended[]>([]);
  readonly streams$ = this.streamsSubject.asObservable();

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
        this.streamsSubject.next(parsed.map(this.normalize));
      }
    } catch {
      this.streamsSubject.next([]);
    }
  }

  private persist(list: StreamExtended[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list.slice(0, 500)));
  }

  clearStreams(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.streamsSubject.next([]);
  }

  getStreams(): StreamExtended[] {
    return this.streamsSubject.value;
  }

  /* ---------- normalization ---------- */

  private normalize = (a: any): StreamExtended => ({
    StreamID: a.StreamID ?? '',
    StreamUserID: a.StreamUserID ?? '',
    StreamUsername: a.StreamUsername ?? '',
    StreamUserBio: a.StreamUserBio ?? '',
    StreamUserAvatar: a.StreamUserAvatar ?? '',
    StreamTitle: a.StreamTitle ?? '',
    StreamPlot: a.StreamPlot ?? '',
    StreamAccessTier: a.StreamAccessTier ?? 0,
    StreamDate: a.StreamDate ?? new Date().toISOString(),
    StreamCategory: a.StreamCategory ?? CatagoryEnum.Unspecified,
    StreamSubcategory:
      a.StreamSubcategory &&
      (Object.values(NewsEnum).includes(a.StreamSubcategory) ||
        Object.values(AcademiaEnum).includes(a.StreamSubcategory) ||
        Object.values(ScienceEnum).includes(a.StreamSubcategory) ||
        Object.values(ArtsEnum).includes(a.StreamSubcategory) ||
        Object.values(EntertainmentEnum).includes(a.StreamSubcategory) ||
        Object.values(RedDragonSociety).includes(a.StreamSubcategory) ||
        Object.values(HouseOfRedDragon).includes(a.StreamSubcategory))
        ? a.StreamSubcategory
        : undefined,
    StreamHashtags: Array.isArray(a.StreamHashtags) ? a.StreamHashtags : [],
    StreamVisibility: true,
  });

  /* ---------- filter reset ---------- */

  resetForFilters(filterKey: string): void {
    if (filterKey !== this.activeFilterKey) {
      this.activeFilterKey = filterKey;
      this.clearStreams();
    }
  }

  /* ---------- merge + dedupe ---------- */

  private merge(incoming: StreamExtended[]): void {
    const map = new Map<string, StreamExtended>();

    [...this.streamsSubject.value, ...incoming].forEach((t) => map.set(t.StreamID, t));

    const merged = [...map.values()].sort(
      (a, b) => new Date(b.StreamDate).getTime() - new Date(a.StreamDate).getTime(),
    );

    this.persist(merged);
    this.streamsSubject.next(merged);
  }

  /* ---------- chunk fetch ---------- */

  fetchChunk(opts: {
    limit: number;
    cursor?: string;
    direction?: 'up' | 'down';
    filters?: {
      FilterUserID?: string;
      FilterCategory?: CatagoryEnum;
      FilterSubcategory?:
        | NewsEnum
        | AcademiaEnum
        | ScienceEnum
        | ArtsEnum
        | EntertainmentEnum
        | RedDragonSociety
        | HouseOfRedDragon;
      FilterHashtags?: string[];
      FilterFrom?: string;
      FilterTo?: string;
    };
  }): Observable<boolean> {
    let params = new HttpParams().set('limit', opts.limit.toString());

    if (opts.cursor) {
      params = params.set('cursor', opts.cursor);
    }

    if (opts.direction) {
      params = params.set('direction', opts.direction);
    }

    if (opts.filters) {
      const f = opts.filters;

      if (f.FilterCategory) {
        params = params.set('StreamCategory', f.FilterCategory.replace(/[\s_]/g, ''));
      }

      if (f.FilterSubcategory) {
        params = params.set('StreamSubcategory', f.FilterSubcategory.replace(/[\s_]/g, ''));
      }

      if (f.FilterHashtags && f.FilterHashtags.length > 0) {
        params = params.set('StreamHashtags', f.FilterHashtags.join(','));
      }

      if (f.FilterUserID) {
        params = params.set('StreamUserID', f.FilterUserID);
      }

      if (f.FilterFrom) {
        params = params.set('FilterFrom', new Date(f.FilterFrom).toISOString());
      }

      if (f.FilterTo) {
        params = params.set('FilterTo', new Date(f.FilterTo).toISOString());
      }
    }

    return this.http
      .get<StreamsResponse>(`${this.endpoints.cerberus.baseV1}/stream/chunk`, { params })
      .pipe(
        map((res) => res.Streams),
        map((arr) => arr.map(this.normalize)),
        tap((list) => {
          if (list.length) this.merge(list);
        }),
        map((list) => list.length > 0),
        catchError(() => of(false)),
      );
  }

  /* ---------- single ---------- */

  getStreamByID(id: string): Observable<StreamExtended> {
    return this.http
      .get<any>(`${this.endpoints.cerberus.baseV1}/stream/${id}`)
      .pipe(map((res) => res.Stream ?? res));
  }

  newStream(stream: Stream): Observable<any> {
    return this.http.post(`${this.endpoints.cerberus.baseV1}/stream`, stream);
  }

  updateStream(id: string, updates: Partial<Stream>): Observable<Stream> {
    return this.http
      .put<any>(`${this.endpoints.cerberus.baseV1}/stream/${id}`, updates)
      .pipe(map((res) => res.Stream ?? res));
  }

  patchStream(id: string, updates: Partial<Stream>): Observable<Stream> {
    return this.http
      .patch<any>(`${this.endpoints.cerberus.baseV1}/stream/${id}`, updates)
      .pipe(map((res) => res.Stream ?? res));
  }

  deleteStream(id: string): Observable<any> {
    return this.http.delete(`${this.endpoints.cerberus.baseV1}/stream/${id}`);
  }
}
