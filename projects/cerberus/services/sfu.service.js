const mediasoup = require('mediasoup');

let worker;
let router;

async function initializeMediasoup() {
  try {
    // Create a worker
    worker = await mediasoup.createWorker({
      logLevel: 'warn',
      rtcMinPort: 10000,
      rtcMaxPort: 10100,
    });

    console.log('Mediasoup worker created [pid:%d]', worker.pid);

    worker.on('died', () => {
      console.error('Mediasoup worker died, exiting in 2 seconds... [pid:%d]', worker.pid);
      setTimeout(() => process.exit(1), 2000);
    });

    // Create a router
    router = await worker.createRouter({
      mediaCodecs: [
        {
          kind: 'audio',
          mimeType: 'audio/opus',
          clockRate: 48000,
          channels: 2,
        },
        {
          kind: 'video',
          mimeType: 'video/VP8',
          clockRate: 90000,
          parameters: {
            'x-google-start-bitrate': 1000,
          },
        },
      ],
    });

    console.log('Mediasoup router created');
  } catch (error) {
    console.error('Failed to initialize mediasoup:', error);
    throw error;
  }
}

function getRouter() {
  if (!router) {
    throw new Error('Router not initialized. Call initializeMediasoup() first.');
  }
  return router;
}

function getWorker() {
  if (!worker) {
    throw new Error('Worker not initialized. Call initializeMediasoup() first.');
  }
  return worker;
}

module.exports = {
  initializeMediasoup,
  getRouter,
  getWorker,
};