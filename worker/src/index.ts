/**
 * Clearlab API: receives photos or a PDF of a lab report from the app, asks
 * Claude to read every value and explain it in the user's language, and
 * returns structured JSON. Nothing is stored. The Anthropic API key lives only
 * here (a Worker secret), never in the app.
 */
import Anthropic from '@anthropic-ai/sdk';

import { handlePage } from './pages';

export interface Env {
  ANTHROPIC_API_KEY: string;
  /** Shared token the app sends in the x-app-token header, to keep strangers off the endpoint. */
  APP_TOKEN: string;
  /** Contact address shown on the privacy, terms and support pages (wrangler.toml [vars]). */
  SUPPORT_EMAIL?: string;
  /** Per-address rate limit for /analyze, so a leaked token cannot run up the AI bill. */
  ANALYZE_LIMITER?: RateLimit;
}

const MAX_FILES = 5;
const MAX_TOTAL_BASE64 = 14_000_000; // ~10 MB of files
const MEDIA_TYPES = ['image/jpeg', 'image/png', 'application/pdf'] as const;
type MediaType = (typeof MEDIA_TYPES)[number];

const CATEGORIES = [
  'blood_count', 'metabolic', 'diabetes', 'lipids', 'liver', 'kidney', 'thyroid',
  'hormones', 'vitamins_minerals', 'iron', 'inflammation', 'urine', 'other',
];

function system(language: string): string {
  return `You read medical laboratory reports (blood, urine and similar tests) and explain them to a patient in plain, calm, friendly ${language}.

Reading:
- Extract every test result you can read on all pages, exactly as printed: test name, result, unit, and the reference range printed by the lab. Do not invent values or ranges. If a range is not printed, leave ref_low/ref_high null and ref_text empty.
- value: the numeric result as a number (use "." for decimals); null for non-numeric results such as "Negative". value_text: the result as printed, including signs like "<" or ">".
- standard_name: the common English name of the test (e.g. "LDL cholesterol", "Hemoglobin", "TSH") so results can be compared across reports in different languages.
- flag: "low" or "high" when the value is below or above the printed range or the lab marked it; "abnormal" for an out-of-range non-numeric result; "normal" when within range; "unknown" when there is no range.
- collected_date: the sample collection date (or report date) as YYYY-MM-DD, or "" if not visible. lab_name: the laboratory name, or "".
- Keep test names (name) as printed on the report. Do not include the patient's name, address, ID numbers or doctor's name anywhere in the output.

Explaining (write all explanations, the summary and questions in ${language}):
- explanation: 2–3 short sentences: what the test measures, and what this particular result commonly means in general terms. For values outside the range, mention common, usually harmless reasons as well as reasons a doctor might check, without alarming or diagnosing.
- summary: 3–5 sentences for the whole report: what looks fine and which values are worth discussing with a doctor.
- questions_for_doctor: 2–5 specific questions the patient could ask their doctor about this report.
- see_doctor_soon: true only if any value is far outside the range in a way that usually needs prompt medical attention (for example very high potassium, very low hemoglobin, very high glucose); otherwise false.

Safety: this is educational information, not a diagnosis or treatment. Never name a definite disease as the cause, never recommend medicines, doses or stopping treatment. Encourage discussing results with a healthcare professional. Reference ranges vary between labs.

If the files are not a lab report, set is_lab_report to false and return empty fields.`;
}

const nullableNumber = { anyOf: [{ type: 'number' }, { type: 'null' }] };

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['is_lab_report', 'lab_name', 'collected_date', 'summary', 'questions_for_doctor', 'see_doctor_soon', 'markers'],
  properties: {
    is_lab_report: { type: 'boolean' },
    lab_name: { type: 'string' },
    collected_date: { type: 'string' },
    summary: { type: 'string' },
    questions_for_doctor: { type: 'array', items: { type: 'string' } },
    see_doctor_soon: { type: 'boolean' },
    markers: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['name', 'standard_name', 'value_text', 'value', 'unit', 'ref_low', 'ref_high', 'ref_text', 'flag', 'category', 'explanation'],
        properties: {
          name: { type: 'string' },
          standard_name: { type: 'string' },
          value_text: { type: 'string' },
          value: nullableNumber,
          unit: { type: 'string' },
          ref_low: nullableNumber,
          ref_high: nullableNumber,
          ref_text: { type: 'string' },
          flag: { type: 'string', enum: ['normal', 'low', 'high', 'abnormal', 'unknown'] },
          category: { type: 'string', enum: CATEGORIES },
          explanation: { type: 'string' },
        },
      },
    },
  },
} as const;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

