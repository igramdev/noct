/**
 * AudioAnalyzer — wraps getUserMedia + AnalyserNode.
 *
 * Produces an AudioFrame on every `update()` call. The render loop calls
 * update() once per frame; this is a synchronous, allocation-free hot path.
 *
 * BPM detection is delegated to BpmDetector. Tap tempo overrides the
 * auto-detected value.
 */

import type { AudioFrame } from '@contracts/audio-frame.ts';
import { SILENT_FRAME } from '@contracts/audio-frame.ts';
import { BpmDetector } from './bpm-detector.ts';

export class AudioAnalyzer {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private stream: MediaStream | null = null;
  private freqData: Uint8Array = new Uint8Array(0);

  private smoothLow = 0;
  private smoothMid = 0;
  private smoothHigh = 0;

  private readonly bpm = new BpmDetector();
  private currentFrame: AudioFrame = { ...SILENT_FRAME };

  get active(): boolean {
    return this.stream !== null;
  }

  async start(): Promise<boolean> {
    if (this.active) return true;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      const ctx = new (window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.4;
      src.connect(analyser);

      this.ctx = ctx;
      this.analyser = analyser;
      this.stream = stream;
      this.freqData = new Uint8Array(analyser.frequencyBinCount);
      return true;
    } catch (err) {
      console.error('[audio] mic error:', err);
      return false;
    }
  }

  stop(): void {
    this.stream?.getTracks().forEach((t) => t.stop());
    this.ctx?.close();
    this.stream = null;
    this.ctx = null;
    this.analyser = null;
    this.smoothLow = this.smoothMid = this.smoothHigh = 0;
  }

  /**
   * Read current audio levels and produce a frame. Call once per render frame.
   * `nowMs` is performance.now() at frame start.
   */
  update(nowMs: number): AudioFrame {
    // Always advance beat phase, even with no mic, so visuals can pulse to a manual BPM.
    const beatPhase = this.bpm.advancePhase(nowMs);

    if (!this.analyser) {
      this.currentFrame = {
        raw: { low: 0, mid: 0, high: 0 },
        smooth: { low: 0, mid: 0, high: 0 },
        bpm: this.bpm.value,
        beatPhase,
        micActive: false,
      };
      return this.currentFrame;
    }

    this.analyser.getByteFrequencyData(this.freqData as unknown as Uint8Array);
    const n = this.freqData.length;
    const lEnd = Math.floor(n * 0.04);
    const mEnd = Math.floor(n * 0.2);

    let lSum = 0;
    let mSum = 0;
    let hSum = 0;
    for (let i = 0; i < lEnd; i++) lSum += this.freqData[i];
    for (let i = lEnd; i < mEnd; i++) mSum += this.freqData[i];
    for (let i = mEnd; i < n; i++) hSum += this.freqData[i];

    const rawLow = lSum / (lEnd * 255);
    const rawMid = mSum / ((mEnd - lEnd) * 255);
    const rawHigh = hSum / ((n - mEnd) * 255);

    const k = 0.3;
    this.smoothLow = this.smoothLow * (1 - k) + rawLow * k;
    this.smoothMid = this.smoothMid * (1 - k) + rawMid * k;
    this.smoothHigh = this.smoothHigh * (1 - k) + rawHigh * k;

    this.bpm.observeLow(rawLow, nowMs);

    this.currentFrame = {
      raw: { low: rawLow, mid: rawMid, high: rawHigh },
      smooth: { low: this.smoothLow, mid: this.smoothMid, high: this.smoothHigh },
      bpm: this.bpm.value,
      beatPhase,
      micActive: true,
    };
    return this.currentFrame;
  }

  tap(nowMs: number): void {
    this.bpm.tap(nowMs);
  }

  setBpm(bpm: number): void {
    this.bpm.setManual(bpm);
  }
}
