/**
 * BroadcastChannel wrapper for main↔output window communication.
 *
 * Both sides import this. Same channel name ('noct-vj') = same conversation.
 *
 * Messages are intentionally simple plain objects — no class instances,
 * no functions. They go through structuredClone, so anything serializable.
 */

import type { DeckId } from '@contracts/scene.ts';

export type SyncMessage =
  | { type: 'shader'; deck: DeckId; code: string; name: string }
  | { type: 'xfade'; value: number }
  | { type: 'state'; decks: Record<DeckId, { code: string; name: string }>; xfade: number }
  | { type: 'hello' }
  | { type: 'output-alive' }
  | { type: 'request-state' };

const CHANNEL_NAME = 'noct-vj';

export function createChannel(
  onMessage: (msg: SyncMessage) => void,
): { send: (msg: SyncMessage) => void; close: () => void } | null {
  if (typeof BroadcastChannel === 'undefined') {
    console.warn('[broadcast] BroadcastChannel not supported');
    return null;
  }
  const ch = new BroadcastChannel(CHANNEL_NAME);
  ch.onmessage = (ev: MessageEvent<SyncMessage>) => onMessage(ev.data);
  return {
    send: (msg) => ch.postMessage(msg),
    close: () => ch.close(),
  };
}
