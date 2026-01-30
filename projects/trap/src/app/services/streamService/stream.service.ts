import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';

import { Stream, StreamExtended, StreamResponse } from 'src/app/types/streamTypes/stream.types';
import { EnumCategory } from 'src/app/types/catagoryTypes/catagory.types';

import { PerformerService } from '../performerService/performer.service';

import { environment } from '@kwe/environments/environment';

@Injectable({ providedIn: 'root' })
export class StreamService {

  readonly endpoints = environment.endpoints;
  private readonly STORAGE_KEY = 'streams_v1';

  private streamsSubject = new BehaviorSubject<StreamExtended[]>([]);

  constructor(
    private http: HttpClient,
    private performerService: PerformerService,
  ) {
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

  /* ---------- normalization ---------- */

  private normalize = (s: any): StreamExtended => ({
    StreamID: s.StreamID ?? s._id ?? '',
    StreamPerformerID: s.StreamPerformerID ?? '',
    StreamPerformerTag: s.StreamPerformerTag ?? '',
    StreamPerformerBio: s.StreamPerformerBio ?? '',
    StreamPerformerAvatar: s.StreamPerformerAvatar ?? '',
    StreamTitle: s.StreamTitle ?? '',
    StreamDate: s.StreamDate ?? new Date().toISOString(),
    StreamAccessTier: s.StreamAccessTier ?? 0,
    StreamCategory: s.StreamCategory ?? EnumCategory.Unspecified,
    StreamHashtags: Array.isArray(s.StreamHashtags) ? s.StreamHashtags : [],
    StreamVisibility: s.StreamVisibility ?? true,
  });

  /* ---------- state access ---------- */

  clearStreams(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.streamsSubject.next([]);
  }

  getCurrentStreams(): StreamExtended[] {
    return this.streamsSubject.value;
  }

  getStreamByID(streamID: string): StreamExtended | null {
    const streams = this.getCurrentStreams();
    const stream = streams?.find((stream) => stream.StreamID === streamID) ?? null;
    return stream;
  }

  private mergeAndSet(incoming: StreamExtended[]): void {
    const map = new Map<string, StreamExtended>();

    [...this.streamsSubject.value, ...incoming].forEach(s =>
      map.set(s.StreamID, s)
    );

    const merged = [...map.values()].sort(
      (a, b) =>
        new Date(b.StreamDate).getTime() -
        new Date(a.StreamDate).getTime()
    );

    this.persist(merged);
    this.streamsSubject.next(merged);
  }

  /* ---------- chunk fetch ---------- */

  fetchStreamChunk(options: {
    limit: number;
    lastID?: string;
    direction?: 'up' | 'down';
    StreamPerformerID?: string;
    StreamCategory?: EnumCategory;
    StreamHashtags?: string[];
    StreamAccessTier?: number;
    StreamFrom?: string;
    StreamTo?: string;
  }): Observable<boolean> {

    let params = new HttpParams()
      .set('limit', options.limit.toString());

    if (options.lastID) params = params.set('lastID', options.lastID);
    if (options.direction) params = params.set('direction', options.direction);
    if (options.StreamPerformerID) params = params.set('StreamPerformerID', options.StreamPerformerID);

    if (
      options.StreamCategory &&
      options.StreamCategory !== EnumCategory.Unspecified
    ) {
      params = params.set(
        'StreamCategory',
        options.StreamCategory.replace(/[\s_]/g, '')
      );
    }

    if (options.StreamAccessTier !== undefined) {
      params = params.set('StreamAccessTier', options.StreamAccessTier.toString());
    }

    options.StreamHashtags?.forEach(tag =>
      tag.trim() && (params = params.append('StreamHashtags', tag.trim()))
    );

    if (options.StreamFrom)
      params = params.set('StreamFrom', new Date(options.StreamFrom).toISOString());

    if (options.StreamTo)
      params = params.set('StreamTo', new Date(options.StreamTo).toISOString());

    return this.http
      .get<StreamResponse>(`${this.endpoints.feeds.baseV1}/stream/chunk`, { params })
      .pipe(
        map(res => Array.isArray(res) ? res : res.Streams),
        map(arr => arr.map(this.normalize)),
        tap(arr => {
          if (arr.length) this.mergeAndSet(arr);
        }),
        map(arr => arr.length > 0),
        catchError(() => of(false))
      );
  }

  postStream(streamData: Stream): Observable<any> {
    return this.http.post(`${environment.endpoints.feeds.baseV1}/stream`, streamData);
  }

  updateStream(streamID: string, updates: Partial<Stream>): Observable<any> {
    return this.http.put(`${environment.endpoints.feeds.baseV1}/stream/${streamID}`, updates);
  }

  patchStream(streamID: string, updates: Partial<Stream>): Observable<any> {
    return this.http.patch(`${environment.endpoints.feeds.baseV1}/stream/${streamID}`, updates);
  }

  deleteStream(streamID: string): Observable<any> {
    return this.http.delete(`${environment.endpoints.feeds.baseV1}/stream/${streamID}`);
  }

  getStreamByIDFromServer(streamID: string): Observable<any> {
    return this.http.get(`${this.endpoints.feeds.baseV1}/stream/${streamID}`).pipe(
      map(res => {
        if (res && (res as any).Stream) {
          return this.normalize((res as any).Stream);
        }
        return this.normalize(res);
      })
    );
  }
}