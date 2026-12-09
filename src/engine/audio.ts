const MELODY = [
  0, 2, 4, 2, 3, 2, 1, 0, 2, 4, 5, 4, 3, 2, 1, 2, 4, 5, 4, 2, 3, 2, 0, 1, 2, 4, 2, 0, 1, 3, 2, 0,
];
const FREQS = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33];

function makeIR(c: BaseAudioContext): AudioBuffer {
  const len = Math.floor(c.sampleRate * 4);
  const b = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
  }
  return b;
}

function scheduleNote(
  c: BaseAudioContext,
  vNode: AudioNode,
  dNode: AudioNode,
  beat: number,
  t0: number
): void {
  const f = FREQS[MELODY[beat % 32]];
  [1, 2].forEach((m, i) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = i ? 'triangle' : 'sine';
    o.frequency.value = f * m;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(i ? 0.05 : 0.2, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 2.4);
    o.connect(g);
    g.connect(vNode);
    g.connect(dNode);
    o.start(t0);
    o.stop(t0 + 2.5);
  });
  if (beat % 4 === 0) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.value = f / 2;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.075, t0 + 0.5);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 3.6);
    o.connect(g);
    g.connect(dNode);
    o.start(t0);
    o.stop(t0 + 3.7);
  }
  if (beat % 8 === 4) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.value = f * 3;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.028, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 1.6);
    o.connect(g);
    g.connect(vNode);
    o.start(t0);
    o.stop(t0 + 1.7);
  }
}

export class LullabyAudio {
  private actx: AudioContext | null = null;
  private verb: ConvolverNode | null = null;
  private master: GainNode | null = null;
  private dest: MediaStreamAudioDestinationNode | null = null;
  private tickIv: number | null = null;
  public songOn = false;
  public songStart = 0;
  public beatIdx = 0;
  public muted = false;

  private ensureAudio(): AudioContext {
    if (this.actx) return this.actx;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.actx = new AudioCtx();
    this.verb = this.actx.createConvolver();
    this.verb.buffer = makeIR(this.actx);
    this.master = this.actx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.5;
    this.dest = this.actx.createMediaStreamDestination();
    this.verb.connect(this.master);
    this.master.connect(this.actx.destination);
    this.master.connect(this.dest);
    return this.actx;
  }

  private tick(): void {
    if (!this.actx || !this.verb || !this.master) return;
    scheduleNote(this.actx, this.verb, this.master, this.beatIdx, this.actx.currentTime + 0.02);
    this.beatIdx++;
  }

  public async start(): Promise<void> {
    const ctx = this.ensureAudio();
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        /* ignore */
      }
    }
    this.songOn = true;
    this.songStart = performance.now();
    this.beatIdx = 0;
    if (this.tickIv !== null) window.clearInterval(this.tickIv);
    this.tick();
    this.tickIv = window.setInterval(() => this.tick(), 1000);
  }

  public getAudioClock(): number | null {
    return this.actx && this.actx.state === 'running' ? this.actx.currentTime : null;
  }

  public pause(): void {
    if (this.tickIv !== null) {
      window.clearInterval(this.tickIv);
      this.tickIv = null;
    }
    if (this.actx && this.actx.state === 'running') {
      void this.actx.suspend();
    }
  }

  public resume(): void {
    if (!this.songOn || !this.actx) return;
    void this.actx.resume();
    this.songStart = performance.now() - this.beatIdx * 1000;
    if (this.tickIv !== null) window.clearInterval(this.tickIv);
    this.tickIv = window.setInterval(() => this.tick(), 1000);
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.master) {
      this.master.gain.value = muted ? 0 : 0.5;
    }
  }

  public getStreamTracks(): MediaStreamTrack[] {
    this.ensureAudio();
    return this.dest ? this.dest.stream.getAudioTracks() : [];
  }

  public dispose(): void {
    this.pause();
    if (this.actx) {
      void this.actx.close();
      this.actx = null;
    }
  }
}

export async function renderSongOffline(seconds: number): Promise<AudioBuffer> {
  const sr = 48000;
  const OC =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext })
      .webkitOfflineAudioContext;
  const oc = new OC(2, Math.ceil(sr * (seconds + 4)), sr);
  const v = oc.createConvolver();
  v.buffer = makeIR(oc);
  const m = oc.createGain();
  m.gain.value = 0.5;
  v.connect(m);
  m.connect(oc.destination);
  for (let b = 0; b <= seconds; b++) {
    scheduleNote(oc, v, m, b, b);
  }
  return await oc.startRendering();
}
