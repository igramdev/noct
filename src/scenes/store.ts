/**
 * Scene persistence — localStorage I/O.
 *
 * Schema is intentionally simple. If we change the Scene type
 * (contracts/scene.ts), bump SCHEMA_VERSION and add a migration here.
 */

import type { Scene, SceneId } from '@contracts/scene.ts';

const STORAGE_KEY = 'noct.scenes.v1';
const SCHEMA_VERSION = 1;
const MAX_SCENES = 50;

type StoredPayload = {
  version: number;
  scenes: Scene[];
};

export function loadScenes(): Scene[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StoredPayload | Scene[];
    // Tolerate legacy bare-array format
    if (Array.isArray(parsed)) return parsed;
    if (parsed.version !== SCHEMA_VERSION) {
      console.warn(`[scenes] unknown schema version ${parsed.version}, ignoring`);
      return [];
    }
    return parsed.scenes;
  } catch (err) {
    console.error('[scenes] load failed:', err);
    return [];
  }
}

export function saveScenes(scenes: Scene[]): void {
  const trimmed = scenes.length > MAX_SCENES ? scenes.slice(-MAX_SCENES) : scenes;
  const payload: StoredPayload = { version: SCHEMA_VERSION, scenes: trimmed };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.error('[scenes] save failed:', err);
  }
}

export function findScene(scenes: readonly Scene[], id: SceneId): Scene | undefined {
  return scenes.find((s) => s.id === id);
}
