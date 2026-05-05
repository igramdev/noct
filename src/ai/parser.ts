/**
 * Response parser for shader-generation API calls.
 *
 * Defensive against:
 * - Markdown code fences (the model sometimes adds them despite the prompt)
 * - Extra explanatory text before/after
 * - Missing or malformed scene-mode delimiters
 */

const FENCE_OPEN = /^```(?:glsl|c|cpp)?\s*\n?/m;
const FENCE_CLOSE = /```\s*$/m;

export function stripFences(s: string): string {
  return s.replace(FENCE_OPEN, '').replace(FENCE_CLOSE, '').trim();
}

export type SceneShaders = { codeA: string; codeB: string };

/**
 * Parse the response of an edit-scene API call.
 * Throws if the format is unparseable (caller catches and shows error).
 */
export function parseSceneResponse(text: string): SceneShaders {
  const m = text.match(/===\s*SHADER A\s*===\s*([\s\S]*?)===\s*SHADER B\s*===\s*([\s\S]*)/i);
  if (!m) {
    throw new Error('Scene mode: could not parse A/B shaders from response');
  }
  return {
    codeA: stripFences(m[1]),
    codeB: stripFences(m[2]),
  };
}
