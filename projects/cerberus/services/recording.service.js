const { spawn } = require('child_process');
const { getRouter } = require('./mediasoup.service');

const path = require('path');

const { v4: uuidv4 } = require('uuid');

const PUBLIC_STREAM_DIR = path.join(__dirname, '../public/stream');

const recordings = new Map();

async function startRecording(streamId, stream) {
  console.log('startRecording() called:', streamId);

  const router = getRouter();
  const filename = `${uuidv4()}.mp4`;
  const filePath = path.join(PUBLIC_STREAM_DIR, filename);

  const videoTransport = await router.createPlainTransport({
    listenIp: { ip: '127.0.0.1' },
    rtcpMux: false,
    comedia: false,
  });

  const audioTransport = await router.createPlainTransport({
    listenIp: { ip: '127.0.0.1' },
    rtcpMux: false,
    comedia: false,
  });

  const videoProducer = stream.producers.get('video');
  const audioProducer = stream.producers.get('audio');

  let videoConsumer = null;
  let audioConsumer = null;

  const ffmpegArgs = ['-y'];

  if (videoProducer) {
    videoConsumer = await videoTransport.consume({
      producerId: videoProducer.id,
      rtpCapabilities: router.rtpCapabilities,
      paused: false,
    });

    await videoTransport.connect({
      ip: '127.0.0.1',
      port: videoConsumer.rtpParameters.encodings[0].ssrc,
    });

    const videoPort = videoTransport.tuple.localPort;
    const videoRtcpPort = videoTransport.rtcpTuple.localPort;

    ffmpegArgs.push(
      '-protocol_whitelist', 'pipe,udp,rtp',
      '-f', 'sdp',
      '-i', buildSDP('video', videoPort, videoRtcpPort, videoConsumer.rtpParameters),
    );
  }

  if (audioProducer) {
    audioConsumer = await audioTransport.consume({
      producerId: audioProducer.id,
      rtpCapabilities: router.rtpCapabilities,
      paused: false,
    });

    await audioTransport.connect({
      ip: '127.0.0.1',
      port: audioConsumer.rtpParameters.encodings[0].ssrc,
    });

    const audioPort = audioTransport.tuple.localPort;
    const audioRtcpPort = audioTransport.rtcpTuple.localPort;

    ffmpegArgs.push(
      '-protocol_whitelist', 'pipe,udp,rtp',
      '-f', 'sdp',
      '-i', buildSDP('audio', audioPort, audioRtcpPort, audioConsumer.rtpParameters),
    );
  }

  ffmpegArgs.push(
    '-c:v', 'copy',
    '-c:a', 'aac',
    '-movflags', '+faststart',
    filePath,
  );

  const ffmpeg = spawn('ffmpeg', ffmpegArgs);

  ffmpeg.stdout.on('data', (d) => console.log('ffmpeg stdout:', d.toString()));
  ffmpeg.stderr.on('data', (d) => console.log('ffmpeg stderr:', d.toString()));
  ffmpeg.on('close', (code) => console.log('ffmpeg closed, code:', code));

  recordings.set(streamId, {
    ffmpeg,
    filename,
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

  console.log('Recording stopped:', { streamId, filename: rec.filename });
  return rec.filename;
}

function buildSDP(kind, port, rtcpPort, rtpParameters) {
  const codec = rtpParameters.codecs[0];
  const payloadType = codec.payloadType;
  const clockRate = codec.clockRate;

  if (kind === 'video') {
    return [
      'v=0',
      'o=- 0 0 IN IP4 127.0.0.1',
      's=mediasoup',
      'c=IN IP4 127.0.0.1',
      't=0 0',
      `m=video ${port} RTP/AVP ${payloadType}`,
      `a=rtpmap:${payloadType} VP8/${clockRate}`,
      `a=rtcp:${rtcpPort}`,
      '',
    ].join('\r\n');
  } else {
    const channels = codec.channels ?? 2;
    return [
      'v=0',
      'o=- 0 0 IN IP4 127.0.0.1',
      's=mediasoup',
      'c=IN IP4 127.0.0.1',
      't=0 0',
      `m=audio ${port} RTP/AVP ${payloadType}`,
      `a=rtpmap:${payloadType} opus/${clockRate}/${channels}`,
      `a=rtcp:${rtcpPort}`,
      '',
    ].join('\r\n');
  }
}

module.exports = { startRecording, stopRecording };