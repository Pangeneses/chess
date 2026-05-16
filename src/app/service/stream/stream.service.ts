import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, map, Observable } from 'rxjs';
import { firstValueFrom } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import * as mediasoup from 'mediasoup-client';

import { environment } from '../../environments/environment';
import { HtmlDocument, HtmlDocumentExtended } from '../../types/document/document.types';

@Injectable({ providedIn: 'root' })
export class StreamService {
  readonly API = environment.endpoints.cerberus.baseV1 + '/document';

  private subject = new BehaviorSubject<HtmlDocumentExtended[]>([]);
  readonly streams$ = this.subject.asObservable();

  private socket!: Socket;
  private device?: mediasoup.Device;
  private producerTransport?: mediasoup.types.Transport;
  private consumerTransport?: mediasoup.types.Transport;
  private producers: Map<string, mediasoup.types.Producer> = new Map();
  private consumers: Map<string, mediasoup.types.Consumer> = new Map();

  constructor(private http: HttpClient) {}

  connectSocket(): void {
    if (this.socket?.connected) return;
    this.initializeSocket();
  }

  disconnectSocket(): void {
    if (this.socket) this.socket.disconnect();
  }

  private initializeSocket(): void {
    this.socket = io('https://media.houseofreddragon.com:8444', {
      path: '/socket.io/',
      transports: ['websocket'],
      reconnection: true,
      forceNew: true,
      upgrade: false,
      query: { EIO: 3 },
    });

    this.socket.on('connect', () => console.log('socket connected'));
    this.socket.on('disconnect', (reason) => console.log('socket disconnected', reason));
    this.socket.on('connect_error', (err) => console.error('socket connect_error', err));
  }

  private async initializeDevice(): Promise<void> {
    if (this.device?.loaded) return;
    this.device = new mediasoup.Device();
    const rtpCapabilities = await this.socketRequest<mediasoup.types.RtpCapabilities>(
      'getRouterRtpCapabilities',
      {},
    );
    await this.device.load({ routerRtpCapabilities: rtpCapabilities });
  }

  private socketRequest<T>(event: string, data: any): Promise<T> {
    return new Promise((resolve, reject) => {
      this.socket.emit(event, data, (response: any) => {
        if (response?.error) reject(new Error(response.error));
        else resolve(response);
      });
    });
  }

  private generateStreamId(): string {
    return `stream-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  }

  async startProducing(stream: MediaStream): Promise<string> {
    await this.initializeDevice();
    if (!this.device?.loaded) throw new Error('Mediasoup device not loaded');

    const streamId = this.generateStreamId();

    const transportParams = await this.socketRequest<any>('createProducerTransport', { streamId });
    this.producerTransport = this.device.createSendTransport(transportParams);

    this.producerTransport.on('connect', async ({ dtlsParameters }, callback, errback) => {
      try {
        await this.socketRequest('connectProducerTransport', { streamId, dtlsParameters });
        callback();
      } catch (error) {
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
        errback(error as Error);
      }
    });

    const videoTrack = stream.getVideoTracks()[0];
    const audioTrack = stream.getAudioTracks()[0];

    const vp8Codec =
      this.device.rtpCapabilities?.codecs?.find(
        (c) => c.kind === 'video' && c.mimeType?.toLowerCase() === 'video/vp8',
      ) ?? null;

    if (videoTrack) {
      const videoProducer = await this.producerTransport.produce({
        track: videoTrack,
        codec: vp8Codec || undefined,
      });
      videoProducer.on('trackended', () => console.error('producer track ended'));
      videoProducer.on('transportclose', () => console.error('producer transport closed'));
      this.producers.set(`${streamId}-video`, videoProducer);
    }

    if (audioTrack) {
      const audioProducer = await this.producerTransport.produce({ track: audioTrack });
      this.producers.set(`${streamId}-audio`, audioProducer);
    }

    return streamId;
  }

  stopProducing(streamId: string): void {
    this.producers.get(`${streamId}-video`)?.close();
    this.producers.get(`${streamId}-audio`)?.close();
    this.producers.delete(`${streamId}-video`);
    this.producers.delete(`${streamId}-audio`);

    if (this.producerTransport) {
      this.producerTransport.close();
      this.producerTransport = undefined;
    }

    this.http.post(`${this.API}/end`, { streamId }).subscribe({
      next: (res) => console.log('stream ended', res),
      error: (err) => console.error('stream end failed', err),
    });
  }

  async startConsuming(streamId: string): Promise<MediaStream> {
    await this.initializeDevice();
    if (!this.device?.loaded) throw new Error('Mediasoup device not loaded');

    const transportParams = await this.socketRequest<any>('createConsumerTransport', { streamId });
    this.consumerTransport = this.device.createRecvTransport(transportParams);

    this.consumerTransport.on('connect', async ({ dtlsParameters }, callback, errback) => {
      try {
        await this.socketRequest('connectConsumerTransport', { streamId, dtlsParameters });
        callback();
      } catch (error) {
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
        }>('consume', { streamId, kind, rtpCapabilities: this.device.rtpCapabilities });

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
        console.warn('failed to consume', kind, error);
      }
    }

    return mediaStream;
  }

  stopConsuming(streamId: string): void {
    this.consumers.get(`${streamId}-video`)?.close();
    this.consumers.get(`${streamId}-audio`)?.close();
    this.consumers.delete(`${streamId}-video`);
    this.consumers.delete(`${streamId}-audio`);

    if (this.consumerTransport) {
      this.consumerTransport.close();
      this.consumerTransport = undefined;
    }
  }

  getByStreamId(streamId: string): Observable<HtmlDocumentExtended> {
    return this.http.get<any>(`${this.API}/${streamId}`).pipe(map((res) => res.Stream));
  }

  ngOnDestroy(): void {
    this.producers.forEach((p) => p.close());
    this.producers.clear();
    this.consumers.forEach((c) => c.close());
    this.consumers.clear();
    if (this.producerTransport) {
      this.producerTransport.close();
      this.producerTransport = undefined;
    }
    if (this.consumerTransport) {
      this.consumerTransport.close();
      this.consumerTransport = undefined;
    }
    if (this.socket) this.socket.disconnect();
  }
}
