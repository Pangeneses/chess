import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap, catchError, of } from 'rxjs';

import { environment } from '../../environments/environment';

import { Filter } from '../../types/filterTypes/filter.types';
import { CategoryEnum, UnspecifiedEnum } from '../../types/enumTypes/enum.types';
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

  private normalize = (d: any): StreamExtended => ({
    StreamID: d.StreamID ?? '',
    StreamUserID: d.StreamUserID ?? '',
    StreamUsername: d.StreamUsername ?? '',
    StreamAvatar: d.StreamAvatar ?? '',
    StreamUserBio: d.StreamUserBio ?? '',
    StreamTitle: d.StreamTitle ?? '',
    StreamPlot: d.StreamPlot ?? '',
    StreamDate: d.StreamDate ?? new Date().toISOString(),
    StreamCategory: d.StreamCategory ?? {
      category: CategoryEnum.Unspecified,
      subcategory: UnspecifiedEnum.Unspecified,
    },
    StreamFilename: d.StreamFilename ?? '',
    StreamHashtags: Array.isArray(d.StreamHashtags) ? d.StreamHashtags : [],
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

  uploadStreamFile(formData: FormData): Observable<any> {
    return this.http.post(`${this.endpoints.cerberus.data}/stream`, formData);
  }

  getStreamByID(id: string): StreamExtended | null {
    const currentStreams = this.streamsSubject.value;

    const stream = currentStreams.find((stream) => stream.StreamID === id);

    return stream ?? null;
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