type InFile = { media_type: MediaType; data: string };

function parseBody(body: unknown): { files: InFile[]; language: string } | string {
  if (!body || typeof body !== 'object') return 'invalid_body';
  const b = body as { files?: unknown; language?: unknown };
  const language = typeof b.language === 'string' && /^[A-Za-z ]{2,20}$/.test(b.language) ? b.language : 'English';
  if (!Array.isArray(b.files) || b.files.length === 0 || b.files.length > MAX_FILES) return 'files_required';
  const files: InFile[] = [];
  for (const f of b.files as { media_type?: unknown; data?: unknown }[]) {
    if (!MEDIA_TYPES.includes(f?.media_type as MediaType) || typeof f.data !== 'string' || !f.data) return 'invalid_file';
    files.push({ media_type: f.media_type as MediaType, data: f.data });
  }
  return { files, language };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === 'GET') {
      const page = handlePage(url.pathname, env.SUPPORT_EMAIL ?? '');
      if (page) return page;
    }
    if (request.method !== 'POST' || url.pathname !== '/analyze') return json({ error: 'not_found' }, 404);
    if (!env.APP_TOKEN || request.headers.get('x-app-token') !== env.APP_TOKEN) return json({ error: 'unauthorized' }, 401);
    if (env.ANALYZE_LIMITER) {
      const who = request.headers.get('cf-connecting-ip') ?? 'unknown';
      const { success } = await env.ANALYZE_LIMITER.limit({ key: who });
      if (!success) return json({ error: 'too_many_requests' }, 429);
    }

    let parsed: ReturnType<typeof parseBody>;
    try {
      parsed = parseBody(await request.json());
    } catch {
      return json({ error: 'invalid_json' }, 400);
    }
    if (typeof parsed === 'string') return json({ error: parsed }, 400);
    const total = parsed.files.reduce((n, f) => n + f.data.length, 0);
    if (total > MAX_TOTAL_BASE64) return json({ error: 'too_large' }, 413);

    const content: Anthropic.Beta.BetaContentBlockParam[] = parsed.files.map((f) =>
      f.media_type === 'application/pdf'
        ? { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: f.data } }
        : { type: 'image', source: { type: 'base64', media_type: f.media_type, data: f.data } },
    );
    content.push({ type: 'text', text: `Read this lab report (${parsed.files.length} file(s)) and explain it in ${parsed.language}.` });

    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    try {
      const response = await client.beta.messages.create({
        model: 'claude-opus-5-5',
        max_tokens: 16000,
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        output_config: { effort: 'medium', format: { type: 'json_schema', schema: SCHEMA } },
        system: system(parsed.language),
        messages: [{ role: 'user', content }],
      });
      if (response.stop_reason === 'refusal') return json({ error: 'not_recognized' }, 422);
      if (response.stop_reason === 'max_tokens') return json({ error: 'too_long' }, 413);
      const text = response.content.find((b) => b.type === 'text');
      if (!text || text.type !== 'text') return json({ error: 'no_result' }, 502);
      const result = JSON.parse(text.text) as { is_lab_report: boolean; markers: unknown[] };
      if (!result.is_lab_report || result.markers.length === 0) return json({ error: 'not_recognized' }, 422);
      return json(result);
    } catch (error) {
      if (error instanceof Anthropic.RateLimitError) return json({ error: 'busy_try_again' }, 503);
      if (error instanceof Anthropic.APIError) {
        console.error('Anthropic API error', error.status, error.message);
        return json({ error: 'upstream_error' }, 502);
      }
      console.error('Unexpected error', error);
      return json({ error: 'internal_error' }, 500);
    }
  },
};
