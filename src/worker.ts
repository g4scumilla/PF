interface WorkersAiBinding {
  run(model: string, input: Record<string, unknown>): Promise<unknown>;
}

interface AssetsBinding {
  fetch(request: Request): Promise<Response>;
}

export interface WorkerEnv {
  AI?: WorkersAiBinding;
  ASSETS: AssetsBinding;
  NID_GEMINI_API_KEY?: string;
  GEMINI_API_KEY?: string;
}

interface ImageInput {
  mimeType: string;
  data: string;
}

interface ExtractedNidFields {
  name: string;
  nid: string;
  address: string;
  bloodGroup: string;
}

const BANGLA_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

const BLOOD_GROUP_BANGLA_MAP: Record<string, string> = {
  'A+': 'এ পজিটিভ',
  'A +': 'এ পজিটিভ',
  'A POSITIVE': 'এ পজিটিভ',
  'A-': 'এ নেগেটিভ',
  'A -': 'এ নেগেটিভ',
  'A NEGATIVE': 'এ নেগেটিভ',
  'B+': 'বি পজিটিভ',
  'B +': 'বি পজিটিভ',
  'B POSITIVE': 'বি পজিটিভ',
  'B-': 'বি নেগেটিভ',
  'B -': 'বি নেগেটিভ',
  'B NEGATIVE': 'বি নেগেটিভ',
  'O+': 'ও পজিটিভ',
  'O +': 'ও পজিটিভ',
  'O POSITIVE': 'ও পজিটিভ',
  'O-': 'ও নেগেটিভ',
  'O -': 'ও নেগেটিভ',
  'O NEGATIVE': 'ও নেগেটিভ',
  'AB+': 'এবি পজিটিভ',
  'AB +': 'এবি পজিটিভ',
  'AB POSITIVE': 'এবি পজিটিভ',
  'AB-': 'এবি নেগেটিভ',
  'AB -': 'এবি নেগেটিভ',
  'AB NEGATIVE': 'এবি নেগেটিভ',
  'এ+': 'এ পজিটিভ',
  'এ-': 'এ নেগেটিভ',
  'বি+': 'বি পজিটিভ',
  'বি-': 'বি নেগেটিভ',
  'ও+': 'ও পজিটিভ',
  'ও-': 'ও নেগেটিভ',
  'এবি+': 'এবি পজিটিভ',
  'এবি-': 'এবি নেগেটিভ',
  'এ পজিটিভ': 'এ পজিটিভ',
  'এ পিজিটিভ': 'এ পজিটিভ',
  'এ পজেটিভ': 'এ পজিটিভ',
  'এ নেগেটিভ': 'এ নেগেটিভ',
  'এ নেগেটীভ': 'এ নেগেটিভ',
  'বি পজিটিভ': 'বি পজিটিভ',
  'বি পিজিটিভ': 'বি পজিটিভ',
  'বি পজেটিভ': 'বি পজিটিভ',
  'বি নেগেটিভ': 'বি নেগেটিভ',
  'বি নেগেটীভ': 'বি নেগেটিভ',
  'ও পজিটিভ': 'ও পজিটিভ',
  'ও পিজিটিভ': 'ও পজিটিভ',
  'ও পজেটিভ': 'ও পজিটিভ',
  'ও নেগেটিভ': 'ও নেগেটিভ',
  'ও নেগেটীভ': 'ও নেগেটিভ',
  'এবি পজিটিভ': 'এবি পজিটিভ',
  'এবি পিজিটিভ': 'এবি পজিটিভ',
  'এবি পজেটিভ': 'এবি পজিটিভ',
  'এবি নেগেটিভ': 'এবি নেগেটিভ',
  'এবি নেগেটীভ': 'এবি নেগেটিভ'
};

const NID_EXTRACTION_PROMPT =
  'Read the provided Bangladesh National ID (NID) card image(s) carefully. ' +
  'Extract ONLY these 4 fields in Bangla and return ONLY valid JSON with keys "name", "nid", "address", "bloodGroup":\n' +
  '1. "name": Cardholder full name in Bangla script (নাম). Never return English name, father name, or mother name.\n' +
  '2. "nid": National ID Card number in Bangla digits (০-৯) only, no spaces or labels.\n' +
  '3. "address": Permanent address in Bangla (ঠিকানা) without the leading word "ঠিকানা:".\n' +
  '4. "bloodGroup": Blood group (e.g., "A+", "B+", "O+", "AB+", or Bangla "এ+", "ও+") ONLY if clearly visible on the card; otherwise "".\n' +
  'If any field is not visible in the image(s), return "" (empty string, never "N/A"). Return ONLY raw JSON.';

function toBanglaDigits(value: string): string {
  return String(value || '').replace(/[0-9]/g, (d) => BANGLA_DIGITS[Number(d)]);
}

