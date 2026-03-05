const { spawn } = require('child_process');
const { getRouter } = require('./mediasoup.service');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const PUBLIC_STREAM_DIR = path.join(__dirname, '../public/stream');
const recordings = new Map();

async function startRecording(streamId, stream) {
  console.log('startRecording() called:', streamId);

  const router = getRouter();
  const filename = `${uuidv4()}.mp4`;
  const filePath = path.join(PUBLIC_STREAM_DIR, filename);
  const sdpPath = path.join(PUBLIC_STREAM_DIR, `${uuidv4()}.sdp`);

  const videoProducer = stream.producers.get('video');
  const audioProducer = stream.producers.get('audio');

  const videoTransport = await router.createPlainTransport({
    listenIp: { ip: '127.0.0.1' },
    rtcpMux: false,
    comedia: true,
  });

  const audioTransport = await router.createPlainTransport({
    listenIp: { ip: '127.0.0.1' },
    rtcpMux: false,
    comedia: true,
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

  const videoPort = videoTransport.tuple.localPort;
  const videoRtcpPort = videoTransport.rtcpTuple.localPort;
  const audioPort = audioTransport.tuple.localPort;
  const audioRtcpPort = audioTransport.rtcpTuple.localPort;

  console.log('startRecording() ports:', { videoPort, videoRtcpPort, audioPort, audioRtcpPort });

  const videoCodec = videoConsumer.rtpParameters.codecs[0];
  const audioCodec = audioConsumer.rtpParameters.codecs[0];

  const sdp = [
    'v=0',
    'o=- 0 0 IN IP4 127.0.0.1',
    's=mediasoup',
    'c=IN IP4 127.0.0.1',
    't=0 0',
    `m=video ${videoPort} RTP/AVP ${videoCodec.payloadType}`,
    `a=rtpmap:${videoCodec.payloadType} VP8/${videoCodec.clockRate}`,
    `a=rtcp:${videoRtcpPort}`,
    `m=audio ${audioPort} RTP/AVP ${audioCodec.payloadType}`,
    `a=rtpmap:${audioCodec.payloadType} opus/${audioCodec.clockRate}/2`,
    `a=rtcp:${audioRtcpPort}`,
    '',
  ].join('\r\n');

  fs.writeFileSync(sdpPath, sdp);
  console.log('SDP written to:', sdpPath);

  const ffmpeg = spawn('ffmpeg', [
    '-y',
    '-protocol_whitelist', 'file,udp,rtp',
    '-i', sdpPath,
    '-c:v', 'copy',
    '-c:a', 'aac',
    '-movflags', '+faststart',
    filePath,
  ]);

  ffmpeg.stdout.on('data', (d) => console.log('ffmpeg stdout:', d.toString()));
  ffmpeg.stderr.on('data', (d) => console.log('ffmpeg stderr:', d.toString()));
  ffmpeg.on('close', (code) => {
    console.log('ffmpeg closed, code:', code);
    try { fs.unlinkSync(sdpPath); } catch {}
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

module.exports = { startRecording, stopRecording };