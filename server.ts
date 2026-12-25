import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-helium';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function formatApiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('GEMINI_API_KEY is not configured')) {
    return {
      status: 503,
      message: 'The AI service key is missing. Add GEMINI_API_KEY in Settings > Secrets to generate new analyses.',
    };
  }
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
    return {
      status: 403,
      message: 'The configured API key was rejected. Check GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'Rate limit or quota reached. Please wait a moment and try again.',
    };
  }
  return {
    status: 500,
    message: msg || 'Unable to reach the decision analysis service right now.',
  };
}

const ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Crisp editorial title, 4 to 9 words.' },
    summary: { type: 'string', description: 'Neutral 1 to 2 sentence framing of the core trade-off.' },
    category: { type: 'string', description: 'Short 1 to 2 word category such as Career, Housing, Finance, Product, Lifestyle, or Strategy.' },
    options: {
      type: 'array',
      items: { type: 'string' },
      description: 'Exact list of options being compared (2 to 4 concise labels).',
    },
    prosConsList: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          optionName: { type: 'string' },
          pros: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                text: { type: 'string', description: 'Concise argument for (max 12 words).' },
                rationale: { type: 'string', description: 'Sharp 1-sentence explanation.' },
                impact: { type: 'string', enum: ['low', 'medium', 'high'] },
              },
              required: ['text', 'rationale', 'impact'],
            },
          },
          cons: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                text: { type: 'string', description: 'Concise argument against (max 12 words).' },
                rationale: { type: 'string', description: 'Sharp 1-sentence explanation.' },
                impact: { type: 'string', enum: ['low', 'medium', 'high'] },
              },
              required: ['text', 'rationale', 'impact'],
            },
          },
        },
        required: ['optionName', 'pros', 'cons'],
      },
    },
    comparisonCriteria: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Clear evaluation dimension (2 to 5 words).' },
          weight: { type: 'integer', description: 'Suggested importance from 1 to 5.' },
          scores: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                optionName: { type: 'string' },
                score: { type: 'integer', description: 'Rating from 1 (weak) to 5 (strong).' },
                note: { type: 'string', description: 'Concise justification (max 9 words).' },
              },
              required: ['optionName', 'score', 'note'],
            },
          },
        },
        required: ['name', 'weight', 'scores'],
      },
    },
    swotList: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          optionName: { type: 'string' },
          strengths: { type: 'array', items: { type: 'string' } },
          weaknesses: { type: 'array', items: { type: 'string' } },
          opportunities: { type: 'array', items: { type: 'string' } },
          threats: { type: 'array', items: { type: 'string' } },
        },
        required: ['optionName', 'strengths', 'weaknesses', 'opportunities', 'threats'],
      },
    },
    verdict: {
      type: 'object',
      properties: {
        recommendedOption: { type: 'string', description: 'Must match one entry from options.' },
        headline: { type: 'string', description: 'Decisive one-line recommendation (max 14 words).' },
        rationale: { type: 'string', description: '2 to 3 crisp sentences explaining why this tips the scale.' },
        biggestTradeoff: { type: 'string', description: '1 sentence describing what you give up.' },
        nextStep: { type: 'string', description: 'One concrete action to take in the next 48 hours.' },
      },
      required: ['recommendedOption', 'headline', 'rationale', 'biggestTradeoff', 'nextStep'],
    },
  },
  required: [
    'title',
    'summary',
    'category',
    'options',
    'prosConsList',
    'comparisonCriteria',
    'swotList',
    'verdict',
  ],
};