function normalizeNidNumber(raw: unknown): string {
  const str = String(raw || '').trim();
  if (!str) return '';
  const banglaConverted = toBanglaDigits(str);
  const digitsOnly = banglaConverted.replace(/[^০-৯]/g, '');
  return digitsOnly || banglaConverted;
}

function normalizeBloodGroup(raw: unknown): string {
  const str = String(raw || '').trim();
  if (!str) return '';
  const upper = str.toUpperCase().replace(/\s+/g, ' ').trim();
  if (BLOOD_GROUP_BANGLA_MAP[upper]) return BLOOD_GROUP_BANGLA_MAP[upper];
  const compact = upper.replace(/\s+/g, '');
  if (BLOOD_GROUP_BANGLA_MAP[compact]) return BLOOD_GROUP_BANGLA_MAP[compact];
  const signMatch = str.replace(/\s+/g, '');
  if (BLOOD_GROUP_BANGLA_MAP[signMatch]) return BLOOD_GROUP_BANGLA_MAP[signMatch];
  return '';
}

function cleanExtractedText(value: unknown): string {
  const str = String(value || '').trim();
  if (!str) return '';
  if (/^(n\/a|na|none|null|unknown|not visible|not available|-+|—|নাই|নেই|পাওয়া যায়নি)$/iu.test(str)) {
    return '';
  }
  return str;
}

function parseJsonFromAiResponse(raw: unknown): Partial<ExtractedNidFields> {
  if (!raw) return {};
  if (typeof raw === 'object' && !Array.isArray(raw)) {
    const obj = raw as Record<string, unknown>;
    if ('name' in obj || 'nid' in obj || 'address' in obj || 'bloodGroup' in obj) {
      return obj as Partial<ExtractedNidFields>;
    }
    if (typeof obj.response === 'string') {
      return parseJsonFromAiResponse(obj.response);
    }
    if (obj.response && typeof obj.response === 'object') {
      return obj.response as Partial<ExtractedNidFields>;
    }
    if (Array.isArray(obj.choices) && obj.choices[0]) {
      const choice = obj.choices[0] as { message?: { content?: unknown } };
      return parseJsonFromAiResponse(choice.message?.content);
    }
  }
  const text = String(raw).trim();
  if (!text) return {};
  const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  try {
    return JSON.parse(cleaned) as Partial<ExtractedNidFields>;
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]) as Partial<ExtractedNidFields>;
      } catch {
        return {};
      }
    }
  }
  return {};
}

