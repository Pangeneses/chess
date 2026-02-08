const socketIO = require('socket.io');
const { getRouter } = require('./mediasoup.service');

let io;

const streams = new Map();

function initializeSFUSignaling(server) {
  io.engine.on('connection_error', (err) => {
    console.log('ENGINE.IO CONNECTION ERROR:', err.code, err.message);
    console.log('Error context:', err.context);
  });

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
    });
  });

  server.on('request', (req, res) => {
    if (req.url.startsWith('/socket.io/')) {
      console.log('HTTP HANDSHAKE:', req.method, req.url);
    }
  });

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
    console.log('Client connected:', socket.id);

    // Get router capabilities
    socket.on('getRouterRtpCapabilities', (callback) => {
      const router = getRouter();
      callback(router.rtpCapabilities);
    });

    // Broadcaster: Create WebRTC transport for sending
    socket.on('createProducerTransport', async ({ streamId }, callback) => {
      try {
        const router = getRouter();
        const transport = await router.createWebRtcTransport({
          listenIps: [
            {
              ip: '0.0.0.0',
              announcedIp: 'YOUR_PUBLIC_IP', // Replace with your server's public IP
            },
          ],
          enableUdp: true,
          enableTcp: true,
          preferUdp: true,
        });

        if (!streams.has(streamId)) {
          streams.set(streamId, {
            producerId: null,
            transports: new Map(),
            consumers: new Map(),
          });
        }

        streams.get(streamId).transports.set(socket.id, transport);

        callback({
          id: transport.id,
          iceParameters: transport.iceParameters,
          iceCandidates: transport.iceCandidates,
          dtlsParameters: transport.dtlsParameters,
        });
      } catch (error) {
        console.error('createProducerTransport error:', error);
        callback({ error: error.message });
      }
    });

    // Broadcaster: Connect transport
    socket.on('connectProducerTransport', async ({ streamId, dtlsParameters }, callback) => {
      try {
        const stream = streams.get(streamId);
        const transport = stream.transports.get(socket.id);
        await transport.connect({ dtlsParameters });
        callback({ success: true });
      } catch (error) {
        console.error('connectProducerTransport error:', error);
        callback({ error: error.message });
      }
    });

    // Broadcaster: Start producing media
    socket.on('produce', async ({ streamId, kind, rtpParameters }, callback) => {
      try {
        const stream = streams.get(streamId);
        const transport = stream.transports.get(socket.id);

        const producer = await transport.produce({
          kind,
          rtpParameters,
        });

        stream.producerId = producer.id;

        // Notify all viewers that stream is live
        socket.broadcast.emit('streamAvailable', { streamId });

        callback({ id: producer.id });
      } catch (error) {
        console.error('produce error:', error);
        callback({ error: error.message });
      }
    });

    // Viewer: Create WebRTC transport for receiving
    socket.on('createConsumerTransport', async ({ streamId }, callback) => {
      try {
        const router = getRouter();
        const transport = await router.createWebRtcTransport({
          listenIps: [
            {
              ip: '0.0.0.0',
              announcedIp: 'YOUR_PUBLIC_IP', // Replace with your server's public IP
            },
          ],
          enableUdp: true,
          enableTcp: true,
          preferUdp: true,
        });

        if (!streams.has(streamId)) {
          callback({ error: 'Stream not found' });
          return;
        }

        streams.get(streamId).transports.set(socket.id, transport);

        callback({
          id: transport.id,
          iceParameters: transport.iceParameters,
          iceCandidates: transport.iceCandidates,
          dtlsParameters: transport.dtlsParameters,
        });
      } catch (error) {
        console.error('createConsumerTransport error:', error);
        callback({ error: error.message });
      }
    });

    // Viewer: Connect transport
    socket.on('connectConsumerTransport', async ({ streamId, dtlsParameters }, callback) => {
      try {
        const stream = streams.get(streamId);
        const transport = stream.transports.get(socket.id);
        await transport.connect({ dtlsParameters });
        callback({ success: true });
      } catch (error) {
        console.error('connectConsumerTransport error:', error);
        callback({ error: error.message });
      }
    });

    // Viewer: Start consuming media
    socket.on('consume', async ({ streamId, rtpCapabilities }, callback) => {
      try {
        const router = getRouter();
        const stream = streams.get(streamId);

        if (!stream || !stream.producerId) {
          callback({ error: 'Stream not available' });
          return;
        }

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
      } catch (error) {
        console.error('consume error:', error);
        callback({ error: error.message });
      }
    });

    // Stop broadcast
    socket.on('stopBroadcast', ({ streamId }) => {
      const stream = streams.get(streamId);
      if (stream) {
        // Close all transports
        stream.transports.forEach((transport) => transport.close());
        streams.delete(streamId);

        // Notify viewers
        io.emit('streamEnded', { streamId });
        console.log(`Stream ended: ${streamId}`);
      }
    });

    // Cleanup on disconnect
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);

      // Check if broadcaster and cleanup
      streams.forEach((stream, streamId) => {
        const transport = stream.transports.get(socket.id);
        if (transport) {
          transport.close();
          stream.transports.delete(socket.id);
        }

        const consumer = stream.consumers.get(socket.id);
        if (consumer) {
          consumer.close();
          stream.consumers.delete(socket.id);
        }

        // If no more transports, stream is dead
        if (stream.transports.size === 0) {
          streams.delete(streamId);
          io.emit('streamEnded', { streamId });
        }
      });
    });
  });

  return io;
}

module.exports = { initializeSFUSignaling };
