import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { renderSongOffline } from './audio';
import { LAYOUTS, QUALITIES } from './palettes';
import type { LayoutKey, QualityKey, RenderOptions } from './types';
import { drawFrame } from './world';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function waitDeq(e: VideoEncoder | AudioEncoder): Promise<void> {
  return new Promise((r) => {
    if (e.encodeQueueSize === 0) return r();
    e.addEventListener('dequeue', () => r(), { once: true });
  });
}

function levelFor(W: number, H: number, fps: number): string[] {
  const px = W * H;
  if (px <= 1280 * 720 && fps <= 30) return ['1f', '28', '2a', '33'];
  if (px <= 2048 * 1088 && fps <= 30) return ['28', '2a', '33', '1f'];
  if (px <= 2048 * 1088) return ['2a', '33', '28'];
  return ['33', '2a'];
}

async function pickAvc(W: number, H: number, fps: number, bitrate: number): Promise<string | null> {
  if (typeof VideoEncoder === 'undefined') return null;
  const lvs = levelFor(W, H, fps);
  for (let i = 0; i < lvs.length; i++) {
    const pfs = ['6400', '4d00', '42e0'];
    for (let j = 0; j < pfs.length; j++) {
      const codec = `avc1.${pfs[j]}${lvs[i]}`;
      try {
        const r = await VideoEncoder.isConfigSupported({
          codec,
          width: W,
          height: H,
          framerate: fps,
          bitrate,
          avc: { format: 'avc' },
        });
        if (r && r.supported) return codec;
      } catch {
        /* try next */
      }
    }
  }
  return null;
}

interface PcmFmtInfo {
  fmt: AudioSampleFormat;
  planar: boolean;
  bps: number;
}

function pickPcmFormat(sr: number): PcmFmtInfo | null {
  const cands: AudioSampleFormat[] = ['f32', 'f32-planar', 's16', 's16-planar'];
  for (let i = 0; i < cands.length; i++) {
    const f = cands[i];
    const planar = f.indexOf('planar') > -1;
    const bps = f.indexOf('32') > -1 ? 4 : 2;
    try {
      const ad = new AudioData({
        format: f,
        sampleRate: sr,
        numberOfFrames: 2,
        numberOfChannels: 2,
        timestamp: 0,
        data: new ArrayBuffer(2 * 2 * bps),
      });
      ad.close();
      return { fmt: f, planar, bps };
    } catch {
      /* try next */
    }
  }
  return null;
}

function fillPcm(
  fmtInfo: PcmFmtInfo,
  L: Float32Array,
  R: Float32Array,
  off: number,
  n: number,
  out: ArrayBuffer
): ArrayBuffer {
  const planar = fmtInfo.planar;
  if (fmtInfo.fmt.startsWith('f32')) {
    const a = new Float32Array(out);
    if (planar) {
      for (let j = 0; j < n; j++) {
        a[j] = L[off + j];
        a[n + j] = R[off + j];
      }
    } else {
      for (let j = 0; j < n; j++) {
        a[2 * j] = L[off + j];
        a[2 * j + 1] = R[off + j];
      }
    }
  } else {
    const a = new Int16Array(out);
    const cl = (v: number) => Math.max(-1, Math.min(1, v));
    if (planar) {
      for (let j = 0; j < n; j++) {
        a[j] = cl(L[off + j]) * 32767;
        a[n + j] = cl(R[off + j]) * 32767;
      }
    } else {
      for (let j = 0; j < n; j++) {
        a[2 * j] = cl(L[off + j]) * 32767;
        a[2 * j + 1] = cl(R[off + j]) * 32767;
      }
    }
  }
  return out;
}

interface EncodedAudioChunkItem {
  ch: EncodedAudioChunk;
  meta?: EncodedAudioChunkMetadata;
}

