const mediasoup = require('mediasoup');

let worker;
let router;

async function initializeMediasoup() {
  console.log('initializeMediasoup() called');

  try {
    worker = await mediasoup.createWorker({
      logLevel: 'warn',
      rtcMinPort: 40000,
      rtcMaxPort: 41000,
    });

    console.log('Mediasoup worker created', { pid: worker.pid });

    worker.on('died', () => {
      console.error('Mediasoup worker died', { pid: worker.pid });
      setTimeout(() => process.exit(1), 2000);
    });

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
    console.error('initializeMediasoup() failed', error);
    throw error;
  }
}

function getRouter() {
  console.log('getRouter() called');

  if (!router) {
    console.error('getRouter() router not initialized');
    throw new Error('Router not initialized. Call initializeMediasoup() first.');
  }

  return router;
}

function getWorker() {
  console.log('getWorker() called');

  if (!worker) {
    console.error('getWorker() worker not initialized');
    throw new Error('Worker not initialized. Call initializeMediasoup() first.');
  }

  return worker;
}

module.exports = {
  initializeMediasoup,
  getRouter,
  getWorker,
};
