/**
 * Scene store — list of saved scenes + which one is currently active.
 *
 * Scene application (loading state into decks) lives in the consuming
 * component / event handler, not here. This store only holds metadata.
 */

import { create } from 'zustand';
import type { Scene, SceneId } from '@contracts/scene.ts';
import { loadScenes, saveScenes } from '@scenes/store.ts';

type SceneStoreState = {
  scenes: Scene[];
  activeId: SceneId | null;

  add: (scene: Scene) => void;
  remove: (id: SceneId) => void;
  rename: (id: SceneId, newName: string) => void;
  setActive: (id: SceneId | null) => void;
  hydrate: () => void;
};

export const useSceneStore = create<SceneStoreState>((set, get) => ({
  scenes: [],
  activeId: null,

  add: (scene) => {
    const next = [...get().scenes, scene];
    saveScenes(next);
    set({ scenes: next, activeId: scene.id });
  },
  remove: (id) => {
    const next = get().scenes.filter((s) => s.id !== id);
    saveScenes(next);
    set({
      scenes: next,
      activeId: get().activeId === id ? null : get().activeId,
    });
  },
  rename: (id, newName) => {
    const next = get().scenes.map((s) => (s.id === id ? { ...s, name: newName } : s));
    saveScenes(next);
    set({ scenes: next });
  },
  setActive: (id) => set({ activeId: id }),
  hydrate: () => set({ scenes: loadScenes() }),
}));
