/**
 * GLSL uniform contract
 *
 * Every shader in this project receives EXACTLY these uniforms.
 * The names here are the source of truth — they must match what shaders
 * declare and what the renderer sets.
 *
 * Adding a new uniform is a BREAKING CHANGE. Update every shader, the
 * renderer, and the AI system prompt simultaneously.
 */

export const UNIFORMS = {
  TIME: 'u_time',
  RESOLUTION: 'u_resolution',
  LOW: 'u_low',
  MID: 'u_mid',
  HIGH: 'u_high',
  BEAT: 'u_beat',
  BPM: 'u_bpm',
} as const;

export type UniformName = (typeof UNIFORMS)[keyof typeof UNIFORMS];

/**
 * Per-frame state passed into the renderer. Contains every value that
 * gets bound to a uniform. Add fields here only when you also add a
 * corresponding entry to UNIFORMS.
 */
export type FrameState = {
  /** Seconds since the renderer started */
  time: number;
  /** Canvas size in physical pixels [width, height] */
  resolution: readonly [number, number];
  /** 0..1 bass-band energy, smoothed */
  low: number;
  /** 0..1 mid-band energy, smoothed */
  mid: number;
  /** 0..1 treble-band energy, smoothed */
  high: number;
  /** 0..1 sawtooth phase within current beat (0 = beat just started, 1 = next beat about to hit) */
  beat: number;
  /** Current BPM estimate */
  bpm: number;
};

/**
 * Standard preamble every shader must declare. Used for codegen and
 * for validating user-edited shaders.
 */
export const SHADER_UNIFORM_PREAMBLE = `precision highp float;
uniform float u_time;
uniform vec2 u_resolution;
uniform float u_low;
uniform float u_mid;
uniform float u_high;
uniform float u_beat;
uniform float u_bpm;
` as const;
