import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap, catchError, of, firstValueFrom } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import * as mediasoup from 'mediasoup-client';

import { environment } from '../../environments/environment';

import { Filter } from '../../types/filterTypes/filter.types';
import { CategoryEnum, UnspecifiedEnum } from '../../types/enumTypes/enum.types';
import { Stream, StreamExtended, StreamsResponse } from '../../types/streamTypes/stream.types';

@Injectable({ providedIn: 'root' })
export class StreamService {
  private readonly endpoints = environment.endpoints;

  private streamsSubject = new BehaviorSubject<StreamExtended[]>([]);
  readonly streams$ = this.streamsSubject.asObservable();

  private activeFilterKey = '';

  private socket!: Socket;
  private device?: mediasoup.Device;
  private producerTransport?: mediasoup.types.Transport;
  private consumerTransport?: mediasoup.types.Transport;
  private producers: Map<string, mediasoup.types.Producer> = new Map();
  private consumers: Map<string, mediasoup.types.Consumer> = new Map();

  constructor(private http: HttpClient) {}

  /* ---------- Persistence ---------- */

  clearStreams(): void {
    this.streamsSubject.next([]);
  }

  getStreams(): StreamExtended[] {
    const current = this.streamsSubject.value;
    return current;
  }

  /* ---------- Normalization ---------- */

  private normalize = (d: any): StreamExtended => {
    const normalized: StreamExtended = {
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
      StreamVisibility: d.StreamVisibility ?? true,
      isLive: d.isLive ?? false,
      mediasoupStreamId: d.mediasoupStreamId,
      StreamEndedAt: d.StreamEndedAt,
    };
    return normalized;
  };

  /* ---------- Filter Reset ---------- */

  resetForFilters(filterKey: string): void {
    if (filterKey !== this.activeFilterKey) {
      this.activeFilterKey = filterKey;
      this.clearStreams();
    } else {
      console.log('resetForFilters() filterKey unchanged, no reset');
    }
  }

  /* ---------- Merge + Dedupe ---------- */

  private merge(incoming: StreamExtended[]): void {
    const map = new Map<string, StreamExtended>();
    const existing = this.streamsSubject.value;

    [...existing, ...incoming].forEach((t) => {
      map.set(t.StreamID, t);
    });

    const merged = [...map.values()].sort(
      (a, b) => new Date(b.StreamDate).getTime() - new Date(a.StreamDate).getTime(),
    );

    this.streamsSubject.next(merged);
  }

  /* ---------- Chunk Fetch ---------- */

  fetchChunk(options: {
    limit: number;
    lastID?: string;
    direction?: 'up' | 'down';
    filter: Filter | undefined;
  }): Observable<boolean> {
    let params = new HttpParams().set('limit', options.limit.toString());

    if (options.lastID) {
      params = params.set('lastID', options.lastID);
    }

    if (options.direction) {
      params = params.set('direction', options.direction);
    }

    if (options.filter?.FilterUserID) {
      params = params.set('FilterUserID', options.filter.FilterUserID);
    }

    if (
      options.filter?.FilterCategory &&
      options.filter.FilterCategory.category !== CategoryEnum.Unspecified
    ) {
      const cat = options.filter.FilterCategory.category.replace(/[\s_]/g, '');
      params = params.set('FilterCategory', cat);
    }

    if (
      options.filter?.FilterCategory &&
      options.filter.FilterCategory.subcategory !== UnspecifiedEnum.Unspecified
    ) {
      const sub = options.filter.FilterCategory.subcategory.replace(/[\s_]/g, '');
      params = params.set('FilterSubcategory', sub);
    }

    options.filter?.FilterHashtag?.forEach((tag) => {
      const trimmed = tag.trim();
      if (trimmed) {
        params = params.append('FilterHashtags', trimmed);
      }
    });

    if (options.filter?.FilterFrom) {
      params = params.set('FilterFrom', options.filter.FilterFrom);
    } else {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const iso = startOfDay.toISOString();
      params = params.set('FilterFrom', iso);
    }

    if (options.filter?.FilterTo) {
      params = params.set('FilterTo', options.filter.FilterTo);
    } else {
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
      const iso = endOfDay.toISOString();
      params = params.set('FilterTo', iso);
    }

    const url = `${this.endpoints.cerberus.baseV1}/stream/chunk`;

    return this.http.get<StreamsResponse>(url, { params }).pipe(
      map((res) => {
        return res.Streams;
      }),
      map((arr) => {
        const normalized = arr.map(this.normalize);
        return normalized;
      }),
      tap((list) => {
        if (list.length) {
          this.merge(list);
        }
      }),
      map((list) => {
        const hasMore = list.length > 0;
        return hasMore;
      }),
      catchError((err) => {
        return of(false);
      }),
    );
  }

