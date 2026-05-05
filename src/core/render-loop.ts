/**
 * Central render loop.
 *
 * Tasks register a callback that runs once per frame. The loop calls
 * them in registration order. This is intentionally simple — no
 * priorities, no async, no scheduling. If you need ordering, register
 * in the right order at startup.
 *
 * The loop itself doesn't know about WebGL, audio, or React. It just
 * calls functions on every animation frame.
 */

export type FrameTask = (now: number) => void;

class RenderLoop {
  private tasks: FrameTask[] = [];
  private running = false;
  private rafId = 0;

  add(task: FrameTask): () => void {
    this.tasks.push(task);
    return () => {
      const i = this.tasks.indexOf(task);
      if (i >= 0) this.tasks.splice(i, 1);
    };
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    const loop = (now: number): void => {
      if (!this.running) return;
      for (const task of this.tasks) {
        try {
          task(now);
        } catch (err) {
          console.error('[render-loop] Task threw:', err);
        }
      }
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.rafId);
  }
}

export const renderLoop = new RenderLoop();