function base64ToByteArray(base64: string): number[] {
  const binary = atob(base64);
  const bytes = new Array<number>(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function finalizeFields(parsed: Partial<ExtractedNidFields>): ExtractedNidFields {
  return {
    name: cleanExtractedText(parsed.name)
      .replace(/^নাম\s*[:ঃ-]?\s*/u, '')
      .trim(),
    nid: normalizeNidNumber(cleanExtractedText(parsed.nid)),
    address: cleanExtractedText(parsed.address)
      .replace(/^ঠিকানা\s*[:ঃ-]?\s*/u, '')
      .trim(),
    bloodGroup: normalizeBloodGroup(cleanExtractedText(parsed.bloodGroup))
  };
}

function mergeFields(base: ExtractedNidFields, incoming: ExtractedNidFields): ExtractedNidFields {
  return {
    name: base.name || incoming.name,
    nid: base.nid || incoming.nid,
    address: base.address || incoming.address,
    bloodGroup: base.bloodGroup || incoming.bloodGroup
  };
}

function hasAnyField(fields: ExtractedNidFields): boolean {
  return Boolean(fields.name || fields.nid || fields.address || fields.bloodGroup);
}

async function runWorkersAiVision(ai: WorkersAiBinding, images: ImageInput[]): Promise<ExtractedNidFields> {
  const imageParts = images.map((img) => ({
    type: 'image_url',
    image_url: {
      url: `data:${img.mimeType};base64,${img.data}`
    }
  }));

  const messagesPayload = {
    messages: [
      {
        role: 'system',
        content:
          'You are an accurate OCR extractor for Bangladesh National ID (NID) cards. Always return ONLY valid JSON with Bangla values for name, nid, address, and bloodGroup.'
      },
      {
        role: 'user',
        content: [{ type: 'text', text: NID_EXTRACTION_PROMPT }, ...imageParts]
      }
    ],
    max_tokens: 512,
    temperature: 0.1
  };

  const visionModels = [
    '@cf/meta/llama-4-scout-17b-16e-instruct',
    '@cf/meta/llama-3.2-11b-vision-instruct',
    '@cf/mistralai/mistral-small-3.1-24b-instruct'
  ];

  let lastError: unknown = null;

  for (const model of visionModels) {
    try {
      const rawRes = await ai.run(model, messagesPayload);
      const result = finalizeFields(parseJsonFromAiResponse(rawRes));
      if (hasAnyField(result)) {
        return result;
      }
    } catch (err) {
      lastError = err;
      const msg = String((err as { message?: string })?.message || err || '');

      if (/5016|agree|license|acceptable use/i.test(msg)) {
        try {
          await ai.run(model, { prompt: 'agree' });
          const retryRes = await ai.run(model, messagesPayload);
          const result = finalizeFields(parseJsonFromAiResponse(retryRes));
          if (hasAnyField(result)) {
            return result;
          }
        } catch (agreeErr) {
          lastError = agreeErr;
        }
      }

      if (model === '@cf/meta/llama-3.2-11b-vision-instruct') {
        try {
          let combined: ExtractedNidFields = { name: '', nid: '', address: '', bloodGroup: '' };
          for (const img of images) {
            const rawSingle = await ai.run(model, {
              prompt: NID_EXTRACTION_PROMPT,
              image: base64ToByteArray(img.data),
              max_tokens: 512,
              temperature: 0.1
            });
            combined = mergeFields(combined, finalizeFields(parseJsonFromAiResponse(rawSingle)));
          }
          if (hasAnyField(combined)) {
            return combined;
          }
        } catch (singleErr) {
          lastError = singleErr;
        }
      }
    }
  }

  if (lastError) {
    throw lastError;
  }

  return { name: '', nid: '', address: '', bloodGroup: '' };
}

async function runGeminiRestFallback(apiKey: string, images: ImageInput[]): Promise<ExtractedNidFields> {
  const models = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
  let lastError: unknown = null;

  for (const model of models) {
    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  ...images.map((img) => ({
                    inlineData: { mimeType: img.mimeType, data: img.data }
                  })),
                  { text: NID_EXTRACTION_PROMPT }
                ]
              }
            ],
            generationConfig: {
              responseMimeType: 'application/json'
            }
          })
        }
      );

      if (!resp.ok) {
        lastError = new Error(`Gemini API HTTP ${resp.status}`);
        continue;
      }

      const body = (await resp.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = body.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      return finalizeFields(parseJsonFromAiResponse(text));
    } catch (err) {
      lastError = err;
    }
  }

  if (lastError) throw lastError;
  return { name: '', nid: '', address: '', bloodGroup: '' };
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/health') {
      return Response.json({
        ok: true,
        runtime: 'cloudflare-workers',
        hasWorkersAi: Boolean(env.AI),
        hasGeminiKey: Boolean((env.NID_GEMINI_API_KEY || env.GEMINI_API_KEY || '').trim())
      });
    }

    if (url.pathname === '/api/nid-scan') {
      if (request.method !== 'POST') {
        return Response.json({ ok: false, error: 'Method not allowed.' }, { status: 405 });
      }

      try {
        const body = (await request.json().catch(() => null)) as {
          images?: Array<{ mimeType?: string; data?: string }>;
        } | null;

        const rawImages = Array.isArray(body?.images) ? body.images : [];
        if (rawImages.length === 0 || rawImages.length > 2) {
          return Response.json(
            { ok: false, error: 'Please provide 1 or 2 NID card images (front and/or back).' },
            { status: 400 }
          );
        }

        const images: ImageInput[] = [];
        for (const item of rawImages) {
          const mimeType = String(item?.mimeType || '').trim().toLowerCase();
          const data = String(item?.data || '').trim();
          if (!mimeType.startsWith('image/') || !data) {
            return Response.json(
              { ok: false, error: 'Invalid image payload. Please upload a valid photo of the NID card.' },
              { status: 400 }
            );
          }
          images.push({ mimeType, data });
        }

        const geminiKey = (env.NID_GEMINI_API_KEY || env.GEMINI_API_KEY || '').trim();

        if (env.AI) {
          try {
            const data = await runWorkersAiVision(env.AI, images);
            return Response.json({ ok: true, provider: 'cloudflare-workers-ai', data });
          } catch (workersAiErr) {
            if (geminiKey) {
              const data = await runGeminiRestFallback(geminiKey, images);
              return Response.json({ ok: true, provider: 'gemini', data });
            }
            const errMsg = String((workersAiErr as { message?: string })?.message || 'Workers AI scan failed.');
            return Response.json(
              { ok: false, error: 'Cloudflare Workers AI error: ' + errMsg },
              { status: 500 }
            );
          }
        }

        if (geminiKey) {
          const data = await runGeminiRestFallback(geminiKey, images);
          return Response.json({ ok: true, provider: 'gemini', data });
        }

        return Response.json(
          {
            ok: false,
            error: 'Workers AI binding (AI) is not enabled in this Worker. Check wrangler.jsonc or Cloudflare dashboard bindings.'
          },
          { status: 500 }
        );
      } catch (err) {
        const message = String((err as { message?: string })?.message || 'Failed to scan NID card.');
        return Response.json({ ok: false, error: message }, { status: 500 });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