  /* ---------- Single Stream Operations ---------- */

  getStreamByID(id: string): StreamExtended | null {
    const currentStreams = this.streamsSubject.value;
    const stream = currentStreams.find((s) => s.StreamID === id) ?? null;
    return stream;
  }

  newStream(stream: Stream): Observable<any> {
    return this.http.post(`${this.endpoints.cerberus.baseV1}/stream`, stream).pipe(
      catchError((err) => {
        console.error('newStream() error', err);
        throw err;
      }),
    );
  }

  updateStream(id: string, updates: Partial<Stream>): Observable<Stream> {
    return this.http.put<any>(`${this.endpoints.cerberus.baseV1}/stream/${id}`, updates).pipe(
      map((res) => {
        const stream = res.Stream ?? res;
        return stream;
      }),
      catchError((err) => {
        console.error('updateStream() error', err);
        throw err;
      }),
    );
  }

  patchStream(id: string, updates: Partial<Stream>): Observable<Stream> {
    return this.http.patch<any>(`${this.endpoints.cerberus.baseV1}/stream/${id}`, updates).pipe(
      map((res) => {
        const stream = res.Stream ?? res;
        return stream;
      }),
      catchError((err) => {
        console.error('patchStream() error', err);
        throw err;
      }),
    );
  }

  deleteStream(id: string): Observable<any> {
    return this.http.delete(`${this.endpoints.cerberus.baseV1}/stream/${id}`).pipe(
      catchError((err) => {
        console.error('deleteStream() error', err);
        throw err;
      }),
    );
  }

  /* ---------- Helper: Generate Stream ID ---------- */

