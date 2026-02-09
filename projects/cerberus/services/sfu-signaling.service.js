const socketIO = require('socket.io');
const { getRouter } = require('./mediasoup.service');

const streams = new Map();
let io;

function initializeSFUSignaling(server) {
  io = socketIO(server, {
    path: '/socket.io/',
    transports: ['websocket'],
    allowEIO3: true,
    pingTimeout: 30000,
    pingInterval: 25000,
    cors: {
      origin: (origin, callback) => {
        const allowed = [
          'https://pangeneses.com',
          'https://www.pangeneses.com',
          'https://reddragonsociety.com',
          'https://www.reddragonsociety.com',
          'https://admin.reddragonsociety.com',
          'https://houseofreddragon.com',
          'https://www.houseofreddragon.com',
          'https://baphomet.houseofreddragon.com',
        ];

        if (!origin || allowed.includes(origin)) {
          callback(null, true);
        } else {
          console.log('❌ Blocked WebSocket origin:', origin);
          callback('Origin not allowed', false);
        }
      },
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    console.log('SOCKET.IO CONNECT:', socket.id);

    socket.on('disconnect', (reason) => {
      console.log('SOCKET DISCONNECT:', socket.id, 'reason:', reason);
      cleanupClient(socket.id);
    });

    // -----------------------------------------------------
    // ROUTER CAPABILITIES
    // -----------------------------------------------------
    socket.on('getRouterRtpCapabilities', (data, callback) => {
      try {
        const router = getRouter();
        callback?.(router.rtpCapabilities);
      } catch (err) {
        callback?.({ error: err.message });
      }
    });

    // -----------------------------------------------------
    // PRODUCER TRANSPORT
    // -----------------------------------------------------
    socket.on('createProducerTransport', async ({ streamId } = {}, callback) => {
      try {
        const router = getRouter();
        const transport = await router.createWebRtcTransport({
          listenIps: [{ ip: '0.0.0.0', announcedIp: 'YOUR_PUBLIC_IP' }],
          enableUdp: true,
          enableTcp: true,
          preferUdp: true,
        });

        ensureStream(streamId).transports.set(socket.id, transport);

        callback?.({
          id: transport.id,
          iceParameters: transport.iceParameters,
          iceCandidates: transport.iceCandidates,
          dtlsParameters: transport.dtlsParameters,
        });
      } catch (err) {
        callback?.({ error: err.message });
      }
    });

    socket.on('connectProducerTransport', async ({ streamId, dtlsParameters } = {}, callback) => {
      try {
        const stream = streams.get(streamId);
        const transport = stream?.transports.get(socket.id);

        await transport.connect({ dtlsParameters });
        callback?.({ success: true });
      } catch (err) {
        callback?.({ error: err.message });
      }
    });

    // -----------------------------------------------------
    // PRODUCE MEDIA
    // -----------------------------------------------------
    socket.on('produce', async ({ streamId, kind, rtpParameters }, callback) => {
      console.log('PRODUCE REQUEST:', { streamId, kind, socketId: socket.id });

      try {
        const stream = streams.get(streamId);
        const transport = stream.transports.get(socket.id);

        const producer = await transport.produce({ kind, rtpParameters });

        stream.producers.set(kind, producer);

        console.log('PRODUCER STORED:', {
          streamId,
          kind,
          producerId: producer.id,
        });

        socket.broadcast.emit('streamAvailable', { streamId });

        callback?.({ id: producer.id });
      } catch (err) {
        console.error('produce error:', err);
        callback?.({ error: err.message });
      }
    });

    // -----------------------------------------------------
    // CONSUMER TRANSPORT
    // -----------------------------------------------------
    socket.on('createConsumerTransport', async ({ streamId } = {}, callback) => {
      try {
        if (!streams.has(streamId)) {
          callback?.({ error: 'Stream not found' });
          return;
        }

        const router = getRouter();
        const transport = await router.createWebRtcTransport({
          listenIps: [{ ip: '0.0.0.0', announcedIp: 'YOUR_PUBLIC_IP' }],
          enableUdp: true,
          enableTcp: true,
          preferUdp: true,
        });

        streams.get(streamId).transports.set(socket.id, transport);

        callback?.({
          id: transport.id,
          iceParameters: transport.iceParameters,
          iceCandidates: transport.iceCandidates,
          dtlsParameters: transport.dtlsParameters,
        });
      } catch (err) {
        callback?.({ error: err.message });
      }
    });

    socket.on('connectConsumerTransport', async ({ streamId, dtlsParameters } = {}, callback) => {
      try {
        const stream = streams.get(streamId);
        const transport = stream?.transports.get(socket.id);

        await transport.connect({ dtlsParameters });
        callback?.({ success: true });
      } catch (err) {
        callback?.({ error: err.message });
      }
    });

    // -----------------------------------------------------
    // CONSUME MEDIA (FIXED)
    // -----------------------------------------------------
    socket.on('consume', async ({ streamId, kind, rtpCapabilities }, callback) => {
      console.log('CONSUME REQUEST:', { streamId, kind, socketId: socket.id });

      try {
        const stream = streams.get(streamId);

        console.log('STREAM ENTRY:', {
          exists: !!stream,
          streamId,
          producers: stream?.producers ? [...stream.producers.keys()] : null,
        });

        if (!stream) {
          callback?.({ error: 'Stream not available' });
          return;
        }

        const producer = stream.producers.get(kind);
        if (!producer) {
          callback?.({ error: `No ${kind} producer` });
          return;
        }

        const transport = stream.transports.get(socket.id);

        const consumer = await transport.consume({
          producerId: producer.id,
          rtpCapabilities,
          paused: false,
        });

        stream.consumers.set(`${socket.id}-${kind}`, consumer);

        callback?.({
          id: consumer.id,
          producerId: producer.id,
          kind: consumer.kind,
          rtpParameters: consumer.rtpParameters,
        });
      } catch (err) {
        console.error('consume error:', err);
        callback?.({ error: err.message });
      }
    });

    // -----------------------------------------------------
    // STOP BROADCAST
    // -----------------------------------------------------
    socket.on('stopBroadcast', ({ streamId }) => {
      const stream = streams.get(streamId);
      if (!stream) return;

      stream.transports.forEach((t) => t.close());
      streams.delete(streamId);

      io.emit('streamEnded', { streamId });
      console.log(`Stream ended: ${streamId}`);
    });
  });

  return io;
}

// -----------------------------------------------------
// HELPERS
// -----------------------------------------------------
function ensureStream(streamId) {
  console.log('ENSURE STREAM:', streamId);

  if (!streams.has(streamId)) {
    streams.set(streamId, {
      producers: new Map(), // video, audio
      transports: new Map(),
      consumers: new Map(),
    });
  }
  return streams.get(streamId);
}

function cleanupClient(socketId) {
  streams.forEach((stream, streamId) => {
    const transport = stream.transports.get(socketId);
    if (transport) {
      transport.close();
      stream.transports.delete(socketId);
    }

    [...stream.consumers.keys()]
      .filter((key) => key.startsWith(socketId))
      .forEach((key) => {
        stream.consumers.get(key)?.close();
        stream.consumers.delete(key);
      });

    if (stream.transports.size === 0) {
      streams.delete(streamId);
      io.emit('streamEnded', { streamId });
    }
  });
}

module.exports = { initializeSFUSignaling };
