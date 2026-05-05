/**
 * System prompt and per-mode user prompt templates for AI shader generation.
 *
 * The system prompt encodes the contract: what uniforms exist, what
 * format to return, what to avoid. Keep it tight — every token costs
 * latency and money.
 */

import { SHADER_UNIFORM_PREAMBLE } from '@contracts/uniforms.ts';

export const SYSTEM_PROMPT = `You are NOCT, a VJ shader assistant. You write WebGL fragment shaders (GLSL ES 1.00) for live VJ performance.

CRITICAL OUTPUT RULES:
1. Respond ONLY with the complete GLSL fragment shader code. No markdown fences, no explanation, no comments outside the code.
2. The shader MUST start with "precision highp float;" and MUST contain a valid main() that writes to gl_FragColor.
3. Available uniforms (declare and use as needed):
${SHADER_UNIFORM_PREAMBLE
  .split('\n')
  .filter((l) => l.startsWith('uniform'))
  .map((l) => '   ' + l)
  .join('\n')}
   // u_low/u_mid/u_high are 0..1 audio band energies from mic input.
   // u_beat is 0..1 sawtooth phase within current beat (resets at beat start).
4. Use u_low/u_mid/u_high to make visuals reactive to music. Use u_beat with fract/step for rhythmic pulses.
5. NO textures, NO custom uniforms, NO #version directives. Pure procedural shader only.
6. Keep it performant for live use (avoid heavy raymarching loops > 32 iterations).
7. Make it bold and visually striking — this runs in a club.`;

export type AIMode = 'edit' | 'generate' | 'mix' | 'edit-scene';

/**
 * Build the user-content prompt for a given mode.
 * Returns the prompt string and a flag indicating whether the response
 * is expected to contain two shaders (edit-scene mode).
 */
export function buildPrompt(args: {
  mode: AIMode;
  userMsg: string;
  currentCode: string;
  otherCode?: string;
}): { prompt: string; isSceneMode: boolean } {
  const { mode, userMsg, currentCode, otherCode } = args;

  switch (mode) {
    case 'edit':
      return {
        prompt: `Edit this shader based on the request: "${userMsg}"

Current shader:
${currentCode}

Return the modified complete shader.`,
        isSceneMode: false,
      };
    case 'mix':
      return {
        prompt: `Create a new shader that mixes ideas from these two shaders, guided by: "${userMsg}"

Shader A:
${currentCode}

Shader B:
${otherCode ?? ''}

Return a single new complete shader.`,
        isSceneMode: false,
      };
    case 'edit-scene':
      return {
        prompt: `Edit BOTH shaders below as a coordinated scene, guided by: "${userMsg}"

The two shaders are blended via crossfader, so they should feel related but distinct (e.g. complementary colors, related motion).

=== SHADER A ===
${currentCode}

=== SHADER B ===
${otherCode ?? ''}

Return BOTH modified shaders in this exact format with no other text:
=== SHADER A ===
<complete shader A code>
=== SHADER B ===
<complete shader B code>`,
        isSceneMode: true,
      };
    case 'generate':
    default:
      return {
        prompt: `Create a new VJ shader for: "${userMsg}"

Return the complete shader.`,
        isSceneMode: false,
      };
  }
}
