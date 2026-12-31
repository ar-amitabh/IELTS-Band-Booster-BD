import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { ruleBasedPlan, ruleBasedSchedule, ruleBasedWritingEvaluation, ruleBasedWeaknessAnalysis } from './src/core/fallbacks.ts';
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Keep request bodies small: the largest legitimate input is one essay.
app.use(express.json({ limit: '64kb' }));

// Gemini model is configurable so forks can pick a cheaper or newer model.
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';

/**
 * Tiny in-memory rate limiter for the AI endpoints, so a public deployment
 * cannot burn through the owner's Gemini quota. Not meant for multi-instance
 * deployments; put a proper limiter in front of those.
 */
const AI_WINDOW_MS = 10 * 60 * 1000;
const AI_MAX_REQUESTS = Number(process.env.AI_RATE_LIMIT_PER_10_MIN) || 30;
const aiHits = new Map<string, number[]>();
function aiRateLimit(req: express.Request, res: express.Response, next: express.NextFunction) {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const recent = (aiHits.get(key) || []).filter((t) => now - t < AI_WINDOW_MS);
  if (recent.length >= AI_MAX_REQUESTS) {
    res.status(429).json({ error: 'Too many requests. Please wait a few minutes and try again.' });
    return;
  }
  recent.push(now);
  aiHits.set(key, recent);
  if (aiHits.size > 5000) aiHits.clear();
  next();
}
app.use('/api', aiRateLimit);

// Initialize Google GenAI
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'ielts-band-booster',
      },
    },
  });
}

// Generate Macro Study Plan
app.post('/api/generate-plan', async (req, res) => {
  try {
    const {
      isFirstTime,
      currentBands,
      targetBands,
      examType = 'academic',
      durationDays = 30,
      examDate,
      dailyHours = 2.5,
      weakAreas = []
    } = req.body;

    const validatedDays = Math.max(5, Math.min(120, Number(durationDays) || 30));

    if (ai) {
      try {
        const prompt = `You are a world-class Cambridge certified IELTS Master Tutor and Curriculum Architect.
Create a personalized, pedagogically rigorous IELTS study plan based on this student profile:
- Test Type: ${examType}
- First Time Taker: ${isFirstTime ? 'Yes' : 'No'}
- Current Level / Bands: Overall ${currentBands?.overall || 5.5}, Listening ${currentBands?.listening || 5.5}, Reading ${currentBands?.reading || 5.5}, Writing ${currentBands?.writing || 5.5}, Speaking ${currentBands?.speaking || 5.5}
- Target Bands: Overall ${targetBands?.overall || 7.0}, Listening ${targetBands?.listening || 7.0}, Reading ${targetBands?.reading || 7.0}, Writing ${targetBands?.writing || 7.0}, Speaking ${targetBands?.speaking || 7.0}
- Study Duration: Exactly ${validatedDays} days (Minimum 5 days threshold, maximum 120 days)
- Exam Target Date: ${examDate || 'Not specified'}
- Available Daily Commitment: ${dailyHours} hours/day
- Self-identified Weak Modules: ${weakAreas.length > 0 ? weakAreas.join(', ') : 'Needs balanced diagnosis'}

Return a structured JSON with:
1. "overview": {
     "planName": string,
     "durationDays": number,
     "currentOverall": number,
     "targetOverall": number,
     "gap": number,
     "feasibilityVerdict": string (analytical, honest, encouraging evaluation of the timeline vs target jump),
     "moduleWeights": { "listening": number, "reading": number, "writing": number, "speaking": number } (summing to 100),
     "recommendedDailyHours": number
   }
2. "phases": array of 2 to 4 phases depending on duration, each with:
     "phaseNumber": number,
     "title": string,
     "daysRange": string,
     "focus": string,
     "weeklyHours": number,
     "keyMilestones": string[] (3 concrete milestones)
3. "strategicAdvice": string[] (4 high-yield, specific tips addressing their weakest modules and band gap)`;

        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
          },
        });

        const text = response.text;
        if (text) {
          const parsed = JSON.parse(text);
          return res.json({ success: true, plan: parsed, source: 'ai' });
        }
      } catch (geminiError) {
        console.warn('Gemini API call failed, using rule-based engine:', geminiError);
      }
    }

    // Fallback rule-based plan
    const fallbackPlan = ruleBasedPlan({
      durationDays: validatedDays,
      currentBands,
      targetBands,
      examType,
      dailyHours,
      weakAreas
    });
    return res.json({ success: true, plan: fallbackPlan, source: 'algorithmic' });
  } catch (err: any) {
    console.error('Error generating plan:', err);
    res.status(500).json({ error: 'Failed to generate study plan', });
  }
});

