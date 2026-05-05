/**
 * useShaderDeck — wires a canvas ref to a ShaderRenderer that renders
 * one deck's shader, fed by the audio analyzer.
 *
 * This is the bridge between React's DOM and our WebGL world. Mount the
 * canvas, subscribe to deck code changes, render every frame.
 *
 * Returns a `compile(code)` function so consumers (preset buttons, AI
 * chat) can swap the shader without going through React state.
 */

import { useEffect, useRef, type RefObject } from 'react';
import { ShaderRenderer } from '@core/shader-renderer.ts';
import { renderLoop } from '@core/render-loop.ts';
import type { AudioAnalyzer } from '@audio/analyzer.ts';
import type { FrameState } from '@contracts/uniforms.ts';

export type DeckHandle = {
  compile: (code: string) => { ok: true } | { ok: false; error: string };
};

export function useShaderDeck(args: {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  initialCode: string;
  analyzerRef: RefObject<AudioAnalyzer | null>;
}): RefObject<DeckHandle | null> {
  const { canvasRef, initialCode, analyzerRef } = args;
  const handleRef = useRef<DeckHandle | null>(null);
  const startTimeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: ShaderRenderer;
    try {
      renderer = new ShaderRenderer(canvas);
    } catch (err) {
      console.error('[deck] WebGL init failed:', err);
      return;
    }

    const initial = renderer.compile(initialCode);
    if (!initial.ok) console.error('[deck] initial compile failed:', initial.error);

    startTimeRef.current = performance.now();

    const handle: DeckHandle = {
      compile: (code) => renderer.compile(code),
    };
    handleRef.current = handle;

    const handleResize = (): void => {
      const rect = canvas.getBoundingClientRect();
      renderer.resize(rect.width, rect.height);
    };
    handleResize();
    const ro = new ResizeObserver(handleResize);
    ro.observe(canvas);

    const removeFrame = renderLoop.add((now) => {
      const analyzer = analyzerRef.current;
      const audioFrame = analyzer
        ? analyzer.update(now)
        : { smooth: { low: 0, mid: 0, high: 0 }, bpm: 120, beatPhase: 0 };
      const frame: FrameState = {
        time: (now - startTimeRef.current) / 1000,
        resolution: [canvas.width, canvas.height] as const,
        low: audioFrame.smooth.low,
        mid: audioFrame.smooth.mid,
        high: audioFrame.smooth.high,
        beat: audioFrame.beatPhase,
        bpm: audioFrame.bpm,
      };
      renderer.render(frame);
    });

    return () => {
      removeFrame();
      ro.disconnect();
      renderer.dispose();
      handleRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return handleRef;
}