async function encodeAac(
  buf: AudioBuffer,
  limitSec: number,
  onProg: (p: number) => void
): Promise<EncodedAudioChunkItem[] | null> {
  if (typeof AudioEncoder === 'undefined') return null;
  let ok = false;
  try {
    const r = await AudioEncoder.isConfigSupported({
      codec: 'mp4a.40.2',
      sampleRate: buf.sampleRate,
      numberOfChannels: 2,
      bitrate: 192000,
    });
    ok = !!(r && r.supported);
  } catch {
    ok = false;
  }
  if (!ok) return null;
  const fi = pickPcmFormat(buf.sampleRate);
  if (!fi) return null;

  const sr = buf.sampleRate;
  const total = Math.min(buf.length, Math.ceil(limitSec * sr));
  const FS = 1024;
  const n = Math.ceil(total / FS);
  const out: EncodedAudioChunkItem[] = [];
  let err: unknown = null;

  const enc = new AudioEncoder({
    output: (ch, meta) => {
      out.push({ ch, meta });
    },
    error: (e) => {
      err = e;
    },
  });

  enc.configure({
    codec: 'mp4a.40.2',
    sampleRate: sr,
    numberOfChannels: 2,
    bitrate: 192000,
  });

  const L = buf.getChannelData(0);
  const R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L;
  const raw = new ArrayBuffer(FS * 2 * fi.bps);

  try {
    for (let i = 0; i < n; i++) {
      if (err) throw err;
      const off = i * FS;
      const avail = Math.min(FS, total - off);
      if (avail < FS) {
        new Uint8Array(raw).fill(0);
      }
      fillPcm(fi, L, R, off, avail, raw);
      const ad = new AudioData({
        format: fi.fmt,
        sampleRate: sr,
        numberOfFrames: FS,
        numberOfChannels: 2,
        timestamp: Math.round((off / sr) * 1e6),
        data: raw,
      });
      enc.encode(ad);
      ad.close();
      if (enc.encodeQueueSize > 16) await waitDeq(enc);
      if (i % 48 === 0) {
        onProg(i / n);
        await sleep(0);
      }
    }
    await enc.flush();
  } catch (e) {
    console.warn('Falha ao codificar áudio:', e);
    try {
      enc.close();
    } catch {
      /* ignore */
    }
    return null;
  }

  onProg(1);
  try {
    enc.close();
  } catch {
    /* ignore */
  }
  if (err) return null;
  return out;
}

