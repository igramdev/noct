/**
 * Anthropic Messages API client.
 *
 * SECURITY NOTE: This calls the API directly from the browser using the
 * `anthropic-dangerous-direct-browser-access: true` header. This is
 * acceptable for local/personal use but EXPOSES the API key to anything
 * that can read the browser's localStorage or the network tab.
 *
 * Production deployment should route through a server-side proxy. This
 * client should be unchanged — only the URL and auth handling differ.
 */

import { buildPrompt, SYSTEM_PROMPT, type AIMode } from './prompts.ts';
import { parseSceneResponse, stripFences, type SceneShaders } from './parser.ts';

const API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-5';

export type AIResult =
  | { kind: 'single'; code: string }
  | { kind: 'scene'; shaders: SceneShaders };

export type CallAIArgs = {
  apiKey: string;
  userMsg: string;
  mode: AIMode;
  currentCode: string;
  otherCode?: string;
  signal?: AbortSignal;
};

export async function callAI(args: CallAIArgs): Promise<AIResult> {
  const { apiKey, userMsg, mode, currentCode, otherCode, signal } = args;
  const { prompt, isSceneMode } = buildPrompt({ mode, userMsg, currentCode, otherCode });

  const res = await fetch(API_URL, {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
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
