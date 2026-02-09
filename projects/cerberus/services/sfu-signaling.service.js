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

  // -----------------------------------------------------
  // ENGINE.IO DEBUG
  // -----------------------------------------------------
  io.engine.on('connection_error', (err) => {
    console.log('ENGINE.IO CONNECTION ERROR:', err.code, err.message);
    console.log('Context:', err.context);
  });

  io.engine.on('connection', (rawSocket) => {
    console.log('ENGINE CONNECTION:', rawSocket.id, 'transport:', rawSocket.transport.name);

    rawSocket.on('close', (reason) => {
      console.log('ENGINE CLOSE:', rawSocket.id, 'reason:', reason);
    });

    rawSocket.on('error', (err) => {
      console.log('ENGINE ERROR:', rawSocket.id, err);
    });
  });

  // Log raw HTTP handshake
  server.on('request', (req) => {
    if (req.url.startsWith('/socket.io/')) {
      console.log('HTTP HANDSHAKE:', req.method, req.url);
    }
  });

  // -----------------------------------------------------
  // SOCKET.IO CONNECTION
  // -----------------------------------------------------
  io.on('connection', (socket) => {
    console.log('SOCKET.IO CONNECT:', socket.id);

    socket.conn.on('upgrade', () => {
      console.log('UPGRADE SUCCESS:', socket.id);
    });

    socket.conn.on('upgradeError', (err) => {
      console.log('UPGRADE ERROR:', err);
    });

    socket.on('disconnect', (reason) => {
      console.log('SOCKET DISCONNECT:', socket.id, 'reason:', reason);
      cleanupClient(socket.id);
    });

    // -----------------------------------------------------
    // SIGNALING API
    // -----------------------------------------------------

    // Router capabilities
    socket.on('getRouterRtpCapabilities', (data, callback) => {
      try {
        const router = getRouter();
        if (typeof callback === 'function') {
          callback(router.rtpCapabilities);
        } else {
          console.log('getRouterRtpCapabilities called without ack callback');
        }
      } catch (err) {
        console.error('getRouterRtpCapabilities error:', err);
        if (typeof callback === 'function') callback({ error: err.message });
      }
    });

    // Producer transport creation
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

        if (typeof callback === 'function') {
          callback({
            id: transport.id,
            iceParameters: transport.iceParameters,
            iceCandidates: transport.iceCandidates,
            dtlsParameters: transport.dtlsParameters,
          });
        } else {
          console.log('createProducerTransport called without ack callback');
        }
      } catch (err) {
        console.error('createProducerTransport error:', err);
        if (typeof callback === 'function') callback({ error: err.message });
      }
    });

    // Producer transport connect
    socket.on('connectProducerTransport', async ({ streamId, dtlsParameters } = {}, callback) => {
      try {
        const stream = streams.get(streamId);
        const transport = stream?.transports.get(socket.id);

        await transport.connect({ dtlsParameters });

        if (typeof callback === 'function') {
          callback({ success: true });
        } else {
          console.log('connectProducerTransport called without ack callback');
        }
      } catch (err) {
        console.error('connectProducerTransport error:', err);
        if (typeof callback === 'function') callback({ error: err.message });
      }
    });

    // Produce media
    socket.on('produce', async ({ streamId, kind, rtpParameters }, callback) => {
      console.log('PRODUCE REQUEST:', { streamId, kind, socketId: socket.id });

      try {
        const stream = streams.get(streamId);
        const transport = stream.transports.get(socket.id);

        const producer = await transport.produce({ kind, rtpParameters });

        console.log('PRODUCER STORED:', {
          streamId,
          kind,
          producerId: producer.id,
        });

        // store by kind
        stream.producers.set(kind, producer);

        socket.broadcast.emit('streamAvailable', { streamId });

        callback?.({ id: producer.id });
      } catch (err) {
        console.error('produce error:', err);
        callback?.({ error: err.message });
      }
    });

    // Consumer transport creation
    socket.on('createConsumerTransport', async ({ streamId } = {}, callback) => {
      try {
        if (!streams.has(streamId)) {
          if (typeof callback === 'function') callback({ error: 'Stream not found' });
          else console.log('createConsumerTransport: stream not found, no callback');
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

        if (typeof callback === 'function') {
          callback({
            id: transport.id,
            iceParameters: transport.iceParameters,
            iceCandidates: transport.iceCandidates,
            dtlsParameters: transport.dtlsParameters,
          });
        } else {
          console.log('createConsumerTransport called without ack callback');
        }
      } catch (err) {
        console.error('createConsumerTransport error:', err);
        if (typeof callback === 'function') callback({ error: err.message });
      }
    });

    // Consumer transport connect
    socket.on('connectConsumerTransport', async ({ streamId, dtlsParameters } = {}, callback) => {
      try {
        const stream = streams.get(streamId);
        const transport = stream?.transports.get(socket.id);

        await transport.connect({ dtlsParameters });

        if (typeof callback === 'function') {
          callback({ success: true });
        } else {
          console.log('connectConsumerTransport called without ack callback');
        }
      } catch (err) {
        console.error('connectConsumerTransport error:', err);
        if (typeof callback === 'function') callback({ error: err.message });
      }
    });

    // Consume media
    socket.on('consume', async ({ streamId, rtpCapabilities }, callback) => {
      console.log('CONSUME REQUEST:', { streamId, kind, socketId: socket.id });

      try {
        const stream = streams.get(streamId);
        console.log('STREAM ENTRY:', {
          exists: !!stream,
          streamId,
          producers: stream?.producers ? [...stream.producers.keys()] : null,
        });
        if (!stream || !stream.producerId) {
          if (typeof callback === 'function') callback({ error: 'Stream not available' });
          else console.log('consume: stream not available, no callback');
          return;
        }

        const transport = stream.transports.get(socket.id);
        const consumer = await transport.consume({
          producerId: stream.producerId,
          rtpCapabilities,
          paused: false,
        });

        stream.consumers.set(socket.id, consumer);

        if (typeof callback === 'function') {
          callback({
            id: consumer.id,
            producerId: stream.producerId,
            kind: consumer.kind,
            rtpParameters: consumer.rtpParameters,
          });
        } else {
          console.log('consume called without ack callback');
        }
      } catch (err) {
        console.error('consume error:', err);
        if (typeof callback === 'function') callback({ error: err.message });
      }
    });

    // Stop broadcast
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
      producers: new Map(), // kind -> producer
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

    const consumer = stream.consumers.get(socketId);
    if (consumer) {
      consumer.close();
      stream.consumers.delete(socketId);
    }

    if (stream.transports.size === 0) {
      streams.delete(streamId);
      io.emit('streamEnded', { streamId });
    }
  });
}

module.exports = { initializeSFUSignaling };
