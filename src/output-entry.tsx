/**
 * OutputApp — projector output mode.
 *
 * Loaded when the URL has `?mode=output`. Renders a single fullscreen
 * canvas with no UI chrome. Listens to BroadcastChannel for state
 * updates from the operator (main) window.
 *
 * TODO (feature/output-window):
 *  - dual-canvas crossfade rendering (mirror of OutputView)
 *  - own AudioAnalyzer instance (output side runs its own mic capture
 *    so the operator can keep their laptop mic off)
 *  - F / dblclick → fullscreen
 *  - status overlay that auto-hides after a few seconds
 *  - heartbeat ping/pong with main via BroadcastChannel
 *
 * For wire format, see @output/broadcast.ts (SyncMessage type).
 */

import { useEffect } from 'react';
import { renderLoop } from '@core/render-loop.ts';
import { createChannel } from '@output/broadcast.ts';

export function OutputApp(): React.ReactElement {
  useEffect(() => {
    renderLoop.start();
    const channel = createChannel((msg) => {
      // TODO: handle state/shader/xfade messages
      console.log('[output] received:', msg);
    });
    // Announce ourselves
    channel?.send({ type: 'output-alive' });
    channel?.send({ type: 'request-state' });

    return () => {
      channel?.close();
      renderLoop.stop();
    };
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#000',
        cursor: 'none',
      }}
    >
      {/* TODO: two stacked canvases for crossfade */}
      <div
        style={{
          position: 'fixed',
          top: 8,
          left: 8,
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 10,
          color: 'rgba(255,255,255,0.4)',
          background: 'rgba(0,0,0,0.5)',
          padding: '4px 8px',
          letterSpacing: '1.5px',
        }}
      >
        NOCT OUTPUT — waiting for main…
      </div>
    </div>
  );
}
