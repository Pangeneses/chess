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

  private readonly STORAGE_KEY = 'stream_v1';

  private streamsSubject = new BehaviorSubject<StreamExtended[]>([]);
  readonly streams$ = this.streamsSubject.asObservable();

  private activeFilterKey = '';

  private socket!: Socket;
  private device?: mediasoup.Device;
  private producerTransport?: mediasoup.types.Transport;
  private consumerTransport?: mediasoup.types.Transport;
  private producers: Map<string, mediasoup.types.Producer> = new Map();
  private consumers: Map<string, mediasoup.types.Consumer> = new Map();

  constructor(private http: HttpClient) {
    this.restore();
    this.initializeSocket();
  }

  /* ---------- Persistence ---------- */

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

  /* ---------- Normalization ---------- */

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
    StreamVisibility: d.StreamVisibility ?? true,
    isLive: d.isLive ?? false,
    mediasoupStreamId: d.mediasoupStreamId,
    StreamEndedAt: d.StreamEndedAt,
  });

  /* ---------- Filter Reset ---------- */

  resetForFilters(filterKey: string): void {
    if (filterKey !== this.activeFilterKey) {
      this.activeFilterKey = filterKey;
      this.clearStreams();
    }
  }

  /* ---------- Merge + Dedupe ---------- */

  private merge(incoming: StreamExtended[]): void {
    const map = new Map<string, StreamExtended>();

    [...this.streamsSubject.value, ...incoming].forEach((t) => map.set(t.StreamID, t));

    const merged = [...map.values()].sort(
      (a, b) => new Date(b.StreamDate).getTime() - new Date(a.StreamDate).getTime(),
    );

    this.persist(merged);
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

  /* ---------- Single Stream Operations ---------- */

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

  /* ---------- Helper: Generate Stream ID ---------- */

  private generateStreamId(): string {
    return `stream-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  }

  /* ---------- Socket.io Connection ---------- */

  private initializeSocket(): void {
    this.socket = io('https://pangeneses.com', {
      path: '/socket.io/',
      transports: ['websocket'],
      reconnection: true,
      forceNew: true,
      upgrade: false,
      query: {
        EIO: 3,
      },
    });

    this.socket.on('connect', () => console.log('Connected to signaling server'));
    this.socket.on('disconnect', (reason) => console.log('Disconnected:', reason));
    this.socket.on('connect_error', (err) => console.error('Connect error:', err));
  }

  /* ---------- Mediasoup Device Initialization ---------- */

  private async initializeDevice(): Promise<void> {
    if (this.device?.loaded) return;

    this.device = new mediasoup.Device();

    const rtpCapabilities = await this.socketRequest<mediasoup.types.RtpCapabilities>(
      'getRouterRtpCapabilities',
      {},
    );

    await this.device.load({ routerRtpCapabilities: rtpCapabilities });
    console.log('Mediasoup device loaded');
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
    console.log('Initializing device...');
    await this.initializeDevice();
    console.log('Device initialized.');

    console.log('Making HTTP request to create stream...');
    const response = await firstValueFrom(
      this.http.post<any>(`${this.endpoints.cerberus.baseV1}/stream`, {
        ...metadata,
        mediasoupStreamId: this.generateStreamId(),
      }),
    );
    console.log('Stream created:', response);

    const streamId = response.Stream.mediasoupStreamId;
    console.log('Stream ID obtained:', streamId);

    console.log('Requesting producer transport parameters...');
    const transportParams = await this.socketRequest<any>('createProducerTransport', { streamId });
    console.log('Producer transport parameters received:', transportParams);

    this.producerTransport = this.device!.createSendTransport(transportParams);
    console.log('Producer transport created:', this.producerTransport);

    this.producerTransport.on('connect', async ({ dtlsParameters }, callback, errback) => {
      console.log('Attempting to connect producer transport...');
      try {
        await this.socketRequest('connectProducerTransport', { streamId, dtlsParameters });
        console.log('Producer transport connected.');
        callback();
      } catch (error) {
        console.error('Error connecting producer transport:', error);
        errback(error as Error);
      }
    });

    this.producerTransport.on('produce', async ({ kind, rtpParameters }, callback, errback) => {
      console.log('Attempting to produce stream:', kind);
      try {
        const { id } = await this.socketRequest<{ id: string }>('produce', {
          streamId,
          kind,
          rtpParameters,
        });
        console.log('Stream produced with ID:', id);
        callback({ id });
      } catch (error) {
        console.error('Error producing stream:', error);
        errback(error as Error);
      }
    });

    const videoTrack = stream.getVideoTracks()[0];
    const audioTrack = stream.getAudioTracks()[0];

    if (videoTrack) {
      console.log('Creating video producer...');
      const videoProducer = await this.producerTransport.produce({ track: videoTrack });
      this.producers.set(`${streamId}-video`, videoProducer);
      console.log('Video producer created:', videoProducer.id);
    }

    if (audioTrack) {
      console.log('Creating audio producer...');
      const audioProducer = await this.producerTransport.produce({ track: audioTrack });
      this.producers.set(`${streamId}-audio`, audioProducer);
      console.log('Audio producer created:', audioProducer.id);
    }

    console.log('Returning stream ID:', streamId);
    return streamId;
  }

  stopProducing(streamId: string): void {
    this.producers.get(`${streamId}-video`)?.close();
    this.producers.get(`${streamId}-audio`)?.close();
    this.producers.delete(`${streamId}-video`);
    this.producers.delete(`${streamId}-audio`);

    this.producerTransport?.close();
    this.producerTransport = undefined;

    this.http
      .post(`${this.endpoints.cerberus.baseV1}/stream/end`, { mediasoupStreamId: streamId })
      .subscribe({
        next: () => console.log('Stream ended successfully'),
        error: (err) => console.error('Failed to end stream:', err),
      });
  }

  /* ---------- Consumer (Viewer) Methods ---------- */

  async startConsuming(streamId: string): Promise<MediaStream> {
    await this.initializeDevice();

    const transportParams = await this.socketRequest<any>('createConsumerTransport', { streamId });
    this.consumerTransport = this.device!.createRecvTransport(transportParams);

    this.consumerTransport.on('connect', async ({ dtlsParameters }, callback, errback) => {
      try {
        await this.socketRequest('connectConsumerTransport', { streamId, dtlsParameters });
        callback();
      } catch (error) {
        errback(error as Error);
      }
    });

    const mediaStream = new MediaStream();

    for (const kind of ['video', 'audio']) {
      try {
        const consumeParams = await this.socketRequest<{
          id: string;
          producerId: string;
          kind: mediasoup.types.MediaKind;
          rtpParameters: mediasoup.types.RtpParameters;
        }>('consume', {
          streamId,
          kind,
          rtpCapabilities: this.device!.rtpCapabilities,
        });

        const consumer = await this.consumerTransport.consume({
          id: consumeParams.id,
          producerId: consumeParams.producerId,
          kind: consumeParams.kind,
          rtpParameters: consumeParams.rtpParameters,
        });

        mediaStream.addTrack(consumer.track);
        this.consumers.set(`${streamId}-${kind}`, consumer);
        console.log(`${kind} consumer created:`, consumer.id);
      } catch (error) {
        console.warn(`Failed to consume ${kind}:`, error);
      }
    }

    return mediaStream;
  }

  stopConsuming(streamId: string): void {
    this.consumers.get(`${streamId}-video`)?.close();
    this.consumers.get(`${streamId}-audio`)?.close();
    this.consumers.delete(`${streamId}-video`);
    this.consumers.delete(`${streamId}-audio`);

    this.consumerTransport?.close();
    this.consumerTransport = undefined;
  }

  /* ---------- Cleanup ---------- */

  ngOnDestroy(): void {
    this.producers.forEach((producer) => producer.close());
    this.consumers.forEach((consumer) => consumer.close());
    this.producerTransport?.close();
    this.consumerTransport?.close();
    this.socket?.disconnect();
  }
}