export function pickLiveMime(): { mimeType: string; isMp4: boolean } | null {
  if (typeof MediaRecorder === 'undefined') return null;
  const list = [
    'video/mp4;codecs=avc1.640028,mp4a.40.2',
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4;codecs=avc1',
    'video/mp4',
    'video/x-m4v;codecs=avc1',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  const found = list.find((x) => MediaRecorder.isTypeSupported(x));
  if (!found) return null;
  const isMp4 = found.startsWith('video/mp4') || found.startsWith('video/x-m4v');
  return { mimeType: found, isMp4 };
}

export interface OfflineExportParams {
  layout: LayoutKey;
  fps: number;
  quality: QualityKey;
  durationSec: number;
  sceneKey: string;
  speciesKey: string;
  variantKey: string;
  renderOptions: RenderOptions;
  isCancelled: () => boolean;
  onProgress: (pct: number, text: string) => void;
}

export interface OfflineExportResult {
  blob: Blob;
  filename: string;
  hasAudio: boolean;
  elapsedSec: number;
  usedSeconds: number;
  clampedNotice?: string;
}

export async function exportMp4Offline(params: OfflineExportParams): Promise<OfflineExportResult> {
  const L = LAYOUTS[params.layout];
  const MAXOFF = 600;
  let S = params.durationSec;
  let clampedNotice: string | undefined;
  if (S > MAXOFF) {
    clampedNotice = `Para o render offline o limite é de ${MAXOFF}s (10 min). Renderizando ${MAXOFF}s — para vídeos mais longos use a gravação em tempo real.`;
    S = MAXOFF;
  }

  if (typeof VideoEncoder === 'undefined') {
    throw new Error('Este navegador não suporta WebCodecs (VideoEncoder). Use Chrome, Edge ou Safari atualizados.');
  }

  const bitrate = Math.round(L.br * QUALITIES[params.quality]);
  const codec = await pickAvc(L.W, L.H, params.fps, bitrate);
  if (!codec) {
    throw new Error('Codificador H.264 indisponível neste navegador. Tente a gravação em tempo real.');
  }

  const canvas = document.createElement('canvas');
  canvas.width = L.W;
  canvas.height = L.H;
  const g = canvas.getContext('2d');
  if (!g) throw new Error('Contexto 2D indisponível.');

  let venc: VideoEncoder | null = null;
  const tStart = performance.now();

  try {
    try {
      await document.fonts.ready;
    } catch {
      /* ignore */
    }

    const composeAndEncodeAudio = async () => {
      params.onProgress(0.02, `Compondo a trilha sonora (${S}s)…`);
      const abuf = await renderSongOffline(S);
      if (params.isCancelled()) throw new Error('CANCELLED');
      const sampleRate = abuf.sampleRate;
      params.onProgress(0.06, 'Codificando áudio em AAC…');
      const ac = await encodeAac(abuf, S, (p) =>
        params.onProgress(0.06 + p * 0.14, `Codificando áudio em AAC… ${Math.round(p * 100)}%`)
      );
      if (params.isCancelled()) throw new Error('CANCELLED');
      return { audioChunks: ac || [], sampleRate };
    };

    const { audioChunks, sampleRate } = await composeAndEncodeAudio();

    const muxer = new Muxer({
      target: new ArrayBufferTarget(),
      video: { codec: 'avc', width: L.W, height: L.H, frameRate: params.fps },
      audio: audioChunks.length
        ? { codec: 'aac', numberOfChannels: 2, sampleRate }
        : undefined,
      fastStart: 'in-memory',
      firstTimestampBehavior: 'offset',
    });

    let ai = 0;
    let vErr: unknown = null;

    venc = new VideoEncoder({
      output: (chunk, meta) => {
        muxer.addVideoChunk(chunk, meta);
        while (ai < audioChunks.length && audioChunks[ai].ch.timestamp <= chunk.timestamp) {
          muxer.addAudioChunk(audioChunks[ai].ch, audioChunks[ai].meta);
          ai++;
        }
      },
      error: (e) => {
        vErr = e;
      },
    });

    venc.configure({
      codec,
      width: L.W,
      height: L.H,
      bitrate,
      framerate: params.fps,
      latencyMode: 'quality',
      avc: { format: 'avc' },
    });

    const total = Math.round(S * params.fps);

    for (let i = 0; i < total; i++) {
      if (params.isCancelled()) throw new Error('CANCELLED');
      if (vErr) throw vErr;
      const t = i / params.fps;
      const ts = Math.round((i * 1e6) / params.fps);
      const nextTs = Math.round(((i + 1) * 1e6) / params.fps);
      const dur = Math.max(1, nextTs - ts);
      drawFrame(g, t, L.W, L.H, params.layout, params.renderOptions);
      const vf = new VideoFrame(canvas, { timestamp: ts, duration: dur });
      venc.encode(vf, { keyFrame: i % (params.fps * 2) === 0 });
      vf.close();

      if (venc.encodeQueueSize > 5) await waitDeq(venc);
      if (i % 4 === 0) {
        const el = (performance.now() - tStart) / 1000;
        const sp = (i + 1) / Math.max(0.001, el);
        const rem = Math.max(0, (total - i - 1) / sp);
        const remText = rem > 90 ? `${(rem / 60).toFixed(1)} min` : `${Math.round(rem)}s`;
        params.onProgress(
          0.2 + 0.78 * ((i + 1) / total),
          `Quadro ${i + 1} de ${total} · ${sp.toFixed(1)} q/s · restam ~${remText}`
        );
        await sleep(0);
      }
    }

    await venc.flush();
    while (ai < audioChunks.length) {
      muxer.addAudioChunk(audioChunks[ai].ch, audioChunks[ai].meta);
      ai++;
    }
    try {
      venc.close();
    } catch {
      /* ignore */
    }

    params.onProgress(0.99, 'Montando o arquivo MP4…');
    await sleep(30);
    muxer.finalize();

    const buf = muxer.target.buffer;
    const blob = new Blob([buf], { type: 'video/mp4' });
    const filename = `cantiga-${params.speciesKey}-${params.variantKey}-${params.sceneKey}-${L.W}x${L.H}.mp4`;
    const elapsedSec = Math.round((performance.now() - tStart) / 1000);

    return {
      blob,
      filename,
      hasAudio: audioChunks.length > 0,
      elapsedSec,
      usedSeconds: S,
      clampedNotice,
    };
  } catch (e) {
    try {
      if (venc) venc.close();
    } catch {
      /* ignore */
    }
    throw e;
  }
}
