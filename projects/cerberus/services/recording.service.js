const { spawn } = require('child_process');
const { getRouter } = require('./mediasoup.service');
const fs = require('fs');
const path = require('path');
const dgram = require('dgram');
const { v4: uuidv4 } = require('uuid');

const PUBLIC_STREAM_DIR = path.join(__dirname, '../public/stream');
const recordings = new Map();

if (!fs.existsSync(PUBLIC_STREAM_DIR)) {
  fs.mkdirSync(PUBLIC_STREAM_DIR, { recursive: true });
}

function getPort(start = 42000) {
  return new Promise((resolve) => {
    const tryPort = (port) => {
      const srv = dgram.createSocket('udp4');
      srv.once('error', () => {
        srv.close();
        tryPort(port + 2);
      });
      srv.bind(port, '127.0.0.1', () => {
        const chosen = srv.address().port;
        srv.close(() => resolve(chosen));
      });
    };
    tryPort(start + Math.floor(Math.random() * 1000) * 2);
  });
}

async function startRecording(streamId, stream) {
  console.log('startRecording() called:', streamId);

  const router = getRouter();
  const filename = `${uuidv4()}.webm`;
  const filePath = path.join(PUBLIC_STREAM_DIR, filename);
  const sdpPath = path.join(PUBLIC_STREAM_DIR, `${uuidv4()}.sdp`);

  const videoProducer = stream.producers.get('video');
  const audioProducer = stream.producers.get('audio');

  if (!videoProducer || !audioProducer) {
    console.error('Missing producers for recording');
    return null;
  }

  // Create plain transports
  const videoTransport = await router.createPlainTransport({
    listenIp: { ip: '127.0.0.1' },
    rtcpMux: true,
    comedia: false,
  });

  const audioTransport = await router.createPlainTransport({
    listenIp: { ip: '127.0.0.1' },
    rtcpMux: true,
    comedia: false,
  });

  // Create consumers (paused initially)
  const videoConsumer = await videoTransport.consume({
    producerId: videoProducer.id,
    rtpCapabilities: router.rtpCapabilities,
    paused: true,
  });

  const audioConsumer = await audioTransport.consume({
    producerId: audioProducer.id,
    rtpCapabilities: router.rtpCapabilities,
    paused: true,
  });

  // Allocate ports for ffmpeg
  const videoRtpPort = await getPort(42000);
  const audioRtpPort = await getPort(43000);

  await videoTransport.connect({ ip: '127.0.0.1', port: videoRtpPort });
  await audioTransport.connect({ ip: '127.0.0.1', port: audioRtpPort });

  console.log('startRecording() ports:', { videoRtpPort, audioRtpPort });

  const videoCodec = videoConsumer.rtpParameters.codecs[0];
  const audioCodec = audioConsumer.rtpParameters.codecs[0];

  // Build SDP
  const sdp = [
    'v=0',
    'o=- 0 0 IN IP4 127.0.0.1',
    's=mediasoup',
    'c=IN IP4 127.0.0.1',
    't=0 0',
    `m=video ${videoRtpPort} RTP/AVP ${videoCodec.payloadType}`,
    `a=rtpmap:${videoCodec.payloadType} VP8/${videoCodec.clockRate}`,
    'a=rtcp-mux',
    'a=sendonly',
    `m=audio ${audioRtpPort} RTP/AVP ${audioCodec.payloadType}`,
    `a=rtpmap:${audioCodec.payloadType} opus/${audioCodec.clockRate}/2`,
    'a=rtcp-mux',
    'a=sendonly',
    '',
  ].join('\r\n');

  fs.writeFileSync(sdpPath, sdp);
  console.log('SDP written to:', sdpPath);

  // Request a keyframe immediately
  console.log('Requesting keyframe...');
  videoProducer.requestKeyFrame();

  // Wait for first keyframe before starting ffmpeg
  await new Promise((resolve) => {
    const handler = (trace) => {
      if (trace.type === 'keyframe') {
        console.log('Received first keyframe — starting ffmpeg');
        videoProducer.removeListener('trace', handler);
        resolve();
      }
    };
    videoProducer.on('trace', handler);
  });

  // Resume consumers AFTER keyframe
  await videoConsumer.resume();
  await audioConsumer.resume();

  // Start ffmpeg
  const ffmpeg = spawn('ffmpeg', [
    '-loglevel', 'info',
    '-y',
    '-protocol_whitelist', 'file,udp,rtp',
    '-f', 'sdp',
    '-i', sdpPath,
    '-analyzeduration', '10000000',
    '-probesize', '10000000',
    '-c:v', 'copy',
    '-c:a', 'libopus',
    filePath,
  ]);

  ffmpeg.stdout.on('data', (d) => console.log('ffmpeg stdout:', d.toString()));
  ffmpeg.stderr.on('data', (d) => console.log('ffmpeg stderr:', d.toString()));
  ffmpeg.on('close', (code) => {
    console.log('ffmpeg closed, code:', code);
    try { fs.unlinkSync(sdpPath); } catch {}
  });

  recordings.set(streamId, {
    ffmpeg,
    filename,
    sdpPath,
    videoTransport,
    audioTransport,
    videoConsumer,
    audioConsumer,
  });

  console.log('Recording started:', { streamId, filename });
  return filename;
}

async function stopRecording(streamId) {
  console.log('stopRecording() called:', streamId);

  const rec = recordings.get(streamId);
  if (!rec) return null;

  try { rec.videoConsumer?.close(); } catch {}
  try { rec.audioConsumer?.close(); } catch {}
  try { rec.videoTransport?.close(); } catch {}
  try { rec.audioTransport?.close(); } catch {}

  try { rec.ffmpeg.stdin?.end(); } catch {}
  try { rec.ffmpeg.kill('SIGTERM'); } catch {}

  recordings.delete(streamId);

  console.log('stopRecording() done:', rec.filename);
  return rec.filename;
}

module.exports = { startRecording, stopRecording };
