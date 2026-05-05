/**
 * Deck state — DECK A, DECK B, and crossfader position.
 *
 * This is the central source of truth for what's currently playing.
 * Scene loading writes here. AI generation writes here. UI subscribes here.
 *
 * High-frequency consumers (the render loop) should NOT subscribe via
 * Zustand — they should read directly from the store via getState() in
 * their per-frame hot path, or use a ref that the store updates.
 */

import { create } from 'zustand';
import type { Deck, DeckId } from '@contracts/scene.ts';
import { PRESETS } from '@shaders/presets/index.ts';

type DeckState = {
  decks: Record<DeckId, Deck>;
  xfade: number;

  setDeck: (id: DeckId, deck: Deck) => void;
  setXfade: (value: number) => void;
  resetToDefaults: () => void;
};

const defaultDecks = (): Record<DeckId, Deck> => ({
  A: { code: PRESETS[0].code, name: PRESETS[0].name },
  B: { code: PRESETS[1].code, name: PRESETS[1].name },
});

export const useDeckStore = create<DeckState>((set) => ({
  decks: defaultDecks(),
  xfade: 0,

  setDeck: (id, deck) =>
    set((state) => ({ decks: { ...state.decks, [id]: deck } })),
  setXfade: (value) => set({ xfade: Math.max(0, Math.min(1, value)) }),
  resetToDefaults: () => set({ decks: defaultDecks(), xfade: 0 }),
}));
