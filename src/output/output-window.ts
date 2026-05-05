/**
 * Output window management (main mode).
 *
 * Opens, tracks, and communicates with the projector-mode window.
 *
 * TODO: Implement during the `feature/output-window` branch.
 *  - openOutputWindow(): open same URL with ?mode=output
 *  - track outputAlive via heartbeat
 *  - emit 'output.window-opened' / 'output.window-closed' / 'output.alive' events
 *  - sync current state on connection
 */

export function openOutputWindow(): Window | null {
  const url = new URL(window.location.href);
  url.searchParams.set('mode', 'output');
  return window.open(
    url.toString(),
    'noct-output',
    'width=1280,height=720,menubar=no,toolbar=no,location=no,status=no',
  );
}
