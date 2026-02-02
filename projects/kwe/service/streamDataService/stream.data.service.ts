import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '../../environments/environment.prod';

import { Stream, StreamExtended } from '../../types/streamTypes/stream.types';

@Injectable({ providedIn: 'root' })
export class StreamDataService {

  private readonly STREAM_URI = environment.endpoints.cerberus.baseV1 + '/stream';

  constructor(private http: HttpClient) {}

  postStream(streamData: Stream): Observable<StreamExtended> {
    return this.http.post<any>(this.STREAM_URI, streamData).pipe(
      map(res => res.Stream ?? res)
    );
  }

  updateStream(streamID: string, updates: Partial<Stream>): Observable<StreamExtended> {
    return this.http.put<any>(this.STREAM_URI, updates).pipe(
      map(res => res.Stream ?? res)
    );
  }

  patchStream(streamID: string, updates: Partial<Stream>): Observable<StreamExtended> {
    return this.http.patch<any>(this.STREAM_URI, updates).pipe(
      map(res => res.Stream ?? res)
    );
  }

  deleteStream(streamID: string): Observable<any> {
    return this.http.delete(this.STREAM_URI + streamID);
  }

  getStreamByID(streamID: string): Observable<StreamExtended> {
    return this.http.get<any>(this.STREAM_URI + streamID).pipe(
      map(res => res.Stream ?? res)
    );
  }
}