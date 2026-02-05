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
    VideoUserName: d.VideoUserName ?? '',
    VideoUserAvatar: d.VideoUserAvatar ?? '',
    VideoUserBio: d.VideoUserBio ?? '',
    VideoTitle: d.VideoTitle ?? '',
    VideoPlot: d.VideoBody ?? '',
    VideoDate: d.VideoDate ?? new Date().toISOString(),
    VideoAccess: d.VideoAccess ?? 0,
    VideoThumbnail: d.VideoThumbnail ?? undefined,
    VideoDuration: d.VideoDuration ?? undefined,
    VideoCategory: d.VideoCategory ?? CatagoryEnum.Unspecified,
    VideoSubcategory:
      d.VideoSubcategory &&
      (Object.values(NewsEnum).includes(d.VideoSubcategory) ||
        Object.values(AcademiaEnum).includes(d.VideoSubcategory) ||
        Object.values(ScienceEnum).includes(d.VideoSubcategory) ||
        Object.values(ArtsEnum).includes(d.VideoSubcategory) ||
        Object.values(EntertainmentEnum).includes(d.VideoSubcategory) ||
        Object.values(RedDragonSociety).includes(d.VideoSubcategory) ||
        Object.values(HouseOfRedDragon).includes(d.VideoSubcategory))
        ? d.VideoSubcategory
        : undefined,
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
        params = params.set('VideoCategory', f.FilterCategory.replace(/[\s_]/g, ''));
      }

      if (f.FilterSubcategory) {
        params = params.set('VideoSubcategory', f.FilterSubcategory.replace(/[\s_]/g, ''));
      }

      if (f.FilterHashtags && f.FilterHashtags.length > 0) {
        params = params.set('VideoHashtags', f.FilterHashtags.join(','));
      }

      if (f.FilterUserID) {
        params = params.set('VideoUserID', f.FilterUserID);
      }

      if (f.FilterFrom) {
        params = params.set('FilterFrom', new Date(f.FilterFrom).toISOString());
      }

      if (f.FilterTo) {
        params = params.set('FilterTo', new Date(f.FilterTo).toISOString());
      }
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

  getVideoByID(id: string): Observable<VideoExtended> {
    return this.http
      .get<any>(`${this.endpoints.cerberus.baseV1}/video/${id}`)
      .pipe(map((res) => res.Video ?? res));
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
