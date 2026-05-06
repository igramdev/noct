/**
 * Anthropic Messages API client.
 *
 * Calls our same-origin Pages Function at `/api/chat`, which proxies to
 * Anthropic with the server-side API key. The browser never sees the
 * key, so we no longer need `anthropic-dangerous-direct-browser-access`.
 *
 * In dev, `wrangler pages dev` serves both Vite and the Function on the
 * same port. Use `npm run pages:dev` to run it.
 */

import { buildPrompt, SYSTEM_PROMPT, type AIMode } from './prompts.ts';
import { parseSceneResponse, stripFences, type SceneShaders } from './parser.ts';

const PROXY_URL = '/api/chat';
const MODEL = 'claude-sonnet-4-5';

export type AIResult =
  | { kind: 'single'; code: string }
  | { kind: 'scene'; shaders: SceneShaders };

export type CallAIArgs = {
  userMsg: string;
  mode: AIMode;
  currentCode: string;
  otherCode?: string;
  signal?: AbortSignal;
};

export async function callAI(args: CallAIArgs): Promise<AIResult> {
  const { userMsg, mode, currentCode, otherCode, signal } = args;
  const { prompt, isSceneMode } = buildPrompt({ mode, userMsg, currentCode, otherCode });

  const res = await fetch(PROXY_URL, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: isSceneMode ? 4000 : 2000,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`API ${res.status}: ${detail}`);
  }

  const data = (await res.json()) as {
    content: Array<{ type: string; text?: string }>;
  };
  const text = data.content
    .filter((c) => c.type === 'text' && typeof c.text === 'string')
    .map((c) => c.text!)
    .join('\n');

  if (isSceneMode) {
    return { kind: 'scene', shaders: parseSceneResponse(text) };
  }
  return { kind: 'single', code: stripFences(text) };
}
