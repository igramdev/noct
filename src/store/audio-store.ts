/**
 * Audio state — UI-facing snapshot of audio analyzer output.
 *
 * The render loop reads from the analyzer directly (via ref) for
 * minimum latency. This store exists so that React UI (meters, BPM
 * readout) can subscribe without coupling to the analyzer instance.
 *
 * Updates are throttled — see `useAudioFrameSync` hook.
 */

import { create } from 'zustand';
import type { AudioFrame } from '@contracts/audio-frame.ts';
import { SILENT_FRAME } from '@contracts/audio-frame.ts';

type AudioState = {
  frame: AudioFrame;
  micActive: boolean;
  setFrame: (frame: AudioFrame) => void;
  setMicActive: (active: boolean) => void;
};

export const useAudioStore = create<AudioState>((set) => ({
  frame: SILENT_FRAME,
  micActive: false,
  setFrame: (frame) => set({ frame }),
  setMicActive: (micActive) => set({ micActive }),
}));