  private generateStreamId(): string {
    const id = `stream-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    return id;
  }

  /* ---------- Socket.io Connection ---------- */

  connectSocket(): void {
    if (this.socket?.connected) return;
    this.initializeSocket();
  }

  disconnectSocket(): void {
    if (this.socket) {
      this.socket.disconnect();
    }
  }

  private initializeSocket(): void {
    this.socket = io('https://media.pangeneses.com:8444', {
      path: '/socket.io/',
      transports: ['websocket'],
      reconnection: true,
      forceNew: true,
      upgrade: false,
      query: {
        EIO: 3,
      },
    });

    this.socket.on('connect', () => {
      console.log('socket connect event');
    });

    this.socket.on('disconnect', (reason) => {
      console.log('socket disconnect event, reason', reason);
    });

    this.socket.on('connect_error', (err) => {
      console.error('socket connect_error event', err);
    });
  }

  /* ---------- Mediasoup Device Initialization ---------- */

  private async initializeDevice(): Promise<void> {
    console.log('initializeDevice() called, socket connected:', this.socket.connected);

    if (this.device?.loaded) return;

    try {
      this.device = new mediasoup.Device();
      console.log('device created, requesting rtpCapabilities...');

      const rtpCapabilities = await this.socketRequest<mediasoup.types.RtpCapabilities>(
        'getRouterRtpCapabilities',
        {},
      );
      console.log('rtpCapabilities received:', !!rtpCapabilities);

      await this.device.load({ routerRtpCapabilities: rtpCapabilities });
      console.log('device loaded');
    } catch (err) {
      console.error('initializeDevice() failed:', err);
      throw err;
    }
  }

  /* ---------- Socket.io Promise Wrapper ---------- */

  private socketRequest<T>(event: string, data: any): Promise<T> {
    return new Promise((resolve, reject) => {
      this.socket.emit(event, data, (response: any) => {
        if (response?.error) {
          reject(new Error(response.error));
        } else {
          resolve(response);
        }
      });
    });
  }

  /* ---------- Producer (Broadcaster) Methods ---------- */

  async startProducing(stream: MediaStream, metadata: any): Promise<string> {
    await this.initializeDevice();

    if (!this.device || !this.device.loaded) {
      throw new Error('Mediasoup device not loaded');
    }

    const streamId = this.generateStreamId();

    const response = await firstValueFrom(
      this.http.post<any>(`${this.endpoints.cerberus.baseV1}/stream`, {
        ...metadata,
        mediasoupStreamId: streamId,
      }),
    );

    const transportParams = await this.socketRequest<any>('createProducerTransport', { streamId });

    this.producerTransport = this.device.createSendTransport(transportParams);

    this.producerTransport.on('connect', async ({ dtlsParameters }, callback, errback) => {
      try {
        await this.socketRequest('connectProducerTransport', {
          streamId,
          dtlsParameters,
        });
        callback();
      } catch (error) {
        console.error('producerTransport connect error', error);
        errback(error as Error);
      }
    });

    this.producerTransport.on('produce', async ({ kind, rtpParameters }, callback, errback) => {
      try {
        const { id } = await this.socketRequest<{ id: string }>('produce', {
          streamId,
          kind,
          rtpParameters,
        });
        callback({ id });
      } catch (error) {
        console.error('producerTransport produce error', error);
        errback(error as Error);
      }
    });

    const videoTrack = stream.getVideoTracks()[0];
    const audioTrack = stream.getAudioTracks()[0];

    if (videoTrack) {
      console.log('PRODUCER VIDEO TRACK DEBUG', {
        readyState: videoTrack.readyState,
        settings: videoTrack.getSettings?.(),
        constraints: videoTrack.getConstraints?.(),
      });
    }

    let vp8Codec: mediasoup.types.RtpCodecCapability | null = null;
    if (this.device.rtpCapabilities?.codecs) {
      vp8Codec =
        this.device.rtpCapabilities.codecs.find(
          (c) => c.kind === 'video' && c.mimeType?.toLowerCase() === 'video/vp8',
        ) ?? null;
    }

    if (videoTrack) {
      const videoProducer = await this.producerTransport.produce({
        track: videoTrack,
        codec: vp8Codec || undefined,
      });

      videoProducer.on('trackended', () => {
        console.error('PRODUCER TRACK ENDED');
      });

      videoProducer.on('transportclose', () => {
        console.error('PRODUCER TRANSPORT CLOSED');
      });

      this.producers.set(`${streamId}-video`, videoProducer);
    } else {
      console.log('startProducing() no videoTrack found');
    }

    if (audioTrack) {
      const audioProducer = await this.producerTransport.produce({
        track: audioTrack,
      });

      this.producers.set(`${streamId}-audio`, audioProducer);
    } else {
      console.log('startProducing() no audioTrack found');
    }

    return streamId;
  }

  stopProducing(streamId: string): void {
    const videoProducer = this.producers.get(`${streamId}-video`);
    const audioProducer = this.producers.get(`${streamId}-audio`);

    if (videoProducer) {
      videoProducer.close();
    } else {
      console.log('stopProducing() no video producer found for streamId', streamId);
    }

    if (audioProducer) {
      audioProducer.close();
    } else {
      console.log('stopProducing() no audio producer found for streamId', streamId);
    }

    this.producers.delete(`${streamId}-video`);
    this.producers.delete(`${streamId}-audio`);

    if (this.producerTransport) {
      this.producerTransport.close();
      this.producerTransport = undefined;
    } else {
      console.log('stopProducing() no producerTransport to close');
    }

    this.http
      .post(`${this.endpoints.cerberus.baseV1}/stream/end`, { mediasoupStreamId: streamId })
      .subscribe({
        next: (res) => {
          console.log('stopProducing() stream ended successfully', res);
        },
        error: (err) => {
          console.error('stopProducing() failed to end stream', err);
        },
      });
  }

  /* ---------- Consumer (Viewer) Methods ---------- */

  async startConsuming(streamId: string): Promise<MediaStream> {
    await this.initializeDevice();

    if (!this.device || !this.device.loaded) {
      throw new Error('Mediasoup device not loaded');
    }

    const transportParams = await this.socketRequest<any>('createConsumerTransport', { streamId });

    this.consumerTransport = this.device.createRecvTransport(transportParams);

    this.consumerTransport.on('connect', async ({ dtlsParameters }, callback, errback) => {
      try {
        await this.socketRequest('connectConsumerTransport', {
          streamId,
          dtlsParameters,
        });
        callback();
      } catch (error) {
        console.error('consumerTransport connect error', error);
        errback(error as Error);
      }
    });

    const mediaStream = new MediaStream();

    for (const kind of ['video', 'audio'] as const) {
      try {
        const consumeParams = await this.socketRequest<{
          id: string;
          producerId: string;
          kind: mediasoup.types.MediaKind;
          rtpParameters: mediasoup.types.RtpParameters;
        }>('consume', {
          streamId,
          kind,
          rtpCapabilities: this.device.rtpCapabilities,
        });

        const consumer = await this.consumerTransport.consume({
          id: consumeParams.id,
          producerId: consumeParams.producerId,
          kind: consumeParams.kind,
          rtpParameters: consumeParams.rtpParameters,
        });

        if (consumer.kind === 'video') {
          try {
            (consumer as any).requestKeyFrame?.();
          } catch {}
        }

        mediaStream.addTrack(consumer.track);

        this.consumers.set(`${streamId}-${kind}`, consumer);
      } catch (error) {
        console.warn('startConsuming() failed to consume kind', kind, 'error', error);
      }
    }

    console.log('startConsuming() returning mediaStream', mediaStream);
    return mediaStream;
  }

  stopConsuming(streamId: string): void {
    const videoConsumer = this.consumers.get(`${streamId}-video`);
    const audioConsumer = this.consumers.get(`${streamId}-audio`);

    if (videoConsumer) {
      videoConsumer.close();
    } else {
      console.log('stopConsuming() no video consumer found for streamId', streamId);
    }

    if (audioConsumer) {
      audioConsumer.close();
    } else {
      console.log('stopConsuming() no audio consumer found for streamId', streamId);
    }

    this.consumers.delete(`${streamId}-video`);
    this.consumers.delete(`${streamId}-audio`);

    if (this.consumerTransport) {
      this.consumerTransport.close();
      this.consumerTransport = undefined;
    } else {
      console.log('stopConsuming() no consumerTransport to close');
    }
  }

  /* ---------- Cleanup ---------- */

  ngOnDestroy(): void {
    this.producers.forEach((producer, key) => {
      producer.close();
    });
    this.producers.clear();

    this.consumers.forEach((consumer, key) => {
      consumer.close();
    });
    this.consumers.clear();

    if (this.producerTransport) {
      this.producerTransport.close();
      this.producerTransport = undefined;
    }

    if (this.consumerTransport) {
      this.consumerTransport.close();
      this.consumerTransport = undefined;
    }

    if (this.socket) {
      this.socket.disconnect();
    }

    console.log('ngOnDestroy() completed');
  }
}
