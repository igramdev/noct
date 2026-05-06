/**
 * POST /api/chat — Cloudflare Pages Function that proxies to Anthropic.
 *
 * The browser never sees the API key. It posts an Anthropic Messages
 * request body shape and we forward it with `x-api-key` injected from
 * the Pages env (ANTHROPIC_API_KEY).
 *
 * Local dev: put the key in `.dev.vars` and run `wrangler pages dev`.
 * Production: set the secret in the Cloudflare Pages dashboard.
 */

type Env = { ANTHROPIC_API_KEY: string };

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';
const MAX_TOKENS_CAP = 4000;

type ProxyBody = {
  model: string;
  max_tokens: number;
  system: string;
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
};

export const onRequestPost = async (context: {
  request: Request;
  env: Env;
}): Promise<Response> => {
  const { request, env } = context;

  if (!env.ANTHROPIC_API_KEY) {
    return jsonError(500, 'ANTHROPIC_API_KEY is not configured on the server');
  }

  let body: ProxyBody;
  try {
    body = (await request.json()) as ProxyBody;
  } catch {
    return jsonError(400, 'Invalid JSON body');
  }

  if (
    typeof body.model !== 'string' ||
    typeof body.system !== 'string' ||
    typeof body.max_tokens !== 'number' ||
    !Array.isArray(body.messages)
  ) {
    return jsonError(400, 'Invalid request shape');
  }
  body.max_tokens = Math.min(Math.max(1, body.max_tokens), MAX_TOKENS_CAP);

  const upstream = await fetch(ANTHROPIC_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify(body),
  });

  return new Response(upstream.body, {
    status: upstream.status,
    headers: { 'Content-Type': 'application/json' },
  });
};

const jsonError = (status: number, message: string): Response =>
  new Response(JSON.stringify({ error: message }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
