// video-data.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { Video } from 'src/app/types/videoTypes/video.types';

import { environment } from '@kwe/environments/environment';

@Injectable({ providedIn: 'root' })
export class VideoDataService {

  private readonly endpoints = environment.endpoints;

  constructor(private http: HttpClient) {}

  getVideoByID(id: string): Observable<Video> {
    return this.http.get<any>(`${this.endpoints.feeds.baseV1}/video/${id}`).pipe(
      map(res => res.Video ?? res)
    );
  }

  newVideo(video: Video): Observable<Video> {
    return this.http.post<any>(`${this.endpoints.feeds.baseV1}/video`, video).pipe(
      map(res => res.Video ?? res)
    );
  }

  updateVideo(id: string, updates: Partial<Video>): Observable<Video> {
    return this.http.put<any>(`${this.endpoints.feeds.baseV1}/video/${id}`, updates).pipe(
      map(res => res.Video ?? res)
    );
  }

  patchVideo(id: string, updates: Partial<Video>): Observable<Video> {
    return this.http.patch<any>(`${this.endpoints.feeds.baseV1}/video/${id}`, updates).pipe(
      map(res => res.Video ?? res)
    );
  }

  deleteVideo(id: string): Observable<any> {
    return this.http.delete(`${this.endpoints.feeds.baseV1}/video/${id}`);
  }
}