const { spawn } = require('child_process');
const { getRouter } = require('./mediasoup.service');

const fs = require('fs');
const path = require('path');

const net = require('net');

const { v4: uuidv4 } = require('uuid');

const PUBLIC_STREAM_DIR = path.join(__dirname, '../public/stream');
const recordings = new Map();

function getPort(start = 42000) {
  return new Promise((resolve, reject) => {
    const tryPort = (port) => {
      const srv = require('dgram').createSocket('udp4');
      srv.bind(port, '127.0.0.1', () => {
        srv.close(() => resolve(port));
      });
      srv.on('error', () => tryPort(port + 2));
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

  const videoTransport = await router.createPlainTransport({
    listenIp: { ip: '127.0.0.1' },
    rtcpMux: true, // ← single port for RTP+RTCP
    comedia: false,
  });

  const audioTransport = await router.createPlainTransport({
    listenIp: { ip: '127.0.0.1' },
    rtcpMux: true,
    comedia: false,
  });

  const videoConsumer = await videoTransport.consume({
    producerId: videoProducer.id,
    rtpCapabilities: router.rtpCapabilities,
    paused: false,
  });

  const audioConsumer = await audioTransport.consume({
    producerId: audioProducer.id,
    rtpCapabilities: router.rtpCapabilities,
    paused: false,
  });

  const videoRtpPort = await getPort(42000);
  const audioRtpPort = await getPort(43000);

  await videoTransport.connect({ ip: '127.0.0.1', port: videoRtpPort });
  await audioTransport.connect({ ip: '127.0.0.1', port: audioRtpPort });

  console.log('startRecording() ports:', {
    videoRtpPort,
    audioRtpPort,
  });

  const videoCodec = videoConsumer.rtpParameters.codecs[0];
  const audioCodec = audioConsumer.rtpParameters.codecs[0];

  videoConsumer.requestKeyFrame();

  const sdp = [
    'v=0',
    'o=- 0 0 IN IP4 127.0.0.1',
    's=mediasoup',
    'c=IN IP4 127.0.0.1',
    't=0 0',
    `m=video ${videoRtpPort} RTP/AVP ${videoCodec.payloadType}`,
    `a=rtpmap:${videoCodec.payloadType} VP8/${videoCodec.clockRate}`,
    `a=rtcp-mux`,
    `m=audio ${audioRtpPort} RTP/AVP ${audioCodec.payloadType}`,
    `a=rtpmap:${audioCodec.payloadType} opus/${audioCodec.clockRate}/2`,
    `a=rtcp-mux`,
    '',
  ].join('\r\n');

  fs.writeFileSync(sdpPath, sdp);
  console.log('SDP written to:', sdpPath);

  const ffmpeg = spawn('ffmpeg', [
    '-y',
    '-protocol_whitelist',
    'file,udp,rtp',
    '-probesize',
    '10000000',
    '-analyzeduration',
    '5000000',
    '-max_delay',
    '500000',
    '-i',
    sdpPath,
    '-c:v',
    'copy',
    '-c:a',
    'libopus',
    filePath,
  ]);

  ffmpeg.stdout.on('data', (d) => console.log('ffmpeg stdout:', d.toString()));
  ffmpeg.stderr.on('data', (d) => console.log('ffmpeg stderr:', d.toString()));
  ffmpeg.on('close', (code) => {
    console.log('ffmpeg closed, code:', code);
    try {
      fs.unlinkSync(sdpPath);
    } catch {}
  });
  ffmpeg.on('error', (err) => console.error('ffmpeg spawn error:', err));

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
  if (!rec) {
    console.log('stopRecording() no recording found for:', streamId);
    return null;
  }

  rec.ffmpeg.stdin?.end();
  rec.ffmpeg.kill('SIGTERM');

  rec.videoConsumer?.close();
  rec.audioConsumer?.close();
  rec.videoTransport?.close();
  rec.audioTransport?.close();

  recordings.delete(streamId);

  console.log('stopRecording() done:', rec.filename);
  return rec.filename;
}

function requestKeyFrame(streamId) {
  const rec = recordings.get(streamId);
  if (rec?.videoConsumer) {
    rec.videoConsumer.requestKeyFrame();
  }
}

module.exports = { startRecording, stopRecording, requestKeyFrame };