// Daily Adaptive Schedule
app.post('/api/daily-schedule', async (req, res) => {
  try {
    const {
      dayNumber = 1,
      totalDays = 30,
      availableMinutesToday = 90,
      timeSlot = 'evening',
      priorityModules = ['Writing', 'Reading'],
      currentBands,
      targetBands
    } = req.body;

    const validatedMinutes = Math.max(20, Math.min(480, Number(availableMinutesToday) || 90));

    if (ai) {
      try {
        const prompt = `You are an expert IELTS study planner.
A student preparing for IELTS is at Day ${dayNumber} of their ${totalDays}-day plan.
Today, the student is available for exactly ${validatedMinutes} minutes during the ${timeSlot}.
Their current overall is ${currentBands?.overall || 5.5} and target is ${targetBands?.overall || 7.0}.
Priority focus modules: ${priorityModules.join(', ')}.

Create a high-impact, realistic daily study breakdown that fits strictly into ${validatedMinutes} minutes.
Divide the time into 2 to 4 micro-tasks with clear objectives (e.g. 20-min timed Task 1 report analysis, 30-min reading True/False/Not Given passage with keyword cross-checking, 15-min speaking recording).

Return JSON format:
{
  "greeting": string (motivational 1 sentence tailored to their available time today),
  "totalMinutes": ${validatedMinutes},
  "tasks": [
    {
      "id": string,
      "title": string,
      "module": "Listening" | "Reading" | "Writing" | "Speaking" | "Vocabulary",
      "durationMinutes": number,
      "type": "timed_practice" | "strategy_review" | "active_drill" | "error_log",
      "instructions": string,
      "materials": string
    }
  ],
  "proTip": string (one actionable IELTS test hack for today's practice)
}`;

        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
          },
        });

        const text = response.text;
        if (text) {
          const parsed = JSON.parse(text);
          return res.json({ success: true, schedule: parsed, source: 'ai' });
        }
      } catch (geminiError) {
        console.warn('Gemini daily schedule fallback:', geminiError);
      }
    }

    res.json({ success: true, schedule: ruleBasedSchedule({ dayNumber, availableMinutesToday }), source: 'algorithmic' });
  } catch (err: any) {
    console.error('Error generating daily schedule:', err);
    res.status(500).json({ error: 'Failed to generate schedule', });
  }
});

// AI Writing Evaluator
app.post('/api/evaluate-writing', async (req, res) => {
  try {
    const { taskType = 'task2', prompt = '', studentSubmission = '', targetBand = 7.0 } = req.body;

    if (!studentSubmission || studentSubmission.trim().length < 40) {
      return res.status(400).json({ error: 'Please provide a written response of at least 40 words.' });
    }

    if (ai) {
      try {
        const evaluationPrompt = `You are an experienced IELTS writing teacher giving an estimated band, evaluating an IELTS Writing ${taskType === 'task1' ? 'Task 1' : 'Task 2'} essay.
Task Prompt: "${prompt || 'General IELTS Academic Task'}"
Target Band: ${targetBand}
Student Essay:
"""
${studentSubmission}
"""

Evaluate strictly according to the official 4 IELTS Writing Descriptors:
1. Task Achievement / Task Response (TR): Did they address all parts, clear position, supported ideas?
2. Coherence and Cohesion (CC): Paragraph structure, clear progression, logical linking words?
3. Lexical Resource (LR): Academic vocabulary, collocations, spelling, precision?
4. Grammatical Range and Accuracy (GRA): Complex sentences, tenses, punctuation, error frequency?

Return JSON format:
{
  "estimatedOverallBand": number (e.g. 6.5),
  "wordCount": number,
  "criteria": {
    "taskResponse": { "band": number, "strengths": string, "weaknesses": string, "advice": string },
    "coherenceCohesion": { "band": number, "strengths": string, "weaknesses": string, "advice": string },
    "lexicalResource": { "band": number, "strengths": string, "weaknesses": string, "improvedCollocations": string[] },
    "grammaticalRange": { "band": number, "strengths": string, "weaknesses": string, "sampleCorrection": string }
  },
  "priorityNextSteps": string[] (3 actionable bullet points to reach target band)
}`;

        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: evaluationPrompt,
          config: {
            responseMimeType: 'application/json',
          },
        });

        const text = response.text;
        if (text) {
          return res.json({ success: true, evaluation: JSON.parse(text), source: 'ai' });
        }
      } catch (geminiError) {
        console.warn('Gemini writing evaluation fallback:', geminiError);
      }
    }

    res.json({ success: true, evaluation: ruleBasedWritingEvaluation({ taskType, studentSubmission }), source: 'algorithmic' });
  } catch (err: any) {
    console.error('Error evaluating writing:', err);
    res.status(500).json({ error: 'Failed to evaluate writing', });
  }
});

