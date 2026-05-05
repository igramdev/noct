/**
 * Typed pub/sub event bus.
 *
 * Use this for cross-feature communication. Don't use it for state
 * (use Zustand). Don't use it for high-frequency data (use refs or
 * direct function calls).
 *
 * Good fit: "scene was saved", "BPM changed", "mic toggled"
 * Bad fit: per-frame audio data, render state
 */

import type { AppEvent, EventOfType, EventType } from '@contracts/events.ts';

type Handler<T extends EventType> = (event: EventOfType<T>) => void;

class EventBus {
  private handlers = new Map<EventType, Set<Handler<EventType>>>();

  on<T extends EventType>(type: T, handler: Handler<T>): () => void {
    let set = this.handlers.get(type);
    if (!set) {
      set = new Set();
      this.handlers.set(type, set);
    }
    set.add(handler as Handler<EventType>);
    return () => {
      set?.delete(handler as Handler<EventType>);
    };
  }

  emit(event: AppEvent): void {
    const set = this.handlers.get(event.type);
    if (!set) return;
    for (const handler of set) {
      try {
        handler(event as EventOfType<EventType>);
      } catch (err) {
        console.error(`[event-bus] Handler for ${event.type} threw:`, err);
      }
    }
  }

  /** Remove all handlers — useful for tests */
  clear(): void {
    this.handlers.clear();
  }
}

export const bus = new EventBus();
