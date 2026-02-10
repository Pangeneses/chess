import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import {
  BehaviorSubject,
  Observable,
  map,
  tap,
  catchError,
  of,
  firstValueFrom,
} from 'rxjs';
import { io, Socket } from 'socket.io-client';
import * as mediasoup from 'mediasoup-client';

import { environment } from '../../environments/environment';

import { Filter } from '../../types/filterTypes/filter.types';
import { CategoryEnum, UnspecifiedEnum } from '../../types/enumTypes/enum.types';
import {
  Stream,
  StreamExtended,
  StreamsResponse,
} from '../../types/streamTypes/stream.types';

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
    console.log('StreamService constructor');
    this.restore();
    this.initializeSocket();
  }

  /* ---------- Persistence ---------- */

  private restore(): void {
    console.log('restore() called');
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      console.log('restore() raw from localStorage', raw);

      if (!raw) {
        console.log('restore() no stored streams');
        return;
      }

      const parsed = JSON.parse(raw);
      console.log('restore() parsed value', parsed);

      if (Array.isArray(parsed)) {
        const normalized = parsed.map(this.normalize);
        console.log('restore() normalized streams length', normalized.length);
        this.streamsSubject.next(normalized);
      } else {
        console.log('restore() parsed value is not an array');
      }
    } catch (err) {
      console.error('restore() error, resetting streams', err);
      this.streamsSubject.next([]);
    }
  }

  private persist(list: StreamExtended[]): void {
    console.log('persist() called with list length', list.length);
    try {
      const trimmed = list.slice(0, 500);
      const serialized = JSON.stringify(trimmed);
      console.log('persist() serialized length', serialized.length);
      localStorage.setItem(this.STORAGE_KEY, serialized);
    } catch (err) {
      console.error('persist() error', err);
    }
  }

  clearStreams(): void {
    console.log('clearStreams() called');
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (err) {
      console.error('clearStreams() localStorage remove error', err);
    }
    this.streamsSubject.next([]);
  }

  getStreams(): StreamExtended[] {
    const current = this.streamsSubject.value;
    console.log('getStreams() returning length', current.length);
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
    console.log('normalize() output', normalized);
    return normalized;
  };

  /* ---------- Filter Reset ---------- */

  resetForFilters(filterKey: string): void {
    console.log('resetForFilters() called with filterKey', filterKey);
    if (filterKey !== this.activeFilterKey) {
      console.log(
        'resetForFilters() filterKey changed from',
        this.activeFilterKey,
        'to',
        filterKey,
      );
      this.activeFilterKey = filterKey;
      this.clearStreams();
    } else {
      console.log('resetForFilters() filterKey unchanged, no reset');
    }
  }

  /* ---------- Merge + Dedupe ---------- */

  private merge(incoming: StreamExtended[]): void {
    console.log('merge() called with incoming length', incoming.length);

    const map = new Map<string, StreamExtended>();
    const existing = this.streamsSubject.value;
    console.log('merge() existing length', existing.length);

    [...existing, ...incoming].forEach((t) => {
      map.set(t.StreamID, t);
    });

    const merged = [...map.values()].sort(
      (a, b) =>
        new Date(b.StreamDate).getTime() - new Date(a.StreamDate).getTime(),
    );

    console.log('merge() merged length', merged.length);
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
    console.log('fetchChunk() called with options', options);

    let params = new HttpParams().set('limit', options.limit.toString());

    if (options.lastID) {
      params = params.set('lastID', options.lastID);
      console.log('fetchChunk() lastID set', options.lastID);
    }

    if (options.direction) {
      params = params.set('direction', options.direction);
      console.log('fetchChunk() direction set', options.direction);
    }

    if (options.filter?.FilterUserID) {
      params = params.set('FilterUserID', options.filter.FilterUserID);
      console.log('fetchChunk() FilterUserID set', options.filter.FilterUserID);
    }

    if (
      options.filter?.FilterCategory &&
      options.filter.FilterCategory.category !== CategoryEnum.Unspecified
    ) {
      const cat = options.filter.FilterCategory.category.replace(/[\s_]/g, '');
      params = params.set('FilterCategory', cat);
      console.log('fetchChunk() FilterCategory set', cat);
    }

    if (
      options.filter?.FilterCategory &&
      options.filter.FilterCategory.subcategory !== UnspecifiedEnum.Unspecified
    ) {
      const sub = options.filter.FilterCategory.subcategory.replace(
        /[\s_]/g,
        '',
      );
      params = params.set('FilterSubcategory', sub);
      console.log('fetchChunk() FilterSubcategory set', sub);
    }

    options.filter?.FilterHashtag?.forEach((tag) => {
      const trimmed = tag.trim();
      if (trimmed) {
        params = params.append('FilterHashtags', trimmed);
        console.log('fetchChunk() appended FilterHashtags', trimmed);
      }
    });

    if (options.filter?.FilterFrom) {
      params = params.set('FilterFrom', options.filter.FilterFrom);
      console.log('fetchChunk() FilterFrom set', options.filter.FilterFrom);
    } else {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const iso = startOfDay.toISOString();
      params = params.set('FilterFrom', iso);
      console.log('fetchChunk() FilterFrom defaulted to', iso);
    }

    if (options.filter?.FilterTo) {
      params = params.set('FilterTo', options.filter.FilterTo);
      console.log('fetchChunk() FilterTo set', options.filter.FilterTo);
    } else {
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
      const iso = endOfDay.toISOString();
      params = params.set('FilterTo', iso);
      console.log('fetchChunk() FilterTo defaulted to', iso);
    }

    const url = `${this.endpoints.cerberus.baseV1}/stream/chunk`;
    console.log('fetchChunk() GET', url, 'params', params.toString());

    return this.http.get<StreamsResponse>(url, { params }).pipe(
      map((res) => {
        console.log('fetchChunk() response', res);
        return res.Streams;
      }),
      map((arr) => {
        const normalized = arr.map(this.normalize);
        console.log(
          'fetchChunk() normalized array length',
          normalized.length,
        );
        return normalized;
      }),
      tap((list) => {
        console.log('fetchChunk() tap list length', list.length);
        if (list.length) {
          this.merge(list);
        }
      }),
      map((list) => {
        const hasMore = list.length > 0;
        console.log('fetchChunk() hasMore', hasMore);
        return hasMore;
      }),
      catchError((err) => {
        console.error('fetchChunk() error', err);
        return of(false);
      }),
    );
  }

  /* ---------- Single Stream Operations ---------- */

  getStreamByID(id: string): StreamExtended | null {
    console.log('getStreamByID() called with id', id);
    const currentStreams = this.streamsSubject.value;
    const stream = currentStreams.find((s) => s.StreamID === id) ?? null;
    console.log('getStreamByID() result', stream);
    return stream;
  }

  newStream(stream: Stream): Observable<any> {
    console.log('newStream() called with stream', stream);
    const url = `${this.endpoints.cerberus.baseV1}/stream`;
    console.log('newStream() POST', url);
    return this.http.post(url, stream).pipe(
      tap((res) => {
        console.log('newStream() response', res);
      }),
      catchError((err) => {
        console.error('newStream() error', err);
        throw err;
      }),
    );
  }

  updateStream(id: string, updates: Partial<Stream>): Observable<Stream> {
    console.log('updateStream() called with id', id, 'updates', updates);
    const url = `${this.endpoints.cerberus.baseV1}/stream/${id}`;
    console.log('updateStream() PUT', url);
    return this.http.put<any>(url, updates).pipe(
      tap((res) => {
        console.log('updateStream() raw response', res);
      }),
      map((res) => {
        const stream = res.Stream ?? res;
        console.log('updateStream() mapped stream', stream);
        return stream;
      }),
      catchError((err) => {
        console.error('updateStream() error', err);
        throw err;
      }),
    );
  }

  patchStream(id: string, updates: Partial<Stream>): Observable<Stream> {
    console.log('patchStream() called with id', id, 'updates', updates);
    const url = `${this.endpoints.cerberus.baseV1}/stream/${id}`;
    console.log('patchStream() PATCH', url);
    return this.http.patch<any>(url, updates).pipe(
      tap((res) => {
        console.log('patchStream() raw response', res);
      }),
      map((res) => {
        const stream = res.Stream ?? res;
        console.log('patchStream() mapped stream', stream);
        return stream;
      }),
      catchError((err) => {
        console.error('patchStream() error', err);
        throw err;
      }),
    );
  }

  deleteStream(id: string): Observable<any> {
    console.log('deleteStream() called with id', id);
    const url = `${this.endpoints.cerberus.baseV1}/stream/${id}`;
    console.log('deleteStream() DELETE', url);
    return this.http.delete(url).pipe(
      tap((res) => {
        console.log('deleteStream() response', res);
      }),
      catchError((err) => {
        console.error('deleteStream() error', err);
        throw err;
      }),
    );
  }

  /* ---------- Helper: Generate Stream ID ---------- */

  private generateStreamId(): string {
    const id = `stream-${Date.now()}-${Math.random()
      .toString(36)
      .substring(2, 9)}`;
    console.log('generateStreamId() generated', id);
    return id;
  }

  /* ---------- Socket.io Connection ---------- */

  private initializeSocket(): void {
    console.log('initializeSocket() called');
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

    console.log('initializeSocket() socket created');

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
    console.log('initializeDevice() called');
    if (this.device?.loaded) {
      console.log('initializeDevice() device already loaded');
      return;
    }

    try {
      this.device = new mediasoup.Device();
      console.log('initializeDevice() mediasoup.Device created');

      const rtpCapabilities =
        await this.socketRequest<mediasoup.types.RtpCapabilities>(
          'getRouterRtpCapabilities',
          {},
        );
      console.log('initializeDevice() rtpCapabilities', rtpCapabilities);

      await this.device.load({ routerRtpCapabilities: rtpCapabilities });
      console.log('initializeDevice() Mediasoup device loaded');
    } catch (err) {
      console.error('initializeDevice() error', err);
      throw err;
    }
  }

  /* ---------- Socket.io Promise Wrapper ---------- */

  private socketRequest<T>(event: string, data: any): Promise<T> {
    console.log('socketRequest() called with event', event, 'data', data);
    return new Promise((resolve, reject) => {
      this.socket.emit(event, data, (response: any) => {
        console.log(
          'socketRequest() callback for event',
          event,
          'response',
          response,
        );
        if (response?.error) {
          console.error('socketRequest() error response', response.error);
          reject(new Error(response.error));
        } else {
          resolve(response);
        }
      });
    });
  }

  /* ---------- Producer (Broadcaster) Methods ---------- */

  async startProducing(stream: MediaStream, metadata: any): Promise<string> {
    console.log('startProducing() called with metadata', metadata);

    console.log('startProducing() initializing device');
    await this.initializeDevice();
    console.log('startProducing() device initialized');

    // Guard: ensure device is fully loaded before touching rtpCapabilities
    if (!this.device || !this.device.loaded) {
      console.error(
        'startProducing() Device not loaded — cannot access rtpCapabilities',
      );
      throw new Error('Mediasoup device not loaded');
    }

    const streamId = this.generateStreamId();
    console.log('startProducing() generated streamId', streamId);

    console.log('startProducing() making HTTP request to create stream');
    const url = `${this.endpoints.cerberus.baseV1}/stream`;
    console.log('startProducing() POST', url);

    const response = await firstValueFrom(
      this.http.post<any>(url, {
        ...metadata,
        mediasoupStreamId: streamId,
      }),
    );
    console.log('startProducing() stream created response', response);

    console.log('startProducing() requesting producer transport parameters');
    const transportParams = await this.socketRequest<any>(
      'createProducerTransport',
      { streamId },
    );
    console.log('startProducing() producer transport params', transportParams);

    this.producerTransport = this.device.createSendTransport(transportParams);
    console.log(
      'startProducing() producer transport created',
      this.producerTransport,
    );

    this.producerTransport.on(
      'connect',
      async ({ dtlsParameters }, callback, errback) => {
        console.log(
          'producerTransport connect event dtlsParameters',
          dtlsParameters,
        );
        try {
          await this.socketRequest('connectProducerTransport', {
            streamId,
            dtlsParameters,
          });
          console.log('producerTransport connected');
          callback();
        } catch (error) {
          console.error('producerTransport connect error', error);
          errback(error as Error);
        }
      },
    );

    this.producerTransport.on(
      'produce',
      async ({ kind, rtpParameters }, callback, errback) => {
        console.log(
          'producerTransport produce event kind',
          kind,
          'rtpParameters',
          rtpParameters,
        );
        try {
          const { id } = await this.socketRequest<{ id: string }>('produce', {
            streamId,
            kind,
            rtpParameters,
          });
          console.log('producerTransport produce success id', id);
          callback({ id });
        } catch (error) {
          console.error('producerTransport produce error', error);
          errback(error as Error);
        }
      },
    );

    const videoTrack = stream.getVideoTracks()[0];
    const audioTrack = stream.getAudioTracks()[0];

    console.log('startProducing() videoTrack', videoTrack);
    console.log('startProducing() audioTrack', audioTrack);

    // Safe VP8 codec lookup (after device.loaded === true)
    let vp8Codec: mediasoup.types.RtpCodecCapability | null = null;
    if (this.device.rtpCapabilities?.codecs) {
      vp8Codec =
        this.device.rtpCapabilities.codecs.find(
          (c) =>
            c.kind === 'video' &&
            c.mimeType?.toLowerCase() === 'video/vp8',
        ) ?? null;
    }
    console.log('startProducing() selected vp8Codec', vp8Codec);

    if (videoTrack) {
      console.log('startProducing() creating video producer');
      console.log(
        'startProducing() videoTrack settings',
        videoTrack.getSettings(),
      );
      console.log(
        'startProducing() videoTrack constraints',
        videoTrack.getConstraints(),
      );

      const videoProducer = await this.producerTransport.produce({
        track: videoTrack,
        codec: vp8Codec || undefined,
      });

      this.producers.set(`${streamId}-video`, videoProducer);
      console.log(
        'startProducing() video producer created id',
        videoProducer.id,
      );
    } else {
      console.log('startProducing() no videoTrack found');
    }

    if (audioTrack) {
      console.log('startProducing() creating audio producer');
      console.log(
        'startProducing() audioTrack settings',
        audioTrack.getSettings(),
      );
      console.log(
        'startProducing() audioTrack constraints',
        audioTrack.getConstraints(),
      );

      const audioProducer = await this.producerTransport.produce({
        track: audioTrack,
      });

      this.producers.set(`${streamId}-audio`, audioProducer);
      console.log(
        'startProducing() audio producer created id',
        audioProducer.id,
      );
    } else {
      console.log('startProducing() no audioTrack found');
    }

    console.log('startProducing() returning streamId', streamId);
    return streamId;
  }

  stopProducing(streamId: string): void {
    console.log('stopProducing() called with streamId', streamId);

    const videoProducer = this.producers.get(`${streamId}-video`);
    const audioProducer = this.producers.get(`${streamId}-audio`);

    if (videoProducer) {
      console.log(
        'stopProducing() closing video producer',
        videoProducer.id,
      );
      videoProducer.close();
    } else {
      console.log(
        'stopProducing() no video producer found for streamId',
        streamId,
      );
    }

    if (audioProducer) {
      console.log(
        'stopProducing() closing audio producer',
        audioProducer.id,
      );
      audioProducer.close();
    } else {
      console.log(
        'stopProducing() no audio producer found for streamId',
        streamId,
      );
    }

    this.producers.delete(`${streamId}-video`);
    this.producers.delete(`${streamId}-audio`);

    if (this.producerTransport) {
      console.log('stopProducing() closing producerTransport');
      this.producerTransport.close();
      this.producerTransport = undefined;
    } else {
      console.log('stopProducing() no producerTransport to close');
    }

    const url = `${this.endpoints.cerberus.baseV1}/stream/end`;
    console.log(
      'stopProducing() POST',
      url,
      'with mediasoupStreamId',
      streamId,
    );

    this.http.post(url, { mediasoupStreamId: streamId }).subscribe({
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
    console.log('startConsuming() called with streamId', streamId);

    console.log('startConsuming() initializing device');
    await this.initializeDevice();
    console.log('startConsuming() device initialized');

    if (!this.device || !this.device.loaded) {
      console.error(
        'startConsuming() Device not loaded — cannot access rtpCapabilities',
      );
      throw new Error('Mediasoup device not loaded');
    }

    console.log('startConsuming() requesting consumer transport params');
    const transportParams = await this.socketRequest<any>(
      'createConsumerTransport',
      { streamId },
    );
    console.log('startConsuming() consumer transport params', transportParams);

    this.consumerTransport = this.device.createRecvTransport(transportParams);
    console.log(
      'startConsuming() consumer transport created',
      this.consumerTransport,
    );

    this.consumerTransport.on(
      'connect',
      async ({ dtlsParameters }, callback, errback) => {
        console.log(
          'consumerTransport connect event dtlsParameters',
          dtlsParameters,
        );
        try {
          await this.socketRequest('connectConsumerTransport', {
            streamId,
            dtlsParameters,
          });
          console.log('consumerTransport connected');
          callback();
        } catch (error) {
          console.error('consumerTransport connect error', error);
          errback(error as Error);
        }
      },
    );

    const mediaStream = new MediaStream();
    console.log('startConsuming() created empty MediaStream', mediaStream);

    for (const kind of ['video', 'audio'] as const) {
      console.log('startConsuming() attempting to consume kind', kind);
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

        console.log(
          'startConsuming() consumeParams for kind',
          kind,
          consumeParams,
        );

        const consumer = await this.consumerTransport.consume({
          id: consumeParams.id,
          producerId: consumeParams.producerId,
          kind: consumeParams.kind,
          rtpParameters: consumeParams.rtpParameters,
        });

        console.log(
          'startConsuming() consumer created for kind',
          kind,
          'id',
          consumer.id,
        );

        mediaStream.addTrack(consumer.track);
        console.log(
          'startConsuming() added track to mediaStream',
          consumer.track,
        );

        this.consumers.set(`${streamId}-${kind}`, consumer);
        console.log(
          'startConsuming() stored consumer for key',
          `${streamId}-${kind}`,
        );
      } catch (error) {
        console.warn(
          'startConsuming() failed to consume kind',
          kind,
          'error',
          error,
        );
      }
    }

    console.log('startConsuming() returning mediaStream', mediaStream);
    return mediaStream;
  }

  stopConsuming(streamId: string): void {
    console.log('stopConsuming() called with streamId', streamId);

    const videoConsumer = this.consumers.get(`${streamId}-video`);
    const audioConsumer = this.consumers.get(`${streamId}-audio`);

    if (videoConsumer) {
      console.log(
        'stopConsuming() closing video consumer',
        videoConsumer.id,
      );
      videoConsumer.close();
    } else {
      console.log(
        'stopConsuming() no video consumer found for streamId',
        streamId,
      );
    }

    if (audioConsumer) {
      console.log(
        'stopConsuming() closing audio consumer',
        audioConsumer.id,
      );
      audioConsumer.close();
    } else {
      console.log(
        'stopConsuming() no audio consumer found for streamId',
        streamId,
      );
    }

    this.consumers.delete(`${streamId}-video`);
    this.consumers.delete(`${streamId}-audio`);

    if (this.consumerTransport) {
      console.log('stopConsuming() closing consumerTransport');
      this.consumerTransport.close();
      this.consumerTransport = undefined;
    } else {
      console.log('stopConsuming() no consumerTransport to close');
    }
  }

  /* ---------- Cleanup ---------- */

  ngOnDestroy(): void {
    console.log('ngOnDestroy() called');

    this.producers.forEach((producer, key) => {
      console.log(
        'ngOnDestroy() closing producer for key',
        key,
        'id',
        producer.id,
      );
      producer.close();
    });
    this.producers.clear();

    this.consumers.forEach((consumer, key) => {
      console.log(
        'ngOnDestroy() closing consumer for key',
        key,
        'id',
        consumer.id,
      );
      consumer.close();
    });
    this.consumers.clear();

    if (this.producerTransport) {
      console.log('ngOnDestroy() closing producerTransport');
      this.producerTransport.close();
      this.producerTransport = undefined;
    }

    if (this.consumerTransport) {
      console.log('ngOnDestroy() closing consumerTransport');
      this.consumerTransport.close();
      this.consumerTransport = undefined;
    }

    if (this.socket) {
      console.log('ngOnDestroy() disconnecting socket');
      this.socket.disconnect();
    }

    console.log('ngOnDestroy() completed');
  }
}
