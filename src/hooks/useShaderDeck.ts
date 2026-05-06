/**
 * useShaderDeck — wires a canvas ref to a ShaderRenderer that renders
 * one deck's shader, fed by the audio analyzer.
 *
 * This is the bridge between React's DOM and our WebGL world. Mount the
 * canvas, render every frame, and recompile when `code` changes (so the
 * deck store remains the single source of truth for what's playing).
 *
 * Returns a `compile(code)` function so consumers (preset buttons, AI
 * chat) can swap the shader manually if they want to bypass the store.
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
  code: string;
  analyzerRef: RefObject<AudioAnalyzer | null>;
}): RefObject<DeckHandle | null> {
  const { canvasRef, code, analyzerRef } = args;
  const handleRef = useRef<DeckHandle | null>(null);
  const startTimeRef = useRef(0);
  const lastCompiledRef = useRef<string | null>(null);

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

    const initial = renderer.compile(code);
    if (!initial.ok) console.error('[deck] initial compile failed:', initial.error);
    lastCompiledRef.current = code;

    startTimeRef.current = performance.now();

    const handle: DeckHandle = {
      compile: (src) => {
        const r = renderer.compile(src);
        if (r.ok) lastCompiledRef.current = src;
        return r;
      },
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
      lastCompiledRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (lastCompiledRef.current === code) return;
    const handle = handleRef.current;
    if (!handle) return;
    const r = handle.compile(code);
    if (!r.ok) console.error('[deck] recompile failed:', r.error);
  }, [code]);

  return handleRef;
}
