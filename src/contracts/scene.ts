/**
 * Scene & Deck types
 *
 * A Scene is a saveable snapshot of {DeckA, DeckB, crossfade position}.
 * This is the unit users save/load during live performance.
 */

export type DeckId = 'A' | 'B';

export type Deck = {
  /** GLSL fragment shader source code */
  code: string;
  /** Display name (preset name, "AI", or custom) */
  name: string;
};

export type Scene = {
  /** Unique scene identifier (timestamp-based) */
  id: SceneId;
  /** Human-readable name */
  name: string;
  /** Snapshot of both decks at save time */
  decks: Record<DeckId, Deck>;
  /** Crossfader position 0..1 (0 = full A, 1 = full B) */
  xfade: number;
  /** Unix timestamp of save */
  createdAt: number;
};

/** Branded type — prevents passing arbitrary strings as scene IDs */
export type SceneId = string & { readonly __brand: 'SceneId' };

export const makeSceneId = (raw: string): SceneId => raw as SceneId;
