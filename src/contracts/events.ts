/**
 * Application event bus contract
 *
 * Every cross-cutting event flows through this discriminated union.
 * Adding an event = adding a variant here. Consumers will then have
 * exhaustive checking via TypeScript.
 *
 * This is intentionally a flat namespace. We're not modeling complex
 * event hierarchies — keep it simple.
 */

import type { DeckId, SceneId } from './scene.ts';

export type AppEvent =
  // Audio events
  | { type: 'audio.tap-tempo' }
  | { type: 'audio.mic-toggle' }
  | { type: 'audio.bpm-set'; bpm: number }

  // Deck events
  | { type: 'deck.shader-loaded'; deck: DeckId; code: string; name: string }
  | { type: 'deck.xfade-set'; value: number }

  // Scene events
  | { type: 'scene.save-requested' }
  | { type: 'scene.loaded'; sceneId: SceneId }
  | { type: 'scene.deleted'; sceneId: SceneId }

  // AI events
  | { type: 'ai.request-started'; mode: AIMode; targetDeck: DeckId }
  | { type: 'ai.request-completed'; mode: AIMode }
  | { type: 'ai.request-failed'; mode: AIMode; error: string }

  // Output window events
  | { type: 'output.window-opened' }
  | { type: 'output.window-closed' }
  | { type: 'output.alive' }

  // UI events
  | { type: 'ui.chat-target-set'; deck: DeckId }
  | { type: 'ui.help-toggle' }
  | { type: 'ui.fullscreen-toggle' };

export type EventType = AppEvent['type'];

export type EventOfType<T extends EventType> = Extract<AppEvent, { type: T }>;

export type AIMode = 'edit' | 'generate' | 'mix' | 'edit-scene';