const FOLLOWUP_SCHEMA = {
  type: 'object',
  properties: {
    answer: { type: 'string', description: 'Direct, thoughtful 2 to 4 sentence answer.' },
    implication: {
      type: 'string',
      description: '1 concise sentence stating how this changes (or reinforces) the recommendation.',
    },
  },
  required: ['answer', 'implication'],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/decisions/analyze', async (req, res) => {
    const rawQuestion = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    const rawContext = typeof req.body?.context === 'string' ? req.body.context.trim() : '';
    const rawOptions: string[] = Array.isArray(req.body?.options)
      ? req.body.options
          .filter((o: unknown): o is string => typeof o === 'string')
          .map((o: string) => o.trim())
          .filter(Boolean)
          .slice(0, 4)
      : [];

    if (rawQuestion.length < 5) {
      res.status(400).json({ error: 'Please describe the decision in at least a few words.' });
      return;
    }

    const optionsList =
      rawOptions.length >= 2
        ? rawOptions
        : rawOptions.length === 1
          ? [rawOptions[0], `Do not choose ${rawOptions[0]}`]
          : ['Proceed', 'Hold off'];

    try {
      const ai = getAiClient();
      const prompt = [
        `Decision to analyze: ${rawQuestion}`,
        `Options to compare: ${optionsList.join(' | ')}`,
        rawContext ? `Personal context & priorities: ${rawContext}` : 'No extra context provided.',
        '',
        'Provide a thorough, balanced decision breakdown across ALL three frameworks:',
        '1. prosConsList: 3 to 4 sharp pros and 2 to 4 sharp cons per option with honest impact ratings (low, medium, or high).',
        '2. comparisonCriteria: 4 to 6 concrete criteria with suggested importance weight (1–5) and a score (1–5) + short note for every option.',
        '3. swotList: 2 to 3 specific items for Strengths, Weaknesses, Opportunities, and Threats for every option.',
        '4. verdict: A decisive, candid recommendation tied directly to the stated priorities, naming the biggest trade-off and one practical next step.',
        'Use the exact optionName strings provided in Options to compare.',
      ].join('\n');

      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        input: prompt,
        system_instruction:
          'You are an incisive, impartial decision strategist. Avoid generic filler, hedge-speak, and buzzwords. Surface concrete trade-offs, second-order consequences, and crisp editorial phrasing.',
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: ANALYSIS_SCHEMA,
        },
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const output = interaction.output_text?.trim();
      if (!output) {
        res.status(502).json({ error: 'The AI returned an empty response. Please try again.' });
        return;
      }

      const parsed = JSON.parse(output);
      res.json({ analysis: parsed, options: optionsList });
    } catch (err) {
      console.error('Error in /api/decisions/analyze:', err);
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/decisions/followup', async (req, res) => {
    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    const decision = req.body?.decision;

    if (question.length < 3 || !decision || typeof decision.title !== 'string') {
      res.status(400).json({ error: 'Provide a follow-up question and active decision.' });
      return;
    }

    try {
      const ai = getAiClient();
      const prompt = [
        `Active decision: ${decision.title}`,
        `Question: ${decision.question}`,
        `Options: ${Array.isArray(decision.options) ? decision.options.join(' vs. ') : ''}`,
        decision.context ? `Context: ${decision.context}` : '',
        decision.verdict?.headline ? `Current verdict: ${decision.verdict.headline}` : '',
        decision.verdict?.rationale ? `Current rationale: ${decision.verdict.rationale}` : '',
        '',
        `Follow-up stress-test question from the user: ${question}`,
        'Answer directly, honestly challenging assumptions if warranted, without sycophancy.',
      ]
        .filter(Boolean)
        .join('\n');

      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        input: prompt,
        system_instruction:
          'You are a sharp, impartial decision advisor stress-testing a user’s active decision. Be concise, practical, and honest about uncertainty.',
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: FOLLOWUP_SCHEMA,
        },
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const output = interaction.output_text?.trim();
      if (!output) {
        res.status(502).json({ error: 'The AI returned an empty follow-up response.' });
        return;
      }

      const parsed = JSON.parse(output);
      res.json(parsed);
    } catch (err) {
      console.error('Error in /api/decisions/followup:', err);
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  const distPath = path.resolve(__dirname, 'dist');
  const isProduction = process.env.NODE_ENV === 'production' && fs.existsSync(distPath);

  if (isProduction) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The Tiebreaker server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
