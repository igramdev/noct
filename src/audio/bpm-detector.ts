/**
 * BPM detection: median-of-recent-intervals from low-band energy flux.
 *
 * Also handles tap tempo and manual BPM setting. The current BPM is
 * always available via `value` and the beat phase is advanced
 * continuously based on it.
 *
 * Algorithm is deliberately simple — it works well for 4-on-the-floor
 * club music. For complex polyrhythms, users can fall back to tap.
 */

const MIN_BPM = 60;
const MAX_BPM = 200;
const HISTORY_SIZE = 43; // ~0.7s at 60fps
const REQUIRED_BEATS = 4;
const MIN_BEAT_INTERVAL_MS = 250; // 240 BPM ceiling
const MAX_BEAT_INTERVAL_MS = 1500;

export class BpmDetector {
  private bpm = 120;
  private energyHistory: number[] = [];
  private lastBeatTime = 0;
  private beatIntervals: number[] = [];
  private tapTimes: number[] = [];

  get value(): number {
    return this.bpm;
  }

  setManual(bpm: number): void {
    if (bpm >= MIN_BPM && bpm <= MAX_BPM) this.bpm = bpm;
  }

  tap(nowMs: number): void {
    this.tapTimes.push(nowMs);
    if (this.tapTimes.length > 5) this.tapTimes.shift();
    if (this.tapTimes.length < 2) return;
    const intervals: number[] = [];
    for (let i = 1; i < this.tapTimes.length; i++) {
      intervals.push(this.tapTimes[i] - this.tapTimes[i - 1]);
    }
    const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    if (avg > MIN_BEAT_INTERVAL_MS && avg < MAX_BEAT_INTERVAL_MS) {
      this.bpm = 60_000 / avg;
    }
  }

  observeLow(rawLow: number, nowMs: number): void {
    this.energyHistory.push(rawLow);
    if (this.energyHistory.length > HISTORY_SIZE) this.energyHistory.shift();
    const avg =
      this.energyHistory.reduce((a, b) => a + b, 0) / this.energyHistory.length;

    const isFlux = rawLow > avg * 1.4 && rawLow > 0.25;
    const sinceLastBeat = nowMs - this.lastBeatTime;
    if (!isFlux || sinceLastBeat <= MIN_BEAT_INTERVAL_MS) return;

    if (
      this.lastBeatTime > 0 &&
      sinceLastBeat > MIN_BEAT_INTERVAL_MS &&
      sinceLastBeat < MAX_BEAT_INTERVAL_MS
    ) {
      this.beatIntervals.push(sinceLastBeat);
      if (this.beatIntervals.length > 8) this.beatIntervals.shift();

      if (this.beatIntervals.length >= REQUIRED_BEATS) {
        const sorted = [...this.beatIntervals].sort((a, b) => a - b);
        const median = sorted[Math.floor(sorted.length / 2)];
        const newBpm = 60_000 / median;
        if (newBpm >= MIN_BPM && newBpm <= MAX_BPM) {
          // Smooth toward new estimate
          this.bpm = this.bpm * 0.7 + newBpm * 0.3;
        }
      }
    }
    this.lastBeatTime = nowMs;
  }

  /** Sawtooth phase 0..1 within current beat. Always advances based on current BPM. */
  advancePhase(nowMs: number): number {
    const beatDur = 60 / this.bpm;
    return ((nowMs / 1000) % beatDur) / beatDur;
  }
}
