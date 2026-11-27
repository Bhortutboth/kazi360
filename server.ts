import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_ID = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sendAiUnavailable(res: Response, message: string, statusCode = 503) {
  res.status(statusCode).json({
    error: message,
    code: 'AI_UNAVAILABLE',
  });
}

function safeString(val: unknown, maxLen = 4000): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      aiConfigured: Boolean(getGeminiClient()),
      timestamp: new Date().toISOString(),
    });
  });

  // 1. Credential Document Extraction + 7. Plain-language Document Summary
  app.post('/api/ai/extract-credential', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      return sendAiUnavailable(res, 'Gemini AI service is not configured in this environment.');
    }

    const documentText = safeString(req.body?.documentText, 12000);
    const fileName = safeString(req.body?.fileName, 200);
    const mimeType = safeString(req.body?.mimeType, 80);
    const base64Data = safeString(req.body?.base64Data, 6000000);

    if (!documentText && !base64Data) {
      return res.status(400).json({ error: 'Provide document text or an uploaded file.' });
    }

    try {
      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

      if (base64Data && mimeType && (mimeType.startsWith('image/') || mimeType === 'application/pdf')) {
        parts.push({
          inlineData: {
            mimeType,
            data: base64Data,
          },
        });
      }

      parts.push({
        text: [
          `Extract factual structured fields from this credential document (filename: "${fileName || 'uploaded_document'}").`,
          'Rules:',
          '- Only extract facts explicitly stated in the document. If a field is missing or unclear, return "Not specified".',
          '- Never claim official external verification by a government or institution.',
          '- Provide a clear 2-sentence plain-language summary of what the document states.',
          documentText ? `\nDocument text:\n${documentText}` : '',
        ].join('\n'),
      });

      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: { parts },
        config: {
          systemInstruction:
            'You are a careful credential analyst for KAZI360. Extract only factual fields visible in the source text or image. Never invent institutions, dates, or official verification claims.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              documentType: { type: Type.STRING, description: 'e.g., University Degree, Diploma, Certificate, Transcript' },
              institution: { type: Type.STRING },
              qualification: { type: Type.STRING },
              candidateName: { type: Type.STRING },
              issueDate: { type: Type.STRING },
              graduationYear: { type: Type.STRING },
              relevantSkills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              plainSummary: { type: Type.STRING },
            },
            required: [
              'documentType',
              'institution',
              'qualification',
              'candidateName',
              'issueDate',
              'graduationYear',
              'relevantSkills',
              'plainSummary',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json({
        extracted: parsed,
        sourceProvenance: 'AI_EXTRACTED',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to analyze document';
      return sendAiUnavailable(res, `Gemini extraction error: ${msg}`, 502);
    }
  });

  // 2. Skill Evidence Summarization
  app.post('/api/ai/summarize-evidence', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      return sendAiUnavailable(res, 'Gemini AI service is not configured in this environment.');
    }

    const skillName = safeString(req.body?.skillName, 80);
    const evidenceItems = Array.isArray(req.body?.evidenceItems) ? req.body.evidenceItems.slice(0, 15) : [];

    if (!skillName || evidenceItems.length === 0) {
      return res.status(400).json({ error: 'Skill name and at least one evidence item are required.' });
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: `Summarize the supporting evidence for skill "${skillName}" based ONLY on these records:\n${JSON.stringify(evidenceItems)}\nKeep it concise (3 sentences max), factual, and explicitly distinguish between self-reported items, uploaded certificates, practical assessments, and portfolio projects. Never claim external verification unless stated.`,
        config: {
          systemInstruction: 'You write concise, trustworthy evidence briefs for hiring managers reviewing a KAZI360 Work Passport.',
        },
      });

      return res.json({ summary: (response.text ?? '').trim() });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to summarize evidence';
      return sendAiUnavailable(res, `Gemini summarization error: ${msg}`, 502);
    }
  });

  // 3. Work-Readiness Recommendations
  app.post('/api/ai/readiness-recommendations', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      return sendAiUnavailable(res, 'Gemini AI service is not configured in this environment.');
    }

    const scores = req.body?.scores ?? {};
    const missingEvidence = Array.isArray(req.body?.missingEvidence) ? req.body.missingEvidence.slice(0, 12) : [];

    try {
      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: `Given these KAZI360 work-readiness scores: ${JSON.stringify(scores)} and missing items: ${JSON.stringify(missingEvidence)}, generate 4 prioritized, practical next steps to strengthen employer trust and work readiness. Note: For legal items, frame only as informational preparation requiring confirmation from qualified authorities.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    category: { type: Type.STRING },
                    action: { type: Type.STRING },
                    impact: { type: Type.STRING },
                  },
                  required: ['category', 'action', 'impact'],
                },
              },
            },
            required: ['summary', 'recommendations'],
          },
        },
      });

      return res.json(JSON.parse((response.text ?? '{}').trim()));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to generate recommendations';
      return sendAiUnavailable(res, `Gemini readiness error: ${msg}`, 502);
    }
  });

  // 4. Opportunity Matching Explanation
  app.post('/api/ai/match-explanation', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      return sendAiUnavailable(res, 'Gemini AI service is not configured in this environment.');
    }

    const candidateSummary = req.body?.candidateSummary ?? {};
    const opportunity = req.body?.opportunity ?? {};
    const scoreBreakdown = req.body?.scoreBreakdown ?? {};

    try {
      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: `Explain clearly why this candidate received the weighted match score.\nCandidate: ${JSON.stringify(candidateSummary)}\nOpportunity: ${JSON.stringify(opportunity)}\nScore breakdown: ${JSON.stringify(scoreBreakdown)}\nProvide factual strengths grounded in evidence and specific gaps if any.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              explanation: { type: Type.STRING },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              gaps: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['explanation', 'strengths', 'gaps'],
          },
        },
      });

      return res.json(JSON.parse((response.text ?? '{}').trim()));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to explain match';
      return sendAiUnavailable(res, `Gemini match explanation error: ${msg}`, 502);
    }
  });

  // 5. Profile Improvement Suggestions
  app.post('/api/ai/profile-suggestions', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      return sendAiUnavailable(res, 'Gemini AI service is not configured in this environment.');
    }

    const profile = req.body?.profile ?? {};
    const skills = Array.isArray(req.body?.skills) ? req.body.skills.slice(0, 20) : [];
    const projects = Array.isArray(req.body?.projects) ? req.body.projects.slice(0, 10) : [];

    try {
      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: `Review this professional's KAZI360 Work Passport and suggest 3 high-impact improvements grounded strictly in their existing background.\nProfile: ${JSON.stringify(profile)}\nSkills: ${JSON.stringify(skills)}\nPortfolio: ${JSON.stringify(projects)}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headlineSuggestion: { type: Type.STRING },
              suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['headlineSuggestion', 'suggestions'],
          },
        },
      });

      return res.json(JSON.parse((response.text ?? '{}').trim()));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to generate profile suggestions';
      return sendAiUnavailable(res, `Gemini profile error: ${msg}`, 502);
    }
  });

  // 6. Job / Application Preparation
  app.post('/api/ai/application-prep', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      return sendAiUnavailable(res, 'Gemini AI service is not configured in this environment.');
    }

    const candidateSummary = req.body?.candidateSummary ?? {};
    const opportunity = req.body?.opportunity ?? {};

    try {
      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: `Draft a concise, grounded application cover note (max 140 words) and 3 interview preparation talking points for this opportunity using ONLY the candidate's verified/documented evidence.\nCandidate: ${JSON.stringify(candidateSummary)}\nOpportunity: ${JSON.stringify(opportunity)}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              coverNote: { type: Type.STRING },
              talkingPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['coverNote', 'talkingPoints'],
          },
        },
      });

      return res.json(JSON.parse((response.text ?? '{}').trim()));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to prepare application';
      return sendAiUnavailable(res, `Gemini application prep error: ${msg}`, 502);
    }
  });

  // 7. Plain-Language Document Summary
  app.post('/api/ai/document-summary', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      return sendAiUnavailable(res, 'Gemini AI service is not configured in this environment.');
    }

    const title = safeString(req.body?.title, 160);
    const content = safeString(req.body?.content, 8000);

    if (!content) {
      return res.status(400).json({ error: 'Document content is required.' });
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: `Write a clear, plain-language summary (2-3 sentences) explaining this credential or document ("${title}") for an international employer who may not be familiar with local grading systems or institutions. Never fabricate facts.\n\nContent:\n${content}`,
      });

      return res.json({ summary: (response.text ?? '').trim() });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to summarize document';
      return sendAiUnavailable(res, `Gemini summary error: ${msg}`, 502);
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('/{*splat}', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KAZI360 server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start KAZI360 server:', err);
  process.exit(1);
});
