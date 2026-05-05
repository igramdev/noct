/**
 * AudioFrame — output of the audio analyzer per render frame.
 *
 * This type is what the audio module produces and what the renderer
 * (and any audio-reactive feature like LFO/envelope) consumes.
 */

export type AudioFrame = {
  /** Raw band energies 0..1 (no smoothing) */
  raw: { low: number; mid: number; high: number };
  /** Smoothed band energies 0..1 (use these for visuals) */
  smooth: { low: number; mid: number; high: number };
  /** Current BPM estimate (default 120 if no signal) */
  bpm: number;
  /** 0..1 phase within current beat */
  beatPhase: number;
  /** Whether the mic is currently active */
  micActive: boolean;
};

/** Initial/default frame when no audio is present */
export const SILENT_FRAME: AudioFrame = {
  raw: { low: 0, mid: 0, high: 0 },
  smooth: { low: 0, mid: 0, high: 0 },
  bpm: 120,
  beatPhase: 0,
  micActive: false,
};
