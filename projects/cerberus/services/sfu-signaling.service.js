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
    socket.on('getRouterRtpCapabilities', (callback) => {
      const router = getRouter();
      callback(router.rtpCapabilities);
    });

    // Producer transport creation
    socket.on('createProducerTransport', async ({ streamId }, callback) => {
      try {
        const router = getRouter();
        const transport = await router.createWebRtcTransport({
          listenIps: [{ ip: '0.0.0.0', announcedIp: 'YOUR_PUBLIC_IP' }],
          enableUdp: true,
          enableTcp: true,
          preferUdp: true,
        });

        ensureStream(streamId).transports.set(socket.id, transport);

        callback({
          id: transport.id,
          iceParameters: transport.iceParameters,
          iceCandidates: transport.iceCandidates,
          dtlsParameters: transport.dtlsParameters,
        });
      } catch (err) {
        console.error('createProducerTransport error:', err);
        callback({ error: err.message });
      }
    });

    // Producer transport connect
    socket.on('connectProducerTransport', async ({ streamId, dtlsParameters }, callback) => {
      try {
        const transport = streams.get(streamId).transports.get(socket.id);
        await transport.connect({ dtlsParameters });
        callback({ success: true });
      } catch (err) {
        console.error('connectProducerTransport error:', err);
        callback({ error: err.message });
      }
    });

    // Produce media
    socket.on('produce', async ({ streamId, kind, rtpParameters }, callback) => {
      try {
        const stream = streams.get(streamId);
        const transport = stream.transports.get(socket.id);

        const producer = await transport.produce({ kind, rtpParameters });
        stream.producerId = producer.id;

        socket.broadcast.emit('streamAvailable', { streamId });

        callback({ id: producer.id });
      } catch (err) {
        console.error('produce error:', err);
        callback({ error: err.message });
      }
    });

    // Consumer transport creation
    socket.on('createConsumerTransport', async ({ streamId }, callback) => {
      try {
        if (!streams.has(streamId)) return callback({ error: 'Stream not found' });

        const router = getRouter();
        const transport = await router.createWebRtcTransport({
          listenIps: [{ ip: '0.0.0.0', announcedIp: 'YOUR_PUBLIC_IP' }],
          enableUdp: true,
          enableTcp: true,
          preferUdp: true,
        });

        streams.get(streamId).transports.set(socket.id, transport);

        callback({
          id: transport.id,
          iceParameters: transport.iceParameters,
          iceCandidates: transport.iceCandidates,
          dtlsParameters: transport.dtlsParameters,
        });
      } catch (err) {
        console.error('createConsumerTransport error:', err);
        callback({ error: err.message });
      }
    });

    // Consumer transport connect
    socket.on('connectConsumerTransport', async ({ streamId, dtlsParameters }, callback) => {
      try {
        const transport = streams.get(streamId).transports.get(socket.id);
        await transport.connect({ dtlsParameters });
        callback({ success: true });
      } catch (err) {
        console.error('connectConsumerTransport error:', err);
        callback({ error: err.message });
      }
    });

    // Consume media
    socket.on('consume', async ({ streamId, rtpCapabilities }, callback) => {
      try {
        const stream = streams.get(streamId);
        if (!stream || !stream.producerId) return callback({ error: 'Stream not available' });

        const transport = stream.transports.get(socket.id);
        const consumer = await transport.consume({
          producerId: stream.producerId,
          rtpCapabilities,
          paused: false,
        });

        stream.consumers.set(socket.id, consumer);

        callback({
          id: consumer.id,
          producerId: stream.producerId,
          kind: consumer.kind,
          rtpParameters: consumer.rtpParameters,
        });
      } catch (err) {
        console.error('consume error:', err);
        callback({ error: err.message });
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
  if (!streams.has(streamId)) {
    streams.set(streamId, {
      producerId: null,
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
