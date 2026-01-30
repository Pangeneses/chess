import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap, catchError, of } from 'rxjs';

import { Video, VideosResponse } from 'src/app/types/videoTypes/video.types';

import { environment } from '@kwe/environments/environment';

@Injectable({ providedIn: 'root' })
export class VideoService {

  readonly endpoints = environment.endpoints;
  private readonly STORAGE_KEY = 'videos_v1';

  private videosSubject = new BehaviorSubject<Video[]>([]);
  readonly stream$ = this.videosSubject.asObservable();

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
        this.videosSubject.next(parsed.map(this.normalize));
      }
    } catch {
      this.videosSubject.next([]);
    }
  }

  private persist(list: Video[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list.slice(0, 500)));
  }

  clearVideos(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.videosSubject.next([]);
  }

  getSnapshot(): Video[] {
    return this.videosSubject.value;
  }

  /* ---------- normalization ---------- */

  private normalize = (d: any): Video => ({
    VideoID: d.VideoID ?? d._id ?? '',
    VideoPerformerID: d.VideoPerformerID ?? '',
    VideoPerformerTag: d.VideoPerformerTag ?? '',
    VideoPerformerBio: d.VideoPerformerBio ?? '',
    VideoPerformerAvatar: d.VideoPerformerAvatar ?? '',
    VideoTitle: d.VideoTitle ?? '',
    VideoDate: d.VideoDate ?? new Date().toISOString(),
    VideoAccessTier: d.VideoAccessTier ?? 0,
    VideoCategory: d.VideoCategory ?? 'Unspecified',
    VideoHashtags: Array.isArray(d.VideoHashtags) ? d.VideoHashtags : [],
    VideoFile: d.VideoFile ?? '',
    VideoVisibility: d.VideoVisibility ?? true,
  });

  /* ---------- filter reset ---------- */

  resetForFilters(filterKey: string): void {
    if (filterKey !== this.activeFilterKey) {
      this.activeFilterKey = filterKey;
      this.clearVideos();
    }
  }

  /* ---------- merge + dedupe ---------- */

  private merge(incoming: Video[]): void {
    const map = new Map<string, Video>();

    [...this.videosSubject.value, ...incoming].forEach(v =>
      map.set(v.VideoID, v)
    );

    const merged = [...map.values()].sort(
      (a, b) =>
        new Date(b.VideoDate).getTime() -
        new Date(a.VideoDate).getTime()
    );

    this.persist(merged);
    this.videosSubject.next(merged);
  }

  /* ---------- chunk fetch ---------- */

  fetchChunk(opts: {
    limit: number;
    cursor?: string;
    direction?: 'up' | 'down';
    filters?: {
      VideoPerformerID?: string;
      VideoCategory?: string;
      VideoHashtags?: string[];
      VideoAccessTier?: number;
      VideoFrom?: string;
      VideoTo?: string;
    };
  }): Observable<boolean> {

    let params = new HttpParams().set('limit', opts.limit.toString());

    if (opts.cursor) params = params.set('lastID', opts.cursor);
    if (opts.direction) params = params.set('direction', opts.direction);

    const f = opts.filters ?? {};

    if (f.VideoPerformerID)
      params = params.set('VideoPerformerID', f.VideoPerformerID);

    if (f.VideoCategory && f.VideoCategory !== 'Unspecified') {
      params = params.set(
        'VideoCategory',
        f.VideoCategory.replace(/[\s_]/g, '')
      );
    }

    if (f.VideoAccessTier !== undefined)
      params = params.set('VideoAccessTier', f.VideoAccessTier.toString());

    f.VideoHashtags?.forEach(tag =>
      tag.trim() && (params = params.append('VideoHashtags', tag.trim()))
    );

    if (f.VideoFrom)
      params = params.set('VideoFrom', new Date(f.VideoFrom).toISOString());

    if (f.VideoTo)
      params = params.set('VideoTo', new Date(f.VideoTo).toISOString());

    return this.http
      .get<VideosResponse | Video[]>(
        `${this.endpoints.feeds.baseV1}/video/chunk`,
        { params }
      )
      .pipe(
        map(res => Array.isArray(res) ? res : res.Videos),
        map(arr => arr.map(this.normalize)),
        tap(list => {
          if (list.length) this.merge(list);
        }),
        map(list => list.length > 0),
        catchError(() => of(false))
      );
  }

  /* ---------- single ---------- */

  getVideoByID(id: string): Observable<any> {
    return this.http.get(`${this.endpoints.feeds.baseV1}/video/${id}`).pipe(
      map(res => {
        if (res && (res as any).Video) {
          return this.normalize((res as any).Video);
        }
        return this.normalize(res);
      })
    );
  }

  newVideo(video: Video): Observable<any> {
    return this.http.post(`${this.endpoints.feeds.baseV1}/video`, video);
  }

  updateVideo(id: string, updates: Partial<Video>): Observable<any> {
    return this.http.put(`${this.endpoints.feeds.baseV1}/video/${id}`, updates);
  }

  patchVideo(id: string, updates: Partial<Video>): Observable<any> {
    return this.http.patch(`${this.endpoints.feeds.baseV1}/video/${id}`, updates);
  }

  deleteVideo(id: string): Observable<any> {
    return this.http.delete(`${this.endpoints.feeds.baseV1}/video/${id}`);
  }
}