/**
 * The student's own OpenRouter key.
 *
 * Rules this file keeps:
 * - The key lives in one variable in this tab. It is never written to browser
 *   storage, a cookie, the address bar, the console, our server or cloud backup.
 *   (Every site under the same github.io address shares its storage, so a saved
 *   key could be read by a page that has nothing to do with this app.)
 * - The key is sent only to https://openrouter.ai.
 * - It is forgotten on reload, on leaving the page, on "Remove key", and after
 *   30 minutes without use, so a shared computer keeps nothing.
 */
import {
  FAILURE_MESSAGES,
  base64Url,
  buildFeedbackBody,
  checkFeedback,
  failureFromStatus,
  signInUrl,
  type FeedbackFailure,
  type FeedbackRequest,
  type WritingFeedback,
} from '../core';
import { getWritingDraft, setWritingDraft, type WritingDraft } from './writingDraft';

const API = 'https://openrouter.ai/api/v1';
const IDLE_MS = 30 * 60 * 1000;
const ANSWER_MS = 150 * 1000;
/** Used only during sign-in: the one-time check values and the essay. Removed on return. */
const SIGN_IN_ITEM = 'ielts_band_booster_sign_in';

export interface KeyState {
  phase: 'none' | 'connecting' | 'ready';
  message: string | null;
}

let key: string | null = null;
let state: KeyState = { phase: 'none', message: null };
let idleTimer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function setState(next: KeyState) {
  state = next;
  listeners.forEach((listener) => listener());
}

export const getKeyState = () => state;
export function subscribeToKey(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function forgetKey(message: string | null = null) {
  key = null;
  clearTimeout(idleTimer);
  setState({ phase: 'none', message });
}

function keepKey(value: string) {
  key = value;
  restartIdleTimer();
  setState({ phase: 'ready', message: null });
}

function restartIdleTimer() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => forgetKey('Your key was removed after 30 minutes without use.'), IDLE_MS);
}

/** Returns a message when the pasted text can't be an OpenRouter key. */
export function usePastedKey(text: string): string | null {
  const value = text.trim();
  if (!/^sk-or-[\w-]{16,200}$/.test(value)) {
    return 'That does not look like an OpenRouter key. They start with "sk-or-".';
  }
  keepKey(value);
  return null;
}

export async function startSignIn() {
  const verifier = base64Url(crypto.getRandomValues(new Uint8Array(48)));
  const stateValue = base64Url(crypto.getRandomValues(new Uint8Array(16)));
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  sessionStorage.setItem(
    SIGN_IN_ITEM,
    JSON.stringify({ verifier, state: stateValue, draft: getWritingDraft() }),
  );
  window.location.assign(
    signInUrl({
      callbackUrl: window.location.origin + import.meta.env.BASE_URL,
      challenge: base64Url(new Uint8Array(digest)),
      state: stateValue,
    }),
  );
}

/**
 * Run once, before the app draws. If the student is back from OpenRouter, clean
 * the address bar, restore the essay and swap the one-time code for a key.
 * Returns true when the Writing Lab should open.
 */
export function finishSignIn(): boolean {
  // Leaving the page (Back button included) must not leave a key behind.
  window.addEventListener('pagehide', () => forgetKey());
  // The Back button can restore this page as it was: clear a sign-in that was given up.
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) sessionStorage.removeItem(SIGN_IN_ITEM);
  });

  let saved: { verifier?: string; state?: string; draft?: WritingDraft | null } | null = null;
  try {
    const item = sessionStorage.getItem(SIGN_IN_ITEM);
    sessionStorage.removeItem(SIGN_IN_ITEM);
    saved = item ? JSON.parse(item) : null;
  } catch {
    // Storage is blocked or the item is broken: carry on without it.
  }
  if (!saved) return false;
  if (saved.draft) setWritingDraft(saved.draft);

  const params = new URLSearchParams(window.location.search);
  const code = params.get('code');
  const returnedState = params.get('state');
  if (window.location.search) window.history.replaceState(null, '', window.location.pathname + window.location.hash);

  if (!code) {
    setState({ phase: 'none', message: 'You came back without signing in, so no key was added. Your essay is still here.' });
  } else if (returnedState && returnedState !== saved.state) {
    setState({ phase: 'none', message: 'That sign-in did not start in this tab, so we ignored it. Please sign in again.' });
  } else {
    void exchangeCode(code, saved.verifier ?? '');
  }
  return true;
}

async function exchangeCode(code: string, verifier: string) {
  setState({ phase: 'connecting', message: null });
  try {
    const res = await fetch(`${API}/auth/keys`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, code_verifier: verifier, code_challenge_method: 'S256' }),
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(30_000),
    });
    const data = await res.json();
    if (!res.ok || typeof data?.key !== 'string') throw new Error('no key');
    keepKey(data.key);
  } catch {
    setState({ phase: 'none', message: 'OpenRouter did not finish the sign-in. Please try again.' });
  }
}

export type FeedbackResult = { feedback: WritingFeedback } | { failure: FeedbackFailure; message: string } | { stopped: true };

export async function askForFeedback(request: FeedbackRequest, stop: AbortSignal): Promise<FeedbackResult> {
  const fail = (failure: FeedbackFailure): FeedbackResult => ({ failure, message: FAILURE_MESSAGES[failure] });
  if (!key) return fail('key');
  restartIdleTimer();

  const timeout = AbortSignal.timeout(ANSWER_MS);
  const controller = new AbortController();
  const abort = () => controller.abort();
  stop.addEventListener('abort', abort);
  timeout.addEventListener('abort', abort);
  try {
    const res = await fetch(`${API}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify(buildFeedbackBody(request)),
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: controller.signal,
    });
    if (!res.ok) return fail(failureFromStatus(res.status));
    const data = await res.json().catch((error) => {
      if (controller.signal.aborted) throw error;
      return null;
    });
    // OpenRouter can report a late failure inside a "200 OK" answer.
    if (data?.error) return fail(failureFromStatus(Number(data.error.code)));
    const feedback = checkFeedback(data?.choices?.[0]?.message?.content, request.essay);
    return feedback ? { feedback } : fail('format');
  } catch {
    if (stop.aborted) return { stopped: true };
    return fail(timeout.aborted ? 'timeout' : 'network');
  } finally {
    stop.removeEventListener('abort', abort);
    timeout.removeEventListener('abort', abort);
  }
}
