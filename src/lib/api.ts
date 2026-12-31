import {
  ruleBasedPlan,
  ruleBasedSchedule,
  ruleBasedWeaknessAnalysis,
  ruleBasedWritingEvaluation,
} from '../core';

/**
 * True when the app is built as a static site with no server, for example the
 * GitHub Pages demo. Every feature then uses the built-in rule-based answers.
 */
export const IS_STATIC_DEMO = import.meta.env.VITE_STATIC_DEMO === 'true' || import.meta.env.MODE === 'demo';

/* eslint-disable @typescript-eslint/no-explicit-any */
function offlineAnswer(path: string, body: any): any {
  switch (path) {
    case '/api/generate-plan': {
      const durationDays = Math.max(5, Math.min(120, Number(body?.durationDays) || 30));
      return { success: true, plan: ruleBasedPlan({ ...body, durationDays }), source: 'offline' };
    }
    case '/api/daily-schedule':
      return { success: true, schedule: ruleBasedSchedule(body ?? {}), source: 'offline' };
    case '/api/evaluate-writing':
      return { success: true, evaluation: ruleBasedWritingEvaluation(body ?? {}), source: 'offline' };
    case '/api/analyze-weaknesses':
      return { success: true, analysis: ruleBasedWeaknessAnalysis(), source: 'offline' };
    default:
      return { success: false, error: 'This feature needs the server.' };
  }
}

/**
 * POST to the app's API. If there is no server (static demo, offline, or the
 * server is down), answer from the same rule-based logic the server uses, so
 * the app keeps working.
 */
export async function postApi(path: string, body: unknown): Promise<any> {
  if (!IS_STATIC_DEMO) {
    try {
      const res = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const isJson = (res.headers.get('content-type') || '').includes('application/json');
      // Pass through real answers and the server's own messages (too short, too many requests).
      if (isJson && (res.ok || res.status === 400 || res.status === 429)) return await res.json();
    } catch {
      // No server reachable: fall through to the offline answer.
    }
  }
  return offlineAnswer(path, body);
}
