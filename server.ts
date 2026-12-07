import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const BANGLA_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

const BLOOD_GROUP_BANGLA_MAP: Record<string, string> = {
  'A+': 'এ+',
  'A +': 'এ+',
  'A POSITIVE': 'এ+',
  'A-': 'এ-',
  'A -': 'এ-',
  'A NEGATIVE': 'এ-',
  'B+': 'বি+',
  'B +': 'বি+',
  'B POSITIVE': 'বি+',
  'B-': 'বি-',
  'B -': 'বি-',
  'B NEGATIVE': 'বি-',
  'O+': 'ও+',
  'O +': 'ও+',
  'O POSITIVE': 'ও+',
  'O-': 'ও-',
  'O -': 'ও-',
  'O NEGATIVE': 'ও-',
  'AB+': 'এবি+',
  'AB +': 'এবি+',
  'AB POSITIVE': 'এবি+',
  'AB-': 'এবি-',
  'AB -': 'এবি-',
  'AB NEGATIVE': 'এবি-'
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
  if (/^(এবি|এ|বি|ও)[+-]$/.test(str.replace(/\s+/g, ''))) {
    return str.replace(/\s+/g, '');
  }
  return '';
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = (process.env.NID_GEMINI_API_KEY || process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    throw Object.assign(
      new Error('Gemini API key is not configured on the server. Please check Settings > Secrets.'),
      { statusCode: 503 }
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

async function generateWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      const message = String((err as { message?: string })?.message || '');
      const retryable =
        status === 429 ||
        status === 503 ||
        /RESOURCE_EXHAUSTED|UNAVAILABLE|ECONNRESET|ETIMEDOUT/i.test(message);
      if (!retryable || attempt === maxRetries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * Math.pow(2, attempt)));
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

      const ai = getGeminiClient();

      const response = await generateWithRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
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
                  'If any field is not visible in the provided side(s) of the NID card, return "" for that field. Never guess.'
              }
            ]
          },
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            systemInstruction:
              'You are an accurate OCR extractor for Bangladesh National ID (NID) cards. Always return clean JSON strictly following the schema with all values in Bangla. Leave unseen fields as empty strings "".',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                name: {
                  type: Type.STRING,
                  description: 'Cardholder full name in Bangla script, or empty string if not visible.'
                },
                nid: {
                  type: Type.STRING,
                  description: 'NID number in Bangla digits (০-৯), or empty string if not visible.'
                },
                address: {
                  type: Type.STRING,
                  description: 'Full address in Bangla without prefix ঠিকানা:, or empty string if not visible.'
                },
                bloodGroup: {
                  type: Type.STRING,
                  description: 'Blood group in Bangla (e.g. বি+, ও+) ONLY if printed on card, otherwise "".'
                }
              },
              required: ['name', 'nid', 'address', 'bloodGroup']
            }
          }
        })
      );

      const rawText = (response.text ?? '{}').trim();
      let parsed: Record<string, unknown> = {};
      try {
        parsed = JSON.parse(rawText);
      } catch {
        const match = rawText.match(/\{[\s\S]*\}/);
        if (match) {
          parsed = JSON.parse(match[0]);
        }
      }

      const cleanedName = String(parsed.name || '')
        .replace(/^নাম\s*[:ঃ-]?\s*/u, '')
        .trim();
      const cleanedNid = normalizeNidNumber(parsed.nid);
      const cleanedAddress = String(parsed.address || '')
        .replace(/^ঠিকানা\s*[:ঃ-]?\s*/u, '')
        .trim();
      const cleanedBloodGroup = normalizeBloodGroup(parsed.bloodGroup);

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

      if (statusCode === 403 || statusCode === 400 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(rawMessage)) {
        friendlyMessage =
          'Gemini API key error. Please check your GEMINI_API_KEY in the Settings > Secrets panel.';
      } else if (statusCode === 429 || /RESOURCE_EXHAUSTED/i.test(rawMessage)) {
        friendlyMessage = 'AI scanner is busy right now. Please wait a few seconds and try again.';
      }

      console.error('NID scan error:', err);
      return res.status(statusCode >= 400 && statusCode < 600 ? statusCode : 500).json({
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

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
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
