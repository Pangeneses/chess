// video-data.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { FormBuilder, FormGroup } from '@angular/forms';

import { Video, VideoFilters } from '@kwe/types/videoTypes/video.types';

import { environment } from '@kwe/environments/environment';

interface FetchChunkOptions {
  limit: number;
  cursor?: string;
  direction?: 'up' | 'down';
  filters?: Partial<VideoFilters>;
}

@Injectable({ providedIn: 'root' })
export class VideoDataService {

  private readonly endpoints = environment.endpoints;

  // BehaviorSubject to hold the current list of videos
  private videosSubject = new BehaviorSubject<Video[]>([]);
  public videos$ = this.videosSubject.asObservable();

  // Track current filter key
  private currentFilterKey: string = '';

  constructor(
    private http: HttpClient,
    private fb: FormBuilder
  ) {}

  formBuilder(): FormGroup {
    return this.fb.group({
      VideoID: [''],
      VideoUserID: [''],
      VideoUserTag: [''],
      VideoUserBio: [''],
      VideoUserAvatar: [''],
      VideoTitle: [''],
      VideoDate: [''],
      VideoAccessTier: [0],
      VideoCategory: [''],
      VideoHashtag: [[]],
      VideoVisibility: [true],
      VideoPath: [''],
      VideoThumbnail: [''],
      VideoDuration: [0],
      VideoViews: [0],
      VideoLikes: [0],
    });
  }

  resetForFilters(filterKey: string): void {
    this.currentFilterKey = filterKey;
    this.videosSubject.next([]);
  }

  fetchChunk(options: FetchChunkOptions): Observable<boolean> {
    let params = new HttpParams()
      .set('limit', options.limit.toString());

    if (options.cursor) {
      params = params.set('cursor', options.cursor);
    }

    if (options.direction) {
      params = params.set('direction', options.direction);
    }

    if (options.filters) {
      if (options.filters.VideoCategory) {
        params = params.set('category', options.filters.VideoCategory);
      }
      if (options.filters.VideoHashtag && options.filters.VideoHashtag.length > 0) {
        params = params.set('hashtags', options.filters.VideoHashtag.join(','));
      }
      if (options.filters.VideoPerformerID) {
        params = params.set('performerId', options.filters.VideoPerformerID);
      }
      if (options.filters.VideoFrom) {
        params = params.set('from', options.filters.VideoFrom);
      }
      if (options.filters.VideoTo) {
        params = params.set('to', options.filters.VideoTo);
      }
    }

    return this.http.get<any>(`${this.endpoints.cerberus.baseV1}/videos`, { params }).pipe(
      tap(res => {
        const newVideos = res.videos || res.Videos || [];
        const currentList = this.videosSubject.value;

        if (options.direction === 'up') {
          // Prepend newer videos
          this.videosSubject.next([...newVideos, ...currentList]);
        } else {
          // Append older videos (default)
          this.videosSubject.next([...currentList, ...newVideos]);
        }
      }),
      map(res => res.hasMore ?? false)
    );
  }

  getVideoByID(id: string): Observable<Video> {
    return this.http.get<any>(`${this.endpoints.cerberus.baseV1}/video/${id}`).pipe(
      map(res => res.Video ?? res)
    );
  }

  createVideo(videoForm: FormGroup, videoFile: File): Observable<Video> {
    const formData = new FormData();
    
    // Append video file
    formData.append('video', videoFile);

    // Append video metadata
    const videoData = videoForm.getRawValue();
    Object.keys(videoData).forEach(key => {
      if (videoData[key] !== null && videoData[key] !== undefined) {
        if (key === 'VideoHashtag' && Array.isArray(videoData[key])) {
          formData.append(key, JSON.stringify(videoData[key]));
        } else {
          formData.append(key, videoData[key]);
        }
      }
    });

    return this.http.post<any>(`${this.endpoints.cerberus.baseV1}/video`, formData).pipe(
      map(res => res.Video ?? res)
    );
  }

  updateVideo(id: string, updates: Partial<Video>): Observable<Video> {
    return this.http.put<any>(`${this.endpoints.cerberus.baseV1}/video/${id}`, updates).pipe(
      map(res => res.Video ?? res)
    );
  }

  patchVideo(id: string, updates: Partial<Video>): Observable<Video> {
    return this.http.patch<any>(`${this.endpoints.cerberus.baseV1}/video/${id}`, updates).pipe(
      map(res => res.Video ?? res)
    );
  }

  deleteVideo(id: string): Observable<any> {
    return this.http.delete(`${this.endpoints.cerberus.baseV1}/video/${id}`);
  }
}