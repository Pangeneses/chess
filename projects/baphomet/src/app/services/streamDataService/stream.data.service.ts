import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { Stream, StreamExtended } from 'src/app/types/streamTypes/stream.types';
import { environment } from '@kwe/environments/environment';

@Injectable({ providedIn: 'root' })
export class StreamDataService {

  private readonly endpoints = environment.endpoints;

  constructor(private http: HttpClient) {}

  postStream(streamData: Stream): Observable<StreamExtended> {
    return this.http.post<any>(`${this.endpoints.feeds.baseV1}/stream`, streamData).pipe(
      map(res => res.Stream ?? res)
    );
  }

  updateStream(streamID: string, updates: Partial<Stream>): Observable<StreamExtended> {
    return this.http.put<any>(`${this.endpoints.feeds.baseV1}/stream/${streamID}`, updates).pipe(
      map(res => res.Stream ?? res)
    );
  }

  patchStream(streamID: string, updates: Partial<Stream>): Observable<StreamExtended> {
    return this.http.patch<any>(`${this.endpoints.feeds.baseV1}/stream/${streamID}`, updates).pipe(
      map(res => res.Stream ?? res)
    );
  }

  deleteStream(streamID: string): Observable<any> {
    return this.http.delete(`${this.endpoints.feeds.baseV1}/stream/${streamID}`);
  }

  getStreamByID(streamID: string): Observable<StreamExtended> {
    return this.http.get<any>(`${this.endpoints.feeds.baseV1}/stream/${streamID}`).pipe(
      map(res => res.Stream ?? res)
    );
  }
}