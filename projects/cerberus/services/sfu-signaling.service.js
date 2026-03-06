const socketIO = require('socket.io');
const { getRouter } = require('./mediasoup.service');

const axios = require('axios');

const { startRecording, stopRecording } = require('./recording.service');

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
          console.log('WebSocket origin allowed:', origin);
          callback(null, true);
        } else {
          console.log('WebSocket origin blocked:', origin);
          callback('Origin not allowed', false);
        }
      },
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    socket.on('disconnect', (reason) => {
      console.log('Client disconnected:', socket.id, 'reason:', reason);
      cleanupClient(socket.id);
    });

    socket.on('getRouterRtpCapabilities', (data, callback) => {
      try {
        const router = getRouter();
        callback?.(router.rtpCapabilities);
      } catch (err) {
        console.error('getRouterRtpCapabilities error:', err);
        callback?.({ error: err.message });
      }
    });

    socket.on('createProducerTransport', async ({ streamId } = {}, callback) => {
      try {
        const router = getRouter();
        const transport = await router.createWebRtcTransport({
          listenIps: [
            { ip: '0.0.0.0', announcedIp: '192.168.1.65' },
            { ip: '0.0.0.0', announcedIp: '66.183.153.24' },
          ],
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
        console.error('createProducerTransport error:', err);
        callback?.({ error: err.message });
      }
    });

    socket.on('connectProducerTransport', async (data, callback) => {
      const { streamId, dtlsParameters } = data;

      try {
        const stream = ensureStream(streamId);
        const transport = stream?.transports.get(socket.id);

        await transport.connect({ dtlsParameters });

        callback({ success: true });
      } catch (err) {
        console.error('connectProducerTransport error:', err);
        callback({ error: err.message });
      }
    });

    socket.on('produce', async ({ streamId, kind, rtpParameters }, callback) => {
      try {
        const stream = ensureStream(streamId);
        const transport = stream.transports.get(socket.id);

        const producer = await transport.produce({ kind, rtpParameters });
        producer.on('score', (score) => {
          console.log('SERVER PRODUCER SCORE', score);
        });

        producer.on('trace', (trace) => {
          console.log('SERVER PRODUCER TRACE', trace);
        });

        stream.producers.set(kind, producer);

        socket.broadcast.emit('streamAvailable', { streamId });

        stream.producers.set(kind, producer);

        if (stream.producers.has('video') && stream.producers.has('audio')) {
          startRecording(streamId, stream)
            .then((filename) => {
              stream.recordingFilename = filename;
              setTimeout(() => {
                const videoProducer = stream.producers.get('video');
                if (videoProducer) {
                  videoProducer.requestKeyFrame();
                }
              }, 500);
            })
            .catch((err) => {
              console.error('Failed to start recording:', err);
            });
        }

        callback?.({ id: producer.id });
      } catch (err) {
        console.error('produce error:', err);
        callback?.({ error: err.message });
      }
    });

    socket.on('createConsumerTransport', async ({ streamId } = {}, callback) => {
      try {
        if (!streams.has(streamId)) {
          console.log('Stream not found for consumer transport:', streamId);
          callback?.({ error: 'Stream not found' });
          return;
        }

        const router = getRouter();
        const transport = await router.createWebRtcTransport({
          listenIps: [
            { ip: '0.0.0.0', announcedIp: '192.168.1.65' },
            { ip: '0.0.0.0', announcedIp: '66.183.153.24' },
          ],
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
        console.error('createConsumerTransport error:', err);
        callback?.({ error: err.message });
      }
    });

    socket.on('connectConsumerTransport', async ({ streamId, dtlsParameters } = {}, callback) => {
      try {
        const stream = ensureStream(streamId);
        const transport = stream?.transports.get(socket.id);

        await transport.connect({ dtlsParameters });

        callback?.({ success: true });
      } catch (err) {
        console.error('connectConsumerTransport error:', err);
        callback?.({ error: err.message });
      }
    });

    socket.on('consume', async ({ streamId, kind, rtpCapabilities }, callback) => {
      try {
        const stream = ensureStream(streamId);

        if (!stream) {
          callback?.({ error: 'Stream not available' });
          return;
        }

        const producer = stream.producers.get(kind);
        if (!producer) {
          console.log('No producer found for kind:', kind);
          callback?.({ error: `No ${kind} producer` });
          return;
        }

        const transport = stream.transports.get(socket.id);

        const consumer = await transport.consume({
          producerId: producer.id,
          rtpCapabilities,
          paused: false,
        });

        if (consumer.kind === 'video') {
          consumer.requestKeyFrame();
        }

        await consumer.resume();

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

    socket.on('stopBroadcast', async ({ streamId }) => {
      const stream = ensureStream(streamId);
      if (!stream) return;

      const filename = await stopRecording(streamId);

      stream.transports.forEach((t) => t.close());
      streams.delete(streamId);

      io.emit('streamEnded', { streamId });

      if (filename) {
        try {
          const { data } = await axios.get(`http://127.0.0.1:50002/api/internal/${streamId}`);

          const dbOrigin = data.dbOrigin;

          await axios.post(
            'http://127.0.0.1:50002/api/v1/stream/archive',
            { mediasoupStreamId: streamId, filename },
            {
              headers: {
                'x-internal-secret': process.env.INTERNAL_SECRET,
                'x-db-origin': dbOrigin,
              },
            },
          );
        } catch (err) {
          console.error('Failed to save archive to DB:', err.message);
        }
      }
    });
  });

  return io;
}

function ensureStream(streamId) {
  if (!streams.has(streamId)) {
    streams.set(streamId, {
      producers: new Map(),
      transports: new Map(),
      consumers: new Map(),
    });
  }

  return streams.get(streamId);
}

async function cleanupClient(socketId) {
  for (const [streamId, stream] of streams.entries()) {
    const transport = stream.transports.get(socketId);

    if (transport) {
      transport.close();
      stream.transports.delete(socketId);

      const filename = await stopRecording(streamId);
      if (filename) {
        try {
          const { data } = await axios.get(`http://127.0.0.1:50002/api/internal/${streamId}`);

          const dbOrigin = data.dbOrigin;

          await axios.post(
            'http://127.0.0.1:50002/api/v1/stream/archive',
            { mediasoupStreamId: streamId, filename },
            {
              headers: {
                'x-internal-secret': process.env.INTERNAL_SECRET,
                'x-db-origin': dbOrigin,
              },
            },
          );
        } catch (err) {
          console.log('Archive error status:', err.response?.status);
          console.log('Archive error data:', JSON.stringify(err.response?.data));
          console.log('Archive error message:', err.message);
          console.error('cleanupClient() failed to save archive:', err.message);
        }
      }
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
  }
}

module.exports = { initializeSFUSignaling };
