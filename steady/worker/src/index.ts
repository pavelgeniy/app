/**
 * Steady food API: receives a meal photo from the app, asks Claude to estimate
 * foods, portions, protein and calories, and returns structured JSON.
 * The Anthropic API key lives only here (a Worker secret), never in the app.
 */
import Anthropic from '@anthropic-ai/sdk';

import { handlePage } from './pages';

export interface Env {
  ANTHROPIC_API_KEY: string;
  /** Shared token the app sends in the x-app-token header, to keep strangers off the endpoint. */
  APP_TOKEN: string;
  /** Contact address shown on the privacy, terms and support pages (wrangler.toml [vars]). */
  SUPPORT_EMAIL?: string;
  /** Per-device rate limit for /food, so a leaked token cannot run up the AI bill. */
  FOOD_LIMITER?: RateLimit;
}

const MAX_IMAGE_BYTES = 4_000_000; // base64 length cap (~3 MB JPEG)

const SYSTEM = `You estimate the nutrition of a meal from one photo for a protein and food log.
Identify each distinct food or drink you can see. For each, give a short plain name, a portion in US household units (e.g. "3 eggs", "1 cup", "6 oz"), estimated protein in grams and calories in kcal.
Estimate realistic portions from the plate size and context. Round protein to whole grams and calories to the nearest 10.
If the photo shows no food, return an empty items list and set note to a short explanation.
This is a wellness log, not medical or dietary advice.`;

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['meal_name', 'items', 'note'],
  properties: {
    meal_name: { type: 'string', description: 'Short name of the whole meal' },
    note: { type: 'string', description: 'Empty string, or a short caveat if the photo is unclear' },
    items: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['name', 'portion', 'protein_g', 'kcal'],
        properties: {
          name: { type: 'string' },
          portion: { type: 'string' },
          protein_g: { type: 'integer' },
          kcal: { type: 'integer' },
        },
      },
    },
  },
} as const;

export type FoodEstimate = {
  meal_name: string;
  note: string;
  items: { name: string; portion: string; protein_g: number; kcal: number }[];
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === 'GET') {
      const page = handlePage(url.pathname, env.SUPPORT_EMAIL ?? '');
      if (page) return page;
    }
    if (request.method !== 'POST' || url.pathname !== '/food') {
      return json({ error: 'not_found' }, 404);
    }
    if (!env.APP_TOKEN || request.headers.get('x-app-token') !== env.APP_TOKEN) {
      return json({ error: 'unauthorized' }, 401);
    }
    if (env.FOOD_LIMITER) {
      const who = request.headers.get('cf-connecting-ip') ?? 'unknown';
      const { success } = await env.FOOD_LIMITER.limit({ key: who });
      if (!success) return json({ error: 'too_many_requests' }, 429);
    }

    let image: string;
    try {
      const body = (await request.json()) as { image_base64?: unknown };
      if (typeof body.image_base64 !== 'string' || body.image_base64.length === 0) {
        return json({ error: 'image_base64 is required' }, 400);
      }
      image = body.image_base64;
    } catch {
      return json({ error: 'invalid_json' }, 400);
    }
    if (image.length > MAX_IMAGE_BYTES) {
      return json({ error: 'image_too_large' }, 413);
    }

    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });

    try {
      const response = await client.beta.messages.create({
        model: 'claude-opus-5-5',
        max_tokens: 2000,
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        output_config: {
          effort: 'low',
          format: { type: 'json_schema', schema: SCHEMA },
        },
        system: SYSTEM,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: image } },
              { type: 'text', text: 'Estimate this meal.' },
            ],
          },
        ],
      });

      if (response.stop_reason === 'refusal') {
        return json({ error: 'not_recognized' }, 422);
      }
      const text = response.content.find((b) => b.type === 'text');
      if (!text || text.type !== 'text') {
        return json({ error: 'no_result' }, 502);
      }
      const estimate = JSON.parse(text.text) as FoodEstimate;
      return json(estimate);
    } catch (error) {
      if (error instanceof Anthropic.RateLimitError) {
        return json({ error: 'busy_try_again' }, 503);
      }
      if (error instanceof Anthropic.APIError) {
        console.error('Anthropic API error', error.status, error.message);
        return json({ error: 'upstream_error' }, 502);
      }
      console.error('Unexpected error', error);
      return json({ error: 'internal_error' }, 500);
    }
  },
};