// Diagnostic assessment level estimator
app.post('/api/quick-diagnostic', async (req, res) => {
  try {
    const { answers = [] } = req.body;
    // answers is array of boolean (correct/incorrect) from the 10 diagnostic questions
    const score = answers.filter(Boolean).length;
    let estimatedBand = 5.0;
    if (score >= 9) estimatedBand = 7.5;
    else if (score >= 7) estimatedBand = 7.0;
    else if (score >= 5) estimatedBand = 6.5;
    else if (score >= 3) estimatedBand = 6.0;
    else estimatedBand = 5.0;

    res.json({
      success: true,
      score,
      total: answers.length || 10,
      estimatedBand,
      moduleBreakdown: {
        listening: estimatedBand,
        reading: estimatedBand,
        writing: Math.max(4.5, estimatedBand - 0.5),
        speaking: estimatedBand
      }
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Diagnostic estimation failed' });
  }
});

// Deep AI Weakness Identification & Radar Analysis
app.post('/api/analyze-weaknesses', async (req, res) => {
  try {
    const {
      weaknesses = [],
      currentBands,
      targetBands,
      examType = 'academic',
      notes = ''
    } = req.body;

    if (ai) {
      try {
        const prompt = `You are a Senior Cambridge IELTS Diagnostic Analyst and Chief Examiner.
The student has reported the following friction points and weaknesses:
Weaknesses selected: ${weaknesses.join(', ') || 'General band gap'}
Student notes/recent errors: "${notes || 'Student needs deep diagnostic extraction'}"
Current Bands: Overall ${currentBands?.overall || 6.0}, L:${currentBands?.listening || 6.0}, R:${currentBands?.reading || 6.0}, W:${currentBands?.writing || 5.5}, S:${currentBands?.speaking || 6.0}
Target Bands: Overall ${targetBands?.overall || 7.5}, L:${targetBands?.listening || 7.5}, R:${targetBands?.reading || 7.5}, W:${targetBands?.writing || 7.0}, S:${targetBands?.speaking || 7.0}
Exam Track: ${examType}

Conduct an extreme, rigorous surgical diagnostic to identify the exact subconscious habits and cognitive tripwires holding this student back.
Return structured JSON:
{
  "rootCauseDiagnosis": string (3-4 sentences pinpointing exactly why these errors occur cognitively and linguistically),
  "overallRiskLevel": "High" | "Moderate" | "Controlled",
  "severityMatrix": [
    {
      "module": "Writing" | "Reading" | "Listening" | "Speaking",
      "trapName": string,
      "severity": "critical" | "moderate" | "minor",
      "estimatedBandPenalty": string (which marking criterion this affects, e.g. "Affects Task Response"; never invent a band number),
      "surgicalFix": string (exact counter-measure)
    }
  ],
  "targetedDailyDrills": [
    {
      "title": string,
      "module": "Writing" | "Reading" | "Listening" | "Speaking" | "Vocabulary",
      "durationMinutes": number,
      "instructions": string
    }
  ],
  "examinerInsight": string (unfiltered insider rule for test day)
}`;

        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
          },
        });

        const text = response.text;
        if (text) {
          const parsed = JSON.parse(text);
          return res.json({ success: true, analysis: parsed, source: 'ai' });
        }
      } catch (geminiError) {
        console.warn('Gemini weakness analysis fallback:', geminiError);
      }
    }

    res.json({ success: true, analysis: ruleBasedWeaknessAnalysis(), source: 'algorithmic' });
  } catch (err: any) {
    console.error('Error in analyze-weaknesses:', err);
    res.status(500).json({ error: 'Failed to analyze weaknesses', });
  }
});

// Setup dev server / static production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
