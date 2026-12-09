import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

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
  if (BLOOD_GROUP_BANGLA_MAP[upper]) {
    return BLOOD_GROUP_BANGLA_MAP[upper];
  }
  const compact = upper.replace(/\s+/g, '');
  if (BLOOD_GROUP_BANGLA_MAP[compact]) {
    return BLOOD_GROUP_BANGLA_MAP[compact];
  }
  const signMatch = str.replace(/\s+/g, '');
  if (BLOOD_GROUP_BANGLA_MAP[signMatch]) {
    return BLOOD_GROUP_BANGLA_MAP[signMatch];
  }
  return '';
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = (process.env.NID_GEMINI_API_KEY || process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    throw Object.assign(
      new Error('Gemini API key is not configured on the server. Please check Settings > Secrets.'),
      { statusCode: 500 }
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

const NID_SCAN_MODELS = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen', 'gemini-3.1-flash-lite'];

const UNREADABLE_VALUE_RE =
  /^(n\/a|na|none|null|unknown|not visible|not available|not found|not clear|unclear|unreadable|illegible|blurry|front side|unable|cannot|missing|-+|—|নাই|নেই|পাওয়া যায়নি|পাওয়া যায়নি|দেখা যাচ্ছে না|বোঝা যাচ্ছে না|অস্পষ্ট|উল্লেখ নেই|নেই।|অজানা|তথ্য নেই|প্রযোজ্য নয়|প্রযোজ্য নয়|খালি|ফাঁকা|অনির্দিষ্ট)$/iu;

const UNREADABLE_SUBSTRING_RE =
  /(not\s*visible|not\s*available|not\s*found|not\s*clear|unable\s*to|cannot\s*(read|detect|see|understand)|unclear|unreadable|illegible|placeholder|example|sample|dummy|পাওয়া\s*যায়নি|পাওয়া\s*যায়নি|দেখা\s*যাচ্ছে\s*না|বোঝা\s*যাচ্ছে\s*না|পড়া\s*যাচ্ছে\s*না|পড়া\s*যাচ্ছে\s*না|উল্লেখ\s*নেই|সঠিক\s*তথ্য\s*নেই|তথ্য\s*পাওয়া\s*যায়নি|তথ্য\s*পাওয়া\s*যায়নি|অস্পষ্ট|উদাহরণ|নমুনা|অজানা|খালি\s*রাখা|\.\.\.|…|\*{3,}|x{3,}|\?{3,})/iu;

const FRONT_OR_HEADER_LEAK_RE =
  /(গণপ্রজাতন্ত্রী\s*বাংলাদেশ|জাতীয়\s*পরিচয়\s*পত্র|জাতীয়\s*পরিচয়\s*পত্র|নির্বাচন\s*কমিশন|date\s*of\s*birth|জন্ম\s*তারিখ|জন্মস্থান|প্রদানের\s*তারিখ|blood\s*group|রক্তের\s*গ্রুপ|signature|স্বাক্ষর|^(?:পিতা|মাতা|স্বামী|স্ত্রী)\s*[:ঃ-])/iu;

const GENERIC_CITY_ONLY_RE =
  /^(?:বাংলাদেশ|ঢাকা|কুমিল্লা|চট্টগ্রাম|সিলেট|রাজশাহী|খুলনা|বরিশাল|রংপুর|ময়মনসিংহ|ময়মনসিংহ)(?:\s*,\s*বাংলাদেশ)?$/u;

function cleanExtractedText(value: unknown): string {
  const str = String(value || '').trim();
  if (!str) return '';
  if (UNREADABLE_VALUE_RE.test(str) || UNREADABLE_SUBSTRING_RE.test(str)) {
    return '';
  }
  return str;
}

function cleanBanglaName(value: unknown): string {
  const cleaned = cleanExtractedText(value)
    .replace(/^নাম\s*[:ঃ-]?\s*/u, '')
    .trim();
  if (!cleaned || !/[\u0980-\u09FF]/.test(cleaned)) {
    return '';
  }
  return cleaned;
}

function cleanBanglaAddress(value: unknown, extractedName = ''): string {
  const cleaned = cleanExtractedText(value)
    .replace(/^স্থায়ী\s*ঠিকানা\s*[:ঃ-]?\s*/u, '')
    .replace(/^ঠিকানা\s*[:ঃ-]?\s*/u, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  if (
    UNREADABLE_VALUE_RE.test(cleaned) ||
    UNREADABLE_SUBSTRING_RE.test(cleaned) ||
    FRONT_OR_HEADER_LEAK_RE.test(cleaned) ||
    GENERIC_CITY_ONLY_RE.test(cleaned)
  ) {
    return '';
  }
  if (extractedName && cleaned === extractedName) {
    return '';
  }
  const strippedLabels = cleaned
    .replace(
      /(?:বাসা|হোল্ডিং|গ্রাম|রাস্তা|মহল্লা|ডাকঘর|পোস্ট|পোঃ|উপজেলা|থানা|জেলা|ওয়ার্ড|ওয়ার্ড|পৌরসভা|নং|রোড|সড়ক|সড়ক|সেক্টর|ব্লক|বাংলাদেশ|[:ঃ,.\-\/\s])/gu,
      ''
    )
    .trim();
  const remainingBangla = strippedLabels.match(/[\u0980-\u09FF]/g) || [];
  if (remainingBangla.length < 4) {
    return '';
  }
  const banglaLetters = cleaned.match(/[\u0980-\u09FF]/g) || [];
  if (banglaLetters.length < 8) {
    return '';
  }
  const tokens = cleaned.split(/[\s,]+/).filter(Boolean);
  if (tokens.length < 2) {
    return '';
  }
  return cleaned;
}

type FieldIssueCode =
  | 'ok'
  | 'front_only'
  | 'back_only'
  | 'blurry'
  | 'glare_or_dark'
  | 'cropped'
  | 'not_nid'
  | 'unreadable';

function isExplicitFalse(val: unknown): boolean {
  return val === false || String(val).trim().toLowerCase() === 'false';
}

function normalizeIssueCode(raw: unknown, fallback: FieldIssueCode): FieldIssueCode {
  const val = String(raw || '').trim().toLowerCase();
  if (val === 'none' || val === 'ok') return 'ok';
  if (val === 'front_only' || val === 'front-only' || val === 'missing_back') return 'front_only';
  if (val === 'back_only' || val === 'back-only' || val === 'missing_front') return 'back_only';
  if (val === 'blurry' || val === 'blur' || val === 'low_resolution' || val === 'low-resolution') return 'blurry';
  if (val === 'glare_or_dark' || val === 'glare' || val === 'dark' || val === 'shadow' || val === 'lighting') {
    return 'glare_or_dark';
  }
  if (val === 'cropped' || val === 'cut_off' || val === 'cutoff' || val === 'partial') return 'cropped';
  if (val === 'not_nid' || val === 'invalid_card' || val === 'not_id') return 'not_nid';
  if (val === 'unreadable' || val === 'unclear') return 'unreadable';
  return fallback;
}

function sanitizeReason(raw: unknown): string {
  const s = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!s || s.length > 180) return '';
  if (/^(none|n\/a|na|null|ok)$/i.test(s)) return '';
  return s;
}

async function runNidExtraction(
  ai: GoogleGenAI,
  imageParts: Array<{ inlineData: { mimeType: string; data: string } }>
) {
  let lastError: unknown;

  for (const model of NID_SCAN_MODELS) {
    try {
      return await ai.models.generateContent({
        model,
        contents: {
          parts: [
            ...imageParts,
            {
              text:
                'Read the provided Bangladesh National ID (NID) card image(s) strictly pixel-by-pixel. ' +
                'Extract ONLY these fields in Bangla and report any readability issue:\n' +
                '1. name: Cardholder full name in Bangla script (নাম). Never return English name, father name, or mother name.\n' +
                '2. nid: National ID Card number in Bangla digits (০-৯) only, no spaces or labels.\n' +
                '3. addressReadable: true ONLY if the permanent address (ঠিকানা) on the back of the NID card is visible in the image AND clearly legible word-for-word; false if only the front side is shown, or if the back side is blurry, dark, glared, cut off, or uncertain.\n' +
                '4. address: If addressReadable is true, copy the exact printed permanent address in Bangla (ঠিকানা) from the back of the card without the leading word "ঠিকানা:". If addressReadable is false or uncertain, return "".\n' +
                '5. frontIssue: One of "none", "back_only", "blurry", "glare_or_dark", "cropped", "not_nid", "unreadable".\n' +
                '6. addressIssue: One of "none", "front_only", "blurry", "glare_or_dark", "cropped", "not_nid", "unreadable".\n' +
                '7. reason: Short 1-sentence plain-English reason ONLY if any field could not be read (e.g. "Back-side address text is too blurry to read clearly." or "Only front side uploaded; back-side address is missing."). Return "" if all fields are clear.\n' +
                'CRITICAL ANTI-HALLUCINATION RULE: NEVER guess, invent, autocomplete, or generate any random/example Bangladesh address.'
            }
          ]
        },
        config: {
          temperature: 0,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are a strict, literal OCR extractor for Bangladesh National ID (NID) cards. Always return clean JSON strictly following the schema. Only copy characters clearly legible in the image(s). NEVER invent or guess an address. If the address is not visibly clear, set addressReadable=false, address="", and explain why in addressIssue and reason.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: {
                type: Type.STRING,
                description: 'Cardholder full name in Bangla script, or empty string "" if not visible.'
              },
              nid: {
                type: Type.STRING,
                description: 'NID number in Bangla digits (০-৯), or empty string "" if not visible.'
              },
              addressReadable: {
                type: Type.BOOLEAN,
                description:
                  'true ONLY if the permanent address (ঠিকানা) on the back side is visibly present and clearly legible word-for-word; otherwise false.'
              },
              address: {
                type: Type.STRING,
                description:
                  'Exact full address in Bangla without prefix ঠিকানা:, or empty string "" if addressReadable is false or not clearly legible.'
              },
              frontIssue: {
                type: Type.STRING,
                description:
                  'One of: none, back_only, blurry, glare_or_dark, cropped, not_nid, unreadable.'
              },
              addressIssue: {
                type: Type.STRING,
                description:
                  'One of: none, front_only, blurry, glare_or_dark, cropped, not_nid, unreadable.'
              },
              reason: {
                type: Type.STRING,
                description:
                  'Short 1-sentence plain-English reason if any field could not be extracted, or "" if all fields succeeded.'
              }
            },
            required: ['name', 'nid', 'addressReadable', 'address', 'frontIssue', 'addressIssue', 'reason']
          }
        }
      });
    } catch (err: unknown) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      const message = String((err as { message?: string })?.message || '');
      const retryNextModel =
        status === 429 ||
        status === 404 ||
        status === 503 ||
        /RESOURCE_EXHAUSTED|NOT_FOUND|UNAVAILABLE|ECONNRESET|ETIMEDOUT/i.test(message);
      if (retryNextModel) {
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.post('/api/nid-scan', async (req, res) => {
    try {
      const images = Array.isArray(req.body?.images) ? req.body.images : [];
      if (images.length === 0 || images.length > 2) {
        return res.status(400).json({
          ok: false,
          error: 'Please provide 1 or 2 NID card images (front and/or back).'
        });
      }

      const imageParts: Array<{ inlineData: { mimeType: string; data: string } }> = [];
      for (const item of images) {
        const mimeType = String(item?.mimeType || '').trim().toLowerCase();
        const data = String(item?.data || '').trim();
        if (!mimeType.startsWith('image/') || !data) {
          return res.status(400).json({
            ok: false,
            error: 'Invalid image payload. Please upload a valid photo of the NID card.'
          });
        }
        imageParts.push({
          inlineData: {
            mimeType,
            data
          }
        });
      }

      const rawReq = req as unknown as { raw?: { env?: { AI?: { run: (model: string, payload: unknown) => Promise<unknown> } } } };
      const cfEnv = rawReq.raw ? rawReq.raw.env : null;
      let parsedData: {
        name?: string;
        nid?: string;
        address?: string;
        addressReadable?: unknown;
        address_readable?: unknown;
        frontIssue?: unknown;
        front_issue?: unknown;
        addressIssue?: unknown;
        address_issue?: unknown;
        reason?: unknown;
      } = {};

      if (cfEnv && cfEnv.AI && typeof cfEnv.AI.run === 'function') {
        const imageBase64 = 'data:' + imageParts[0].inlineData.mimeType + ';base64,' + imageParts[0].inlineData.data;
        const aiRes = (await cfEnv.AI.run('@cf/meta/llama-3.2-11b-vision-instruct', {
          messages: [
            {
              role: 'system',
              content:
                'You are a strict literal NID card OCR extractor for Bangladesh. Return JSON with name, nid, address_readable, address, front_issue, address_issue, and reason. If address is not clearly legible, set address_readable=false, address="", and specify address_issue and reason. Never invent an address.'
            },
            {
              role: 'user',
              content:
                'Extract name (নাম), nid (জাতীয় পরিচয়পত্র নং), address_readable (boolean), address (ঠিকানা), front_issue, address_issue, and reason from this NID card. Return valid JSON only.'
            }
          ],
          image: imageBase64,
          temperature: 0
        })) as { response?: string };
        const textResp = String(aiRes?.response || '{}');
        try {
          parsedData = JSON.parse(textResp);
        } catch {
          const match = textResp.match(/\{[\s\S]*\}/);
          if (match) {
            parsedData = JSON.parse(match[0]);
          }
        }
      } else {
        const ai = getGeminiClient();
        const response = await runNidExtraction(ai, imageParts);
        const rawText = (response.text ?? '{}').trim();
        try {
          parsedData = JSON.parse(rawText);
        } catch {
          const match = rawText.match(/\{[\s\S]*\}/);
          if (match) {
            parsedData = JSON.parse(match[0]);
          }
        }
      }

      const cleanedName = cleanBanglaName(parsedData.name);
      const cleanedNid = normalizeNidNumber(cleanExtractedText(parsedData.nid));
      const addressUnreadable =
        isExplicitFalse(parsedData.addressReadable) || isExplicitFalse(parsedData.address_readable);
      const cleanedAddress = addressUnreadable ? '' : cleanBanglaAddress(parsedData.address, cleanedName);

      const rawFrontIssue = normalizeIssueCode(parsedData.frontIssue ?? parsedData.front_issue, 'unreadable');
      const rawAddressIssue = normalizeIssueCode(
        parsedData.addressIssue ?? parsedData.address_issue,
        'unreadable'
      );

      const frontStatus: FieldIssueCode =
        cleanedName && cleanedNid ? 'ok' : rawFrontIssue === 'ok' ? 'unreadable' : rawFrontIssue;
      const addressStatus: FieldIssueCode = cleanedAddress
        ? 'ok'
        : rawAddressIssue === 'ok'
          ? 'unreadable'
          : rawAddressIssue;

      return res.json({
        ok: true,
        data: {
          name: cleanedName,
          nid: cleanedNid,
          address: cleanedAddress
        },
        diagnostics: {
          addressStatus,
          frontStatus,
          reason: sanitizeReason(parsedData.reason)
        }
      });
    } catch (err: unknown) {
      const statusCode = (err as { statusCode?: number; status?: number })?.statusCode ||
        (err as { status?: number })?.status ||
        500;
      const rawMessage = String((err as { message?: string })?.message || 'Failed to scan NID card.');
      let friendlyMessage = rawMessage;

      if (
        statusCode === 401 ||
        statusCode === 403 ||
        /API_KEY_INVALID|API key not valid|PERMISSION_DENIED|UNAUTHENTICATED/i.test(rawMessage)
      ) {
        friendlyMessage =
          'Gemini API key error. Please check your NID_GEMINI_API_KEY in the Settings > Secrets panel.';
      } else if (statusCode === 400) {
        friendlyMessage = 'Could not read that image. Please take a clearer photo and try again.';
      } else if (statusCode === 429 || /RESOURCE_EXHAUSTED/i.test(rawMessage)) {
        const retryMatch = rawMessage.match(/retry in\s+([0-9]+(?:\.[0-9]+)?s?)/i);
        if (/limit:\s*0\b/i.test(rawMessage)) {
          friendlyMessage =
            'Free-tier quota is 0 for this API key project. Check the key on aistudio.google.com or wait until quota activates.';
        } else if (retryMatch) {
          friendlyMessage =
            'Free-tier rate limit reached. Please wait ' + retryMatch[1] + ' and try again.';
        } else {
          friendlyMessage =
            'Free-tier quota/rate limit reached on your API key (' +
            rawMessage.slice(0, 140) +
            ').';
        }
      } else if (statusCode === 503 || /UNAVAILABLE/i.test(rawMessage)) {
        friendlyMessage = 'Gemini servers are temporarily busy right now. Please try again in a few seconds.';
      }

      console.error('NID scan error:', err);
      const safeHttpStatus =
        statusCode === 502 || statusCode === 503 || statusCode === 504
          ? 429
          : statusCode >= 400 && statusCode < 600
            ? statusCode
            : 500;
      return res.status(safeHttpStatus).json({
        ok: false,
        error: friendlyMessage
      });
    }
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      hasCustomNidKey: Boolean((process.env.NID_GEMINI_API_KEY || '').trim()),
      hasDefaultKey: Boolean((process.env.GEMINI_API_KEY || '').trim())
    });
  });

  app.use('/api', (err: { status?: number; statusCode?: number; message?: string }, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const status = err?.statusCode || err?.status || 500;
    res.status(status).json({
      ok: false,
      error: status === 413 ? 'Image is too large. Please try a smaller photo.' : err?.message || 'Server error.'
    });
  });

  const distDir = path.resolve(__dirname, 'dist');
  const hasBuiltDist = fs.existsSync(path.join(distDir, 'index.html'));
  const useStaticProd =
    process.env.NODE_ENV === 'production' ||
    (process.env.NODE_ENV !== 'development' && hasBuiltDist);

  if (!useStaticProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
