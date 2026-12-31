import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { KeyRound, ExternalLink } from 'lucide-react';
import { MAX_ESSAY_CHARS, countWords, type FeedbackArea, type FeedbackRequest, type WritingFeedback } from '../core';
import { askForFeedback, forgetKey, getKeyState, startSignIn, subscribeToKey, usePastedKey } from '../lib/studentKey';

const AREA_NAMES: Record<FeedbackArea, string> = {
  task: 'Answering the task',
  organisation: 'Organisation',
  words: 'Words',
  grammar: 'Grammar',
};

const PRIMARY =
  'px-5 py-2.5 bg-teal-700 dark:bg-teal-600 hover:bg-teal-800 dark:hover:bg-teal-500 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';
const SECONDARY =
  'px-5 py-2.5 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold rounded-xl transition-colors cursor-pointer';

interface StudentKeyPanelProps extends FeedbackRequest {
  onFeedback: () => void;
}

/** Optional AI comments, paid for and controlled by the student's own OpenRouter account. */
export const StudentKeyPanel: React.FC<StudentKeyPanelProps> = ({ task, question, essay, onFeedback }) => {
  const { phase, message } = useSyncExternalStore(subscribeToKey, getKeyState);
  const [agreed, setAgreed] = useState(false);
  const [pasted, setPasted] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const [feedback, setFeedback] = useState<WritingFeedback | null>(null);
  const [askedEssay, setAskedEssay] = useState('');
  const request = useRef<AbortController | null>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);

  // Stop a running request when the student leaves the Writing Lab.
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (feedback) resultHeading.current?.focus();
  }, [feedback]);

  const words = countWords(essay);
  const tooLong = essay.length > MAX_ESSAY_CHARS;

  const handlePaste = (event: React.FormEvent) => {
    event.preventDefault();
    setProblem(usePastedKey(pasted));
    setPasted('');
  };

  const handleSignIn = () => {
    setProblem(null);
    startSignIn().catch(() => setProblem('This browser blocks the storage that sign-in needs. You can paste a key instead.'));
  };

  const handleAsk = async () => {
    setProblem(null);
    setFeedback(null);
    setAsking(true);
    setAskedEssay(essay);
    const controller = new AbortController();
    request.current = controller;
    const result = await askForFeedback({ task, question, essay }, controller.signal);
    if (request.current !== controller) return;
    request.current = null;
    setAsking(false);
    if ('feedback' in result) {
      setFeedback(result.feedback);
      if (result.feedback.status === 'ok') onFeedback();
    } else if ('message' in result) {
      setProblem(result.message);
    }
  };

  return (
    <section
      aria-labelledby="student-key-title"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5"
    >
      <div className="space-y-2">
        <h2 id="student-key-title" className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
          <KeyRound className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0" aria-hidden="true" />
          AI comments with your own key (optional)
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Everything else in the app works without this. If you have an OpenRouter account, one of its free AI models can
          comment on your essay. It points at your own sentences and never gives a band.
        </p>
      </div>

      <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-3 text-sm text-slate-700 dark:text-slate-200">
        <h3 className="font-semibold text-slate-900 dark:text-white">Before you send an essay</h3>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>An AI reads it, not a teacher. It can be wrong.</li>
          <li>
            Your essay and question go from this browser straight to OpenRouter, which passes them to the company that runs
            the AI model. The people who make this app never see them, or your key.
          </li>
          <li>
            We ask OpenRouter to use only companies that say they don't store essays or train AI on them. OpenRouter may
            still scan text for illegal content.
          </li>
          <li>OpenRouter's terms say you must be 18 or older.</li>
          <li>
            Your key stays in this tab's memory only. It is gone when you reload or close the page, press Remove key, or
            leave it unused for 30 minutes.
          </li>
          <li>Leave out names, phone numbers and private matters.</li>
        </ul>
        <p lang="bn">
          আপনার লেখা এই ব্রাউজার থেকে সরাসরি OpenRouter-এর কাছে যাবে। AI ভুল করতে পারে, আর এটা আপনার IELTS ব্যান্ড বলতে পারে
          না। নাম, ফোন নম্বর বা ব্যক্তিগত কথা লিখবেন না। এই সুবিধা শুধু ১৮ বা তার বেশি বয়সীদের জন্য।
        </p>
        <label className="flex items-start gap-3 pt-1 font-medium text-slate-900 dark:text-white cursor-pointer">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(event) => setAgreed(event.target.checked)}
            className="mt-1 w-5 h-5 shrink-0 accent-teal-700"
          />
          I'm 18 or older, and I agree to send my essay to OpenRouter when I ask for AI comments.
        </label>
      </div>

      {phase === 'ready' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            {asking ? (
              <button onClick={() => request.current?.abort()} className={SECONDARY}>
                Stop
              </button>
            ) : (
              <button onClick={handleAsk} disabled={!agreed || words < 40 || tooLong} className={PRIMARY}>
                Get AI comments
              </button>
            )}
            <button
              onClick={() => {
                request.current?.abort();
                forgetKey('Your key was removed from this page.');
              }}
              className={SECONDARY}
            >
              Remove key
            </button>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {!agreed
              ? 'Your key is ready in this tab. Tick the box above to go on.'
              : tooLong
                ? 'This text is too long to send. Keep it to one essay.'
                : words < 40
                  ? 'Your key is ready in this tab. Write at least 40 words first.'
                  : 'Your key is ready in this tab.'}
          </p>
        </div>
      ) : phase === 'connecting' ? (
        <p className="text-sm text-slate-700 dark:text-slate-200">Finishing your OpenRouter sign-in...</p>
      ) : (
        <div className="space-y-4">
          <button onClick={handleSignIn} disabled={!agreed} className={PRIMARY}>
            Sign in with OpenRouter
          </button>
          <details className="text-sm text-slate-700 dark:text-slate-200">
            <summary className="cursor-pointer font-medium py-1">Paste a key instead</summary>
            <form onSubmit={handlePaste} className="mt-3 flex flex-col sm:flex-row gap-3" autoComplete="off">
              <input
                type="password"
                value={pasted}
                onChange={(event) => setPasted(event.target.value)}
                disabled={!agreed}
                aria-label="OpenRouter key"
                placeholder="sk-or-..."
                autoComplete="off"
                spellCheck={false}
                className="flex-1 min-w-0 px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white disabled:opacity-60"
              />
              <button type="submit" disabled={!agreed || !pasted.trim()} className={SECONDARY + ' disabled:opacity-50'}>
                Use this key
              </button>
            </form>
          </details>
          {!agreed && <p className="text-xs text-slate-600 dark:text-slate-300">Tick the box above to go on.</p>}
        </div>
      )}

      <p className="text-xs text-slate-600 dark:text-slate-300">
        Signing in makes a new key in your OpenRouter account each time. Removing it here only makes this page forget it. To
        cancel a key for good, delete it on{' '}
        <a
          href="https://openrouter.ai/settings/keys"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-teal-700 dark:text-teal-400 underline underline-offset-2"
        >
          OpenRouter's keys page
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
        . If OpenRouter lets you set a spending limit for the key, set a small one.
      </p>

      <div role="status" className="space-y-3 empty:hidden">
        {asking && (
          <p className="text-sm text-slate-700 dark:text-slate-200">
            The AI is reading your essay. This can take a minute or two.
          </p>
        )}
        {(problem || (phase === 'none' && message)) && (
          <p className="p-4 rounded-xl text-sm bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-950 dark:text-amber-100">
            {problem ?? message}
          </p>
        )}
      </div>

      {feedback && (
        <div className="border-t border-slate-200 dark:border-slate-700 pt-6 space-y-6 animate-in">
          <div className="space-y-1">
            <h3 ref={resultHeading} tabIndex={-1} className="text-lg font-semibold text-slate-900 dark:text-white outline-none">
              AI comments on your essay
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Written by an AI, not an examiner. If a correction looks wrong to you, check it with a teacher or a dictionary.
              {essay !== askedEssay && ' You have changed your essay since these comments.'}
            </p>
          </div>

          {feedback.status === 'not_an_answer' ? (
            <p className="text-sm text-slate-800 dark:text-slate-100">
              This text does not look like an answer to the question. {feedback.nextStep}
            </p>
          ) : (
            <>
              <div className="divide-y divide-slate-200 dark:divide-slate-700">
                {feedback.criteria.map((criterion) => (
                  <div key={criterion.id} className="py-4 first:pt-0 space-y-3">
                    <h4 className="font-semibold text-slate-900 dark:text-white">
                      {AREA_NAMES[criterion.id]}
                      {feedback.focus === criterion.id && (
                        <span className="ml-2 text-xs font-medium px-2 py-0.5 rounded-md bg-teal-100 dark:bg-teal-900 text-teal-900 dark:text-teal-100">
                          Work on this first
                        </span>
                      )}
                    </h4>
                    {criterion.works && <Comment label="Works" {...criterion.works} />}
                    {criterion.improve && <Comment label="Improve" {...criterion.improve} />}
                  </div>
                ))}
              </div>

              {feedback.fixes.length > 0 && (
                <div className="space-y-4">
                  <h4 className="font-semibold text-slate-900 dark:text-white">Sentences to correct</h4>
                  {feedback.fixes.map((fix) => (
                    <div key={fix.original} className="text-sm text-slate-700 dark:text-slate-200 space-y-1">
                      <p>
                        <span className="font-medium">You wrote:</span> <del className="decoration-slate-400">{fix.original}</del>
                      </p>
                      <p>
                        <span className="font-medium">Try:</span>{' '}
                        <ins className="no-underline text-slate-900 dark:text-white font-medium">{fix.corrected}</ins>
                      </p>
                      <p className="text-slate-600 dark:text-slate-300">{fix.why}</p>
                    </div>
                  ))}
                </div>
              )}

              {feedback.nextStep && (
                <p className="p-4 rounded-xl text-sm bg-teal-50 dark:bg-teal-950 text-teal-950 dark:text-teal-50">
                  <span className="font-semibold">Next step:</span> {feedback.nextStep}
                </p>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
};

const Comment: React.FC<{ label: string; quote: string; comment: string }> = ({ label, quote, comment }) => (
  <div className="text-sm text-slate-700 dark:text-slate-200 space-y-0.5">
    <p>
      <span className="font-medium">{label}:</span> {comment}
    </p>
    <p className="text-slate-600 dark:text-slate-300">Your words: "{quote}"</p>
  </div>
);
