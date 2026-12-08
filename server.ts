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

function cleanExtractedText(value: unknown): string {
  const str = String(value || '').trim();
  if (!str) return '';
  if (/^(n\/a|na|none|null|unknown|not visible|not available|-+|—|নাই|নেই|পাওয়া যায়নি)$/iu.test(str)) {
    return '';
  }
  return str;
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
                'Read the provided Bangladesh National ID (NID) card image(s) carefully. ' +
                'Extract ONLY these 4 fields in Bangla:\n' +
                '1. name: Cardholder full name in Bangla script (নাম). Never return English name, father name, or mother name.\n' +
                '2. nid: National ID Card number in Bangla digits (০-৯) only, no spaces or labels.\n' +
                '3. address: Permanent address in Bangla (ঠিকানা) without the leading word "ঠিকানা:".\n' +
                '4. bloodGroup: Blood group in Bangla (e.g., এ+, এ-, বি+, বি-, ও+, ও-, এবি+, এবি-) ONLY if clearly visible on the NID card; otherwise return empty string "".\n' +
                'If any field is not visible in the provided side(s) of the NID card, return "" (empty string, never "N/A"). Never guess.'
            }
          ]
        },
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are an accurate OCR extractor for Bangladesh National ID (NID) cards. Always return clean JSON strictly following the schema with all values in Bangla. Leave unseen fields as empty strings "". Never output "N/A".',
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
              address: {
                type: Type.STRING,
                description: 'Full address in Bangla without prefix ঠিকানা:, or empty string "" if not visible.'
              },
              bloodGroup: {
                type: Type.STRING,
                description: 'Blood group in Bangla (e.g. বি+, ও+) ONLY if printed on card, otherwise "".'
              }
            },
            required: ['name', 'nid', 'address', 'bloodGroup']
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
      let parsedData: { name?: string; nid?: string; address?: string; bloodGroup?: string } = {};

      if (cfEnv && cfEnv.AI && typeof cfEnv.AI.run === 'function') {
        const imageBase64 = 'data:' + imageParts[0].inlineData.mimeType + ';base64,' + imageParts[0].inlineData.data;
        const aiRes = (await cfEnv.AI.run('@cf/meta/llama-3.2-11b-vision-instruct', {
          messages: [
            { role: 'system', content: 'You are a precise NID card OCR extractor for Bangladesh. Return JSON with name, nid, address, bloodGroup in Bangla.' },
            { role: 'user', content: 'Extract name (নাম), nid (জাতীয় পরিচয়পত্র নং), address (ঠিকানা), and bloodGroup (রক্তের গ্রুপ) from this NID card in Bangla. Return valid JSON only.' }
          ],
          image: imageBase64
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

      const cleanedName = cleanExtractedText(parsedData.name)
        .replace(/^নাম\s*[:ঃ-]?\s*/u, '')
        .trim();
      const cleanedNid = normalizeNidNumber(cleanExtractedText(parsedData.nid));
      const cleanedAddress = cleanExtractedText(parsedData.address)
        .replace(/^ঠিকানা\s*[:ঃ-]?\s*/u, '')
        .trim();
      const cleanedBloodGroup = normalizeBloodGroup(cleanExtractedText(parsedData.bloodGroup));

      return res.json({
        ok: true,
        data: {
          name: cleanedName,
          nid: cleanedNid,
          address: cleanedAddress,
          bloodGroup: cleanedBloodGroup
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
