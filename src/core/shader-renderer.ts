/**
 * ShaderRenderer — wraps a single canvas + WebGL program for one shader.
 *
 * Usage:
 *   const r = new ShaderRenderer(canvas);
 *   const result = r.compile(fragmentSource);
 *   if (result.ok) r.render(frameState);
 *
 * Compile errors are returned as values, not thrown. The renderer keeps
 * the previous program if compilation fails, so the canvas stays alive
 * even when the user (or AI) writes broken GLSL.
 */

import { UNIFORMS } from '@contracts/uniforms.ts';
import type { FrameState } from '@contracts/uniforms.ts';

const VERT_SRC = `attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`;

export type CompileResult =
  | { ok: true }
  | { ok: false; error: string };

export class ShaderRenderer {
  readonly canvas: HTMLCanvasElement;
  private readonly gl: WebGLRenderingContext;
  private program: WebGLProgram | null = null;
  private uniformLocations: Partial<Record<string, WebGLUniformLocation | null>> = {};
  private posAttrib = -1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl', {
      antialias: false,
      preserveDrawingBuffer: false,
      premultipliedAlpha: false,
    });
    if (!gl) {
      throw new Error('WebGL is not available in this browser');
    }
    this.gl = gl;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
  }

  compile(fragSrc: string): CompileResult {
    const gl = this.gl;
    const vs = this.makeShader(gl.VERTEX_SHADER, VERT_SRC);
    if (!vs.ok) return { ok: false, error: `vertex: ${vs.error}` };
    const fs = this.makeShader(gl.FRAGMENT_SHADER, fragSrc);
    if (!fs.ok) {
      gl.deleteShader(vs.shader);
      return { ok: false, error: fs.error };
    }

    const program = gl.createProgram();
    gl.attachShader(program, vs.shader);
    gl.attachShader(program, fs.shader);
    gl.linkProgram(program);
    gl.deleteShader(vs.shader);
    gl.deleteShader(fs.shader);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const info = gl.getProgramInfoLog(program) ?? 'unknown link error';
      gl.deleteProgram(program);
      return { ok: false, error: `link: ${info}` };
    }

    if (this.program) gl.deleteProgram(this.program);
    this.program = program;
    this.posAttrib = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(this.posAttrib);
    gl.vertexAttribPointer(this.posAttrib, 2, gl.FLOAT, false, 0, 0);

    // Cache uniform locations
    this.uniformLocations = {};
    for (const name of Object.values(UNIFORMS)) {
      this.uniformLocations[name] = gl.getUniformLocation(program, name);
    }
    return { ok: true };
  }

  resize(cssWidth: number, cssHeight: number): void {
    const dpr = Math.min(window.devicePixelRatio ?? 1, 2);
    const w = Math.max(1, Math.floor(cssWidth * dpr));
    const h = Math.max(1, Math.floor(cssHeight * dpr));
    if (this.canvas.width === w && this.canvas.height === h) return;
    this.canvas.width = w;
    this.canvas.height = h;
    this.gl.viewport(0, 0, w, h);
  }

  render(frame: FrameState): void {
    const { gl, program, uniformLocations: u } = this;
    if (!program) return;
    gl.useProgram(program);

    const setF = (name: string, value: number): void => {
      const loc = u[name];
      if (loc) gl.uniform1f(loc, value);
    };
    const setV2 = (name: string, x: number, y: number): void => {
      const loc = u[name];
      if (loc) gl.uniform2f(loc, x, y);
    };

    setF(UNIFORMS.TIME, frame.time);
    setV2(UNIFORMS.RESOLUTION, frame.resolution[0], frame.resolution[1]);
    setF(UNIFORMS.LOW, frame.low);
    setF(UNIFORMS.MID, frame.mid);
    setF(UNIFORMS.HIGH, frame.high);
    setF(UNIFORMS.BEAT, frame.beat);
    setF(UNIFORMS.BPM, frame.bpm);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  dispose(): void {
    if (this.program) {
      this.gl.deleteProgram(this.program);
      this.program = null;
    }
  }

  private makeShader(
    type: number,
    src: string,
  ): { ok: true; shader: WebGLShader } | { ok: false; error: string } {
    const gl = this.gl;
    const shader = gl.createShader(type);
    if (!shader) return { ok: false, error: 'createShader returned null' };
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const info = gl.getShaderInfoLog(shader) ?? 'unknown compile error';
      gl.deleteShader(shader);
      return { ok: false, error: info };
    }
    return { ok: true, shader };
  }
}
