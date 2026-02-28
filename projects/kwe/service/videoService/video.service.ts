import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap, catchError, of } from 'rxjs';

import { environment } from '../../environments/environment';

import { Filter } from '../../types/filterTypes/filter.types';
import { CategoryEnum, UnspecifiedEnum } from '../../types/enumTypes/enum.types';
import { Video, VideoExtended, VideosResponse } from '../../types/videoTypes/video.types';

@Injectable({ providedIn: 'root' })
export class VideoService {
  private readonly endpoints = environment.endpoints;

  private readonly STORAGE_KEY = 'video_v1';

  private videosSubject = new BehaviorSubject<VideoExtended[]>([]);
  readonly videos$ = this.videosSubject.asObservable();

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

  private persist(list: VideoExtended[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list.slice(0, 500)));
  }

  clearVideos(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.videosSubject.next([]);
  }

  getVideos(): VideoExtended[] {
    return this.videosSubject.value;
  }

  /* ---------- normalization ---------- */

  private normalize = (d: any): VideoExtended => ({
    VideoID: d.VideoID ?? '',
    VideoUserID: d.VideoUserID ?? '',
    VideoUsername: d.VideoUsername ?? '',
    VideoAvatar: d.VideoAvatar ?? '',
    VideoUserBio: d.VideoUserBio ?? '',
    VideoTitle: d.VideoTitle ?? '',
    VideoPlot: d.VideoPlot ?? '',
    VideoDate: d.VideoDate ?? new Date().toISOString(),
    VideoCategory: d.VideoCategory ?? {
      category: CategoryEnum.Unspecified,
      subcategory: UnspecifiedEnum.Unspecified,
    },
    VideoFilename: d.VideoFilename ?? '',
    VideoHashtags: Array.isArray(d.VideoHashtags) ? d.VideoHashtags : [],
    VideoVisibility: true,
  });

  /* ---------- filter reset ---------- */

  resetForFilters(filterKey: string): void {
    if (filterKey !== this.activeFilterKey) {
      this.activeFilterKey = filterKey;
      this.clearVideos();
    }
  }

  /* ---------- merge + dedupe ---------- */

  private merge(incoming: VideoExtended[]): void {
    const map = new Map<string, VideoExtended>();

    [...this.videosSubject.value, ...incoming].forEach((t) => map.set(t.VideoID, t));

    const merged = [...map.values()].sort(
      (a, b) => new Date(b.VideoDate).getTime() - new Date(a.VideoDate).getTime(),
    );

    this.persist(merged);
    this.videosSubject.next(merged);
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
      .get<VideosResponse>(`${this.endpoints.cerberus.baseV1}/video/chunk`, { params })
      .pipe(
        map((res) => res.Videos),
        map((arr) => arr.map(this.normalize)),
        tap((list) => {
          if (list.length) this.merge(list);
        }),
        map((list) => list.length > 0),
        catchError(() => of(false)),
      );
  }

  /* ---------- single ---------- */

  uploadVideoFile(formData: FormData): Observable<any> {
    return this.http.post(`${this.endpoints.cerberus.data}/video`, formData);
  }

  getVideo(id: string): VideoExtended | null {
    const currentVideos = this.videosSubject.value;

    const video = currentVideos.find((video) => video.VideoID === id);

    return video ?? null;
  }

  getVideoByID(id: string): Observable<any> {
    return this.http.get(`${this.endpoints.cerberus.baseV1}/video/${id}`).pipe(
      map((response: any) => response.Video), 
    );
  }

  newVideo(video: Video): Observable<any> {
    return this.http.post(`${this.endpoints.cerberus.baseV1}/video`, video);
  }

  updateVideo(id: string, updates: Partial<Video>): Observable<Video> {
    return this.http
      .put<any>(`${this.endpoints.cerberus.baseV1}/video/${id}`, updates)
      .pipe(map((res) => res.Video ?? res));
  }

  patchVideo(id: string, updates: Partial<Video>): Observable<Video> {
    return this.http
      .patch<any>(`${this.endpoints.cerberus.baseV1}/video/${id}`, updates)
      .pipe(map((res) => res.Video ?? res));
  }

  deleteVideo(id: string): Observable<any> {
    return this.http.delete(`${this.endpoints.cerberus.baseV1}/video/${id}`);
  }
}
