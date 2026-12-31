import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, PenTool, Mic, Headphones, Timer, CalendarCheck, Play, Square, RotateCcw, Check, X } from 'lucide-react';
import { MONTHS, checkAnswer, digitsOut, ordinalWord, spellOut, type AnswerKind } from '../core';
import {
  BAND_COMPARISON,
  CHART_TYPES,
  COMMON_MISTAKES,
  CUE_CARDS,
  DICTATION_SURNAMES,
  ESSAY_QUESTIONS,
  EXPERT_TIPS,
  EXTEND_ANSWER,
  FORM_CONVERSATION,
  FORM_QUESTIONS,
  GOLDEN_RULES,
  GRAMMAR_PATTERNS,
  IDEA_BANK,
  LETTER_FRAMES,
  LETTER_MODEL,
  LISTENING_PARTS,
  LISTENING_PHRASES,
  MODEL_ESSAY,
  NUMBER_PAIRS,
  PARAPHRASE_PAIRS,
  PARAPHRASE_WAYS,
  PHRASE_BANK,
  PLAN_STEPS,
  READING_PASSAGE,
  READING_PLAYBOOK,
  SPEAKING_MODEL,
  SPEAKING_PARTS,
  SPELLING_LIST,
  SPOT_THE_MISTAKE,
  SPRINT_SOURCES,
  TASK1_FRAME,
  TASK1_MODEL,
  TASK1_PROMPTS,
  TASK2_FRAMES,
  TEST_DAY,
  TEST_ROOM_TEMPLATES,
  TFNG_PASSAGE,
  TFNG_QUESTIONS,
  TRAPS,
  TWELVE_DAY_PLAN,
  WHATS_NEW,
  WORD_BANK,
  WRITING_CHECKLIST,
  type AnnotatedParagraph,
  type Frame,
  type SkillName,
  type TfngAnswer,
} from '../data/sprintGuide';

type SectionId = 'tips' | 'writing' | 'speaking' | 'lr' | 'practice' | 'testday';

const SECTIONS: Array<{ id: SectionId; label: string; icon: React.ReactNode }> = [
  { id: 'tips', label: 'Expert tips', icon: <BookOpen className="w-4 h-4" /> },
  { id: 'writing', label: 'Writing templates', icon: <PenTool className="w-4 h-4" /> },
  { id: 'speaking', label: 'Speaking', icon: <Mic className="w-4 h-4" /> },
  { id: 'lr', label: 'Listening & Reading', icon: <Headphones className="w-4 h-4" /> },
  { id: 'practice', label: 'Practice', icon: <Timer className="w-4 h-4" /> },
  { id: 'testday', label: 'Test day & news', icon: <CalendarCheck className="w-4 h-4" /> },
];

const SKILL_NAMES: SkillName[] = ['Listening', 'Reading', 'Writing', 'Speaking'];

const card = 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs';
const h2 = 'text-lg sm:text-xl font-bold font-serif text-slate-900 dark:text-white';
const h3 = 'text-sm font-bold text-slate-900 dark:text-white';
const body = 'text-sm leading-relaxed text-slate-700 dark:text-slate-300';
const note = 'text-xs text-slate-500 dark:text-slate-400';
const input =
  'w-full min-h-11 px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white bg-white dark:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-brand-500';
const primaryButton =
  'inline-flex items-center gap-1.5 min-h-11 px-4 py-2 bg-accent-600 hover:bg-accent-700 text-white text-sm font-semibold rounded-full transition-colors cursor-pointer disabled:opacity-50';
const secondaryButton =
  'inline-flex items-center gap-1.5 min-h-11 px-4 py-2 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-semibold rounded-full transition-colors cursor-pointer';
const good = 'text-emerald-700 dark:text-emerald-400 font-semibold';
const bad = 'text-accent-700 dark:text-accent-300 font-semibold';

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

/** Renders "[slot]" parts of a frame as highlighted blanks. */
function Slotted({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\])/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('[') ? (
          <span key={i} className="mx-0.5 rounded px-1 italic bg-accent-50 dark:bg-accent-950/60 text-accent-800 dark:text-accent-200 border-b-2 border-dashed border-accent-400">
            {p.slice(1, -1)}
          </span>
        ) : (
          <React.Fragment key={i}>{p}</React.Fragment>
        ),
      )}
    </>
  );
}

function FrameCard({ frame }: { frame: Frame }) {
  return (
    <div className={`${card} space-y-3`}>
      <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-full bg-brand-600 text-white">{frame.type}</span>
      {frame.lines.map((line) => (
        <p key={line.part} className={body}>
          <b className="text-slate-900 dark:text-white">{line.part}:</b> <Slotted text={line.text} />
        </p>
      ))}
      {frame.note && <p className={note}>{frame.note}</p>}
    </div>
  );
}

function Annotated({ paragraphs }: { paragraphs: AnnotatedParagraph[] }) {
  return (
    <div className="space-y-3">
      {paragraphs.map((p, i) => (
        <div key={i} className={`${card} grid gap-3 md:grid-cols-[minmax(0,1fr)_14rem]`}>
          <p className={body}>{p.text}</p>
          <p className="text-xs font-semibold text-brand-700 dark:text-brand-300 border-l-4 border-accent-400 pl-3">{p.note}</p>
        </div>
      ))}
    </div>
  );
}

function SourceTag({ source }: { source: string }) {
  return (
    <span className="ml-1 inline-block whitespace-nowrap rounded-full bg-brand-50 dark:bg-brand-950 px-2 py-0.5 text-2xs font-bold text-brand-700 dark:text-brand-300">
      {source}
    </span>
  );
}

/* ------------------------------------------------------------- speech */

function useSpeech() {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  const voices = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (!supported) return;
    const load = () => {
      const all = window.speechSynthesis.getVoices();
      voices.current = [
        ...all.filter((v) => /^en[-_]GB/i.test(v.lang)),
        ...all.filter((v) => /^en/i.test(v.lang) && !/^en[-_]GB/i.test(v.lang)),
      ];
    };
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', load);
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  const speak = (lines: Array<[number, string]>, rate = 1) => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    for (const [speaker, text] of lines) {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-GB';
      u.rate = rate;
      const list = voices.current;
      if (list.length > 1) u.voice = list[speaker % list.length];
      else {
        if (list[0]) u.voice = list[0];
        u.pitch = speaker ? 0.8 : 1.15;
      }
      window.speechSynthesis.speak(u);
    }
  };

  const stop = () => supported && window.speechSynthesis.cancel();
  return { supported, speak, stop };
}

/* -------------------------------------------------------- expert tips */

function ExpertTipsSection() {
  return (
    <div className="space-y-6">
      <div className={`${card} space-y-3`}>
        <h2 className={h2}>Proven tips for all four skills</h2>
        <p className={body}>
          Rewritten in plain words from official advice by the British Council and IDP, who run IELTS, and from former IELTS examiners. Each tip says where it comes from.
        </p>
        <div className="rounded-xl bg-accent-50 dark:bg-accent-950/40 p-4">
          <p className="text-sm font-bold text-accent-800 dark:text-accent-200 mb-2">The 8 rules every expert repeats</p>
          <ol className="list-decimal pl-5 space-y-1 text-sm text-slate-800 dark:text-slate-200">
            {GOLDEN_RULES.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ol>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {SKILL_NAMES.map((skill) => (
          <div key={skill} className={card}>
            <h3 className={`${h2} mb-3`}>{skill}</h3>
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {EXPERT_TIPS[skill].map((tip) => (
                <li key={tip.text} className={`${body} py-2`}>
                  {tip.text} <SourceTag source={tip.source} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div>
        <h2 className={`${h2} mb-3`}>Templates you can use in the test room</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {TEST_ROOM_TEMPLATES.map((t) => (
            <div key={t.title} className={`${card} space-y-2`}>
              <h3 className={h3}>{t.title}</h3>
              <ul className="space-y-2">
                {t.steps.map((s) => (
                  <li key={s.label} className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 p-2.5">
                    <b className="block text-sm text-slate-900 dark:text-white">{s.label}</b>
                    <span className={note}>{s.text}</span>
                  </li>
                ))}
              </ul>
              {t.note && <p className={note}>{t.note}</p>}
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className={`${h2} mb-3`}>Traps that cost points, and how to beat them</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          {SKILL_NAMES.map((skill) => (
            <div key={skill} className={card}>
              <h3 className={`${h3} mb-2`}>{skill} traps</h3>
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {TRAPS[skill].map((t) => (
                  <li key={t.trap} className={`${body} py-2`}>
                    <b className="text-accent-700 dark:text-accent-300">{t.trap}</b> {t.fix}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------- writing templates */

function WritingSection() {
  const max = Math.max(...TASK1_MODEL.data.map((d) => Math.max(d.a, d.b)));
  return (
    <div className="space-y-6">
      <div className={`${card} space-y-2`}>
        <h2 className={h2}>Band 7 writing templates</h2>
        <p className={body}>
          These are skeletons, not sentences to memorise. Examiners give no credit for learned-by-heart sentences that could fit any question, so keep the structure and fill every highlighted slot with words about your question.
        </p>
        <p className="rounded-xl bg-accent-50 dark:bg-accent-950/40 p-4 text-sm text-slate-800 dark:text-slate-200">
          <b className="text-accent-800 dark:text-accent-200">The band 7 formula:</b> answer all parts of the question, keep one clear position from the first paragraph to the last, give each body paragraph one main idea with an explanation and a specific example, and make most sentences error-free.
        </p>
      </div>

      <div>
        <h3 className={`${h2} mb-3`}>Task 2: five question types, five frames</h3>
        <div className="grid gap-4 lg:grid-cols-2">
          {TASK2_FRAMES.map((f) => (
            <FrameCard key={f.type} frame={f} />
          ))}
          <div className={`${card} space-y-2`}>
            <h3 className={h3}>Plan in 5 minutes</h3>
            <ol className="list-decimal pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
              {PLAN_STEPS.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className={h2}>A full band 7+ essay using the "both views" frame</h3>
        <p className={note}>Question: "{MODEL_ESSAY.question}" An original model written for this app.</p>
        <Annotated paragraphs={MODEL_ESSAY.paragraphs} />
      </div>

      <div className="space-y-3">
        <h3 className={h2}>Same idea, two bands</h3>
        <p className={note}>Question: {BAND_COMPARISON.question}</p>
        <div className="grid gap-4 md:grid-cols-2">
          <div className={card}>
            <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100 mb-2">Around band 6</span>
            <p className={body}>{BAND_COMPARISON.band6}</p>
          </div>
          <div className={card}>
            <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-full bg-brand-600 text-white mb-2">Around band 7.5</span>
            <p className={body}>{BAND_COMPARISON.band75}</p>
          </div>
        </div>
        <div className={card}>
          <h4 className={h3}>What changed</h4>
          <ul className="list-disc pl-5 mt-2 space-y-1 text-sm text-slate-700 dark:text-slate-300">
            {BAND_COMPARISON.changes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className={h2}>Task 1 Academic</h3>
        <div className="grid gap-4 lg:grid-cols-2">
          <FrameCard frame={TASK1_FRAME} />
          <div className={`${card} overflow-x-auto`}>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-3">Chart</th>
                  <th className="py-2 pr-3">Overview</th>
                  <th className="py-2">Key language</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {CHART_TYPES.map((c) => (
                  <tr key={c.type}>
                    <td className="py-2 pr-3 font-semibold text-slate-900 dark:text-white">{c.type}</td>
                    <td className="py-2 pr-3">{c.overview}</td>
                    <td className="py-2">{c.language}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className={card}>
          <p className={note}>{TASK1_MODEL.title}</p>
          <div className="mt-2 flex gap-4 text-xs text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5"><i className="inline-block w-3 h-3 rounded-sm bg-brand-300" />{TASK1_MODEL.years[0]}</span>
            <span className="inline-flex items-center gap-1.5"><i className="inline-block w-3 h-3 rounded-sm bg-brand-600" />{TASK1_MODEL.years[1]}</span>
          </div>
          <div className="mt-3 space-y-3 max-w-xl">
            {TASK1_MODEL.data.map((d) => (
              <div key={d.group} className="grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-3 text-sm">
                <span className="text-slate-700 dark:text-slate-300">{d.group}</span>
                <div className="space-y-1">
                  <div className="h-4 rounded bg-brand-300 text-2xs font-bold text-brand-950 text-right pr-1.5 min-w-8" style={{ width: `${(d.a / max) * 100}%` }}>{d.a}</div>
                  <div className="h-4 rounded bg-brand-600 text-2xs font-bold text-white text-right pr-1.5 min-w-8" style={{ width: `${(d.b / max) * 100}%` }}>{d.b}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <Annotated paragraphs={TASK1_MODEL.paragraphs} />
      </div>

      <div className="space-y-3">
        <h3 className={h2}>Task 1 General Training: letters</h3>
        <div className="grid gap-4 lg:grid-cols-3">
          {LETTER_FRAMES.map((f) => (
            <FrameCard key={f.type} frame={f} />
          ))}
        </div>
        <div className={`${card} space-y-2`}>
          <p className={note}>Task: {LETTER_MODEL.task}</p>
          {LETTER_MODEL.paragraphs.map((p) => (
            <p key={p} className={`${body} whitespace-pre-line`}>{p}</p>
          ))}
          <p className={note}>{LETTER_MODEL.note} Use "Yours faithfully" when you don't know the person's name and "Yours sincerely" when you do.</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className={card}>
          <h3 className={`${h3} mb-2`}>Paraphrase the question in 4 ways</h3>
          <p className={note}>Question line: "Many young people today spend too much time on social media."</p>
          <ul className="mt-2 space-y-2">
            {PARAPHRASE_WAYS.map((w, i) => (
              <li key={w.title} className={body}>
                <b className="text-slate-900 dark:text-white">{i + 1}. {w.title}:</b> {w.example}
              </li>
            ))}
          </ul>
        </div>
        <div className={card}>
          <h3 className={`${h3} mb-2`}>Final 5-minute check</h3>
          <ul className="space-y-1.5">
            {WRITING_CHECKLIST.map((c) => (
              <li key={c} className={`${body} flex gap-2`}>
                <span className="mt-1 inline-block w-4 h-4 shrink-0 rounded border-2 border-brand-500" aria-hidden="true" />
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className={`${card} overflow-x-auto`}>
          <h3 className={`${h3} mb-2`}>Band 7 grammar toolkit</h3>
          <p className={note}>Use 3 or 4 of these in each essay. A correct simple sentence scores better than a broken complex one.</p>
          <table className="w-full text-sm mt-2">
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {GRAMMAR_PATTERNS.map((g) => (
                <tr key={g.pattern}>
                  <td className="py-2 pr-3 font-semibold text-slate-900 dark:text-white align-top whitespace-nowrap">{g.pattern}</td>
                  <td className="py-2 text-slate-700 dark:text-slate-300">{g.example}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={`${card} overflow-x-auto`}>
          <h3 className={`${h3} mb-2`}>The 13 grammar mistakes examiners see most</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 dark:text-slate-400">
                <th className="py-1 pr-3">Wrong</th>
                <th className="py-1">Right</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {COMMON_MISTAKES.map((m) => (
                <tr key={m.wrong}>
                  <td className="py-2 pr-3 text-accent-700 dark:text-accent-300 line-through decoration-1">{m.wrong}</td>
                  <td className="py-2 text-slate-800 dark:text-slate-200">{m.right}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h3 className={`${h2} mb-1`}>Idea bank: 10 common Task 2 topics</h3>
        <p className={`${note} mb-3`}>One point on each side that you can explain and support.</p>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {IDEA_BANK.map((idea) => (
            <div key={idea.topic} className={`${card} space-y-1.5`}>
              <h4 className={h3}>{idea.topic}</h4>
              <p className="text-sm italic text-slate-600 dark:text-slate-400">{idea.question}</p>
              <p className={body}><b>One side:</b> {idea.oneSide}</p>
              <p className={body}><b>Other side:</b> {idea.otherSide}</p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className={`${h2} mb-1`}>Word bank</h3>
        <p className={`${note} mb-3`}>Learn 10 a day and use each one in a sentence. Too many fancy words in one paragraph reads as forced.</p>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {WORD_BANK.map((w) => (
            <div key={w.title} className={card}>
              <h4 className={`${h3} mb-1.5`}>{w.title}</h4>
              {w.items.map((i) => (
                <p key={i} className={body}>{i}</p>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- speaking */

function SpeakingSection() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-3">
        {SPEAKING_PARTS.map((p) => (
          <div key={p.part} className={`${card} space-y-2`}>
            <h3 className={h2}>{p.part}</h3>
            <p className={note}>{p.time}</p>
            <p className={body}>{p.how}</p>
            <p className="text-sm italic text-slate-600 dark:text-slate-400">{p.example}</p>
          </div>
        ))}
      </div>

      <div className={card}>
        <h3 className={`${h3} mb-3`}>Ways to make any answer longer</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {EXTEND_ANSWER.map((e) => (
            <div key={e.title} className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
              <b className="block text-sm text-slate-900 dark:text-white">{e.title}</b>
              <span className={body}>{e.phrase}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={card}>
        <h3 className={`${h3} mb-3`}>Phrase bank: say it a different way each time</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PHRASE_BANK.map((p) => (
            <div key={p.title} className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
              <b className="block text-sm text-slate-900 dark:text-white">{p.title}</b>
              <span className={body}>{p.phrases}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className={h2}>Model Part 2 answer</h3>
        <p className="rounded-xl bg-brand-50 dark:bg-brand-950/60 p-4 text-sm text-slate-800 dark:text-slate-200">
          <b>Cue card:</b> {SPEAKING_MODEL.cueCard}
        </p>
        <Annotated paragraphs={SPEAKING_MODEL.paragraphs} />
        <p className={note}>An original sample of about 230 words, roughly 2 minutes at a calm pace.</p>
      </div>

      <div className="space-y-3">
        <h3 className={h2}>Model Part 3 answers</h3>
        <div className="grid gap-4 md:grid-cols-2">
          {SPEAKING_MODEL.part3.map((p) => (
            <div key={p.q} className={`${card} space-y-2`}>
              <p className={h3}>{p.q}</p>
              <p className={body}>{p.a}</p>
              <p className={note}>{p.note}</p>
            </div>
          ))}
        </div>
      </div>

      <div className={`${card} space-y-2`}>
        <h3 className={h3}>Daily recording routine (15 minutes)</h3>
        <p className={body}>
          Record one Part 2 answer on your phone. Listen back once and write down 3 mistakes: a grammar slip, a word you repeated, a long pause. Record the same topic again and fix them.
        </p>
        <p className={body}>
          <b>Pronunciation quick wins:</b> speak in short word groups, stress the important word in each group, and say word endings clearly (the s in "books", the ed in "worked").
        </p>
        <p className={body}>
          <b>Part 1 topics to prepare:</b> {SPEAKING_MODEL.part1Topics}.
        </p>
      </div>
    </div>
  );
}

/* --------------------------------------------------- listening & reading */

function ListeningReadingSection() {
  return (
    <div className="space-y-6">
      <div className={`${card} overflow-x-auto`}>
        <h2 className={`${h2} mb-1`}>Listening: what each part sounds like</h2>
        <p className={`${note} mb-3`}>4 parts, 40 questions, about 30 minutes. For 7.5 you need roughly 32–34 correct.</p>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500 dark:text-slate-400">
              <th className="py-2 pr-3">Part</th>
              <th className="py-2 pr-3">What you hear</th>
              <th className="py-2 pr-3">Usual questions</th>
              <th className="py-2">Watch out for</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
            {LISTENING_PARTS.map((p) => (
              <tr key={p.part}>
                <td className="py-2 pr-3 font-semibold text-slate-900 dark:text-white whitespace-nowrap">{p.part}</td>
                <td className="py-2 pr-3">{p.hear}</td>
                <td className="py-2 pr-3">{p.questions}</td>
                <td className="py-2">{p.watch}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {LISTENING_PHRASES.map((p) => (
          <div key={p.title} className={`${card} space-y-2`}>
            <h3 className={h3}>{p.title}</h3>
            <p className={body}>{p.text}</p>
            <p className={note}>{p.note}</p>
          </div>
        ))}
      </div>

      <div className={card}>
        <h3 className={`${h3} mb-2`}>Spelling list to learn this week</h3>
        <p className={body}>{SPELLING_LIST}</p>
        <p className={`${note} mt-2`}>Spelling counts in Listening and Reading; capital letters don't.</p>
      </div>

      <div className={`${card} overflow-x-auto`}>
        <h2 className={`${h2} mb-1`}>Reading: question type playbook</h2>
        <p className={`${note} mb-3`}>60 minutes, 3 passages, 40 questions. Spend about 17, 20 and 23 minutes on the three passages.</p>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500 dark:text-slate-400">
              <th className="py-2 pr-3">Question type</th>
              <th className="py-2 pr-3">How to do it</th>
              <th className="py-2">The trap</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
            {READING_PLAYBOOK.map((r) => (
              <tr key={r.type}>
                <td className="py-2 pr-3 font-semibold text-slate-900 dark:text-white">{r.type}</td>
                <td className="py-2 pr-3">{r.how}</td>
                <td className="py-2">{r.trap}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={card}>
        <h3 className={`${h3} mb-1`}>Paraphrase spotting: the question says one thing, the text says another</h3>
        <p className={`${note} mb-3`}>Most Reading and Listening answers hide behind synonyms.</p>
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6">
          {PARAPHRASE_PAIRS.map(([a, b]) => (
            <p key={a} className={`${body} break-inside-avoid mb-1`}>
              <b className="text-slate-900 dark:text-white">{a}</b> → {b}
            </p>
          ))}
        </div>
        <p className="mt-3 rounded-xl bg-accent-50 dark:bg-accent-950/40 p-3 text-sm text-slate-800 dark:text-slate-200">
          <b className="text-accent-800 dark:text-accent-200">5 minutes left and still blanks?</b> Stop reading. Fill every empty box with your best guess, check word limits, and make sure every answer is on the answer sheet.
        </p>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- practice */

type TimerMode = 'speaking' | 'task2' | 'task1' | 'reading';

const TIMER_MODES: Record<TimerMode, { label: string; steps: Array<[string, number]> }> = {
  speaking: { label: 'Speaking Part 2: 1 min plan + 2 min talk', steps: [['Plan', 60], ['Talk', 120]] },
  task2: { label: 'Writing Task 2: 40 minutes', steps: [['Write', 2400]] },
  task1: { label: 'Writing Task 1: 20 minutes', steps: [['Write', 1200]] },
  reading: { label: 'One Reading passage: 20 minutes', steps: [['Read', 1200]] },
};

function PracticeTimer() {
  const [mode, setMode] = useState<TimerMode>('speaking');
  const [step, setStep] = useState(0);
  const [left, setLeft] = useState(TIMER_MODES.speaking.steps[0][1]);
  const [running, setRunning] = useState(false);
  const [question, setQuestion] = useState(0);
  const steps = TIMER_MODES[mode].steps;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (!running || left > 0) return;
    if (step < steps.length - 1) {
      setStep(step + 1);
      setLeft(steps[step + 1][1]);
    } else {
      setRunning(false);
    }
  }, [left, running, step, steps]);

  const reset = (m: TimerMode = mode) => {
    setRunning(false);
    setStep(0);
    setLeft(TIMER_MODES[m].steps[0][1]);
  };
  const next = () => {
    setQuestion(Math.floor(Math.random() * 1000));
    reset();
  };

  const total = steps[step][1];
  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, '0');
  const cue = CUE_CARDS[question % CUE_CARDS.length];
  const essay = ESSAY_QUESTIONS[question % ESSAY_QUESTIONS.length];
  const t1 = TASK1_PROMPTS[question % TASK1_PROMPTS.length];

  return (
    <div className="rounded-2xl bg-brand-600 text-white p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex-1 min-w-60">
          <label htmlFor="sprint-timer-mode" className="block text-xs font-semibold text-brand-100 mb-1">What are you practising?</label>
          <select
            id="sprint-timer-mode"
            className="w-full min-h-11 px-3 py-2 rounded-lg text-sm text-slate-900 dark:text-white bg-white dark:bg-slate-900"
            value={mode}
            onChange={(e) => {
              const m = e.target.value as TimerMode;
              setMode(m);
              reset(m);
            }}
          >
            {(Object.keys(TIMER_MODES) as TimerMode[]).map((m) => (
              <option key={m} value={m}>{TIMER_MODES[m].label}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={next} className="inline-flex items-center gap-1.5 min-h-11 px-4 rounded-full border border-white/40 bg-white/10 dark:bg-slate-900/10 hover:bg-white/20 dark:hover:bg-slate-900/20 text-sm font-semibold cursor-pointer">New question</button>
          <button type="button" onClick={() => (left === 0 ? (reset(), setRunning(true)) : setRunning((r) => !r))} className="inline-flex items-center gap-1.5 min-h-11 px-5 rounded-full bg-accent-500 hover:bg-accent-600 text-sm font-semibold cursor-pointer">
            {running ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? 'Pause' : 'Start'}
          </button>
          <button type="button" onClick={() => reset()} className="inline-flex items-center gap-1.5 min-h-11 px-4 rounded-full border border-white/40 bg-white/10 dark:bg-slate-900/10 hover:bg-white/20 dark:hover:bg-slate-900/20 text-sm font-semibold cursor-pointer">
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
        </div>
      </div>
      <div className="grid gap-5 md:grid-cols-[14rem_minmax(0,1fr)] items-start">
        <div aria-live="polite">
          <div className="text-sm font-bold text-brand-100">
            {left === 0 && !running ? 'Time is up' : running ? `${steps[step][0]}${steps.length > 1 ? ` (step ${step + 1} of ${steps.length})` : ''}` : 'Ready'}
          </div>
          <div className="font-mono text-6xl font-bold my-2">{mm}:{ss}</div>
          <div className="h-2 rounded bg-white/20 dark:bg-slate-900/20 overflow-hidden">
            <div className="h-full bg-accent-400" style={{ width: `${100 - (left / total) * 100}%` }} />
          </div>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white p-4 space-y-2 text-sm">
          {mode === 'speaking' && (
            <>
              <p className="font-bold">{cue.title}</p>
              <p>You should say:</p>
              <ul className="list-disc pl-5">{cue.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
              <p>{cue.explain}</p>
            </>
          )}
          {mode === 'task2' && (
            <>
              <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-full bg-brand-600 text-white">{essay.type}</span>
              <p>{essay.text}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Write at least 250 words. Plan for 5 minutes first. Paste it into the Writing Lab to check it.</p>
            </>
          )}
          {mode === 'task1' && (
            <>
              <p>{t1}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Find a chart like this in a practice test. Write at least 150 words with a clear overview.</p>
            </>
          )}
          {mode === 'reading' && <p>Time one passage from the official free practice tests (see Sources), or the practice passage below.</p>}
        </div>
      </div>
    </div>
  );
}

function TfngQuiz() {
  const [answers, setAnswers] = useState<Record<number, TfngAnswer>>({});
  const done = Object.keys(answers).length;
  const correct = TFNG_QUESTIONS.filter((q, i) => answers[i] === q.answer).length;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className={card}>
        <p className={note}>Practice passage (invented)</p>
        <p className={`${body} mt-2`}>{TFNG_PASSAGE}</p>
      </div>
      <div className={`${card} space-y-3`}>
        {TFNG_QUESTIONS.map((q, i) => (
          <div key={q.statement} className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <p className={body}>{i + 1}. {q.statement}</p>
            <div className="flex flex-wrap gap-2 mt-2">
              {(['True', 'False', 'Not Given'] as TfngAnswer[]).map((o) => {
                const chosen = answers[i];
                const cls = !chosen
                  ? secondaryButton
                  : o === q.answer
                    ? 'inline-flex min-h-11 items-center px-4 rounded-full bg-emerald-600 text-white text-sm font-semibold'
                    : o === chosen
                      ? 'inline-flex min-h-11 items-center px-4 rounded-full bg-accent-600 text-white text-sm font-semibold'
                      : `${secondaryButton} opacity-60`;
                return (
                  <button key={o} type="button" disabled={!!chosen} className={cls} onClick={() => setAnswers((a) => ({ ...a, [i]: o }))}>
                    {o}
                  </button>
                );
              })}
            </div>
            {answers[i] && (
              <p className={`${note} mt-2`}>
                <span className={answers[i] === q.answer ? good : bad}>{answers[i] === q.answer ? 'Correct.' : `Answer: ${q.answer}.`}</span> {q.why}
              </p>
            )}
          </div>
        ))}
        <div className="flex items-center justify-between" aria-live="polite">
          <p className="font-bold text-slate-900 dark:text-white">{done ? `${correct} of ${done} correct` : ''}</p>
          {done > 0 && <button type="button" className={secondaryButton} onClick={() => setAnswers({})}>Try again</button>}
        </div>
      </div>
    </div>
  );
}

function SpotTheMistake() {
  const [shown, setShown] = useState<Record<number, boolean>>({});
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {SPOT_THE_MISTAKE.map((m, i) => (
        <div key={m.wrong} className={`${card} space-y-2`}>
          <p className={body}>{i + 1}. {m.wrong}</p>
          <button type="button" className={secondaryButton} onClick={() => setShown((s) => ({ ...s, [i]: !s[i] }))}>
            {shown[i] ? 'Hide' : 'Check'}
          </button>
          {shown[i] && <p className="text-sm text-emerald-800 dark:text-emerald-300">{m.right}</p>}
        </div>
      ))}
    </div>
  );
}

type DictationMode = 'pairs' | 'phone' | 'spelling' | 'date' | 'price';

interface DictationItem {
  say: string;
  answer: string;
  show: string;
  kind: AnswerKind;
  hint: string;
}

function makeDictation(mode: DictationMode): DictationItem {
  if (mode === 'pairs') {
    const n = pick(NUMBER_PAIRS);
    const ctx = pick([
      ['The bus leaves from platform ', ' this afternoon.'],
      ['Please turn to page ', ', near the end of the chapter.'],
      ['The tour group has ', ' people in it.'],
      ['The room number is ', ', on the ground floor.'],
    ]);
    return { say: `${ctx[0]}${n}${ctx[1]}`, answer: String(n), show: String(n), kind: 'number', hint: 'Type the number' };
  }
  if (mode === 'phone') {
    let d = '0' + randomInt(1, 9) + Array.from({ length: 8 }, () => randomInt(0, 9)).join('');
    if (Math.random() < 0.6) {
      const i = randomInt(2, 8);
      d = d.slice(0, i) + d[i] + d.slice(i + 1);
    }
    d = d.slice(0, 10);
    return { say: `My phone number is ${digitsOut(d)}.`, answer: d, show: d, kind: 'digits', hint: 'Type the digits only' };
  }
  if (mode === 'spelling') {
    const n = pick(DICTATION_SURNAMES);
    return { say: `My surname is ${n}. That's ${spellOut(n)}.`, answer: n, show: n, kind: 'text', hint: 'Type the surname' };
  }
  if (mode === 'date') {
    const day = randomInt(1, 28);
    const month = pick(MONTHS);
    return { say: `The course starts on the ${ordinalWord(day)} of ${month}.`, answer: `${day} ${month}`, show: `${day} ${month}`, kind: 'date', hint: 'For example: 5 April' };
  }
  const pounds = randomInt(2, 99);
  const pence = pick([0, 25, 50, 75, 99, 30, 15]);
  const price = (pounds + pence / 100).toFixed(2);
  return { say: pence ? `It costs ${pounds} pounds ${pence}.` : `It costs ${pounds} pounds.`, answer: price, show: `£${price}`, kind: 'price', hint: 'For example: 12.50' };
}

const DICTATION_LABELS: Record<DictationMode, string> = {
  pairs: '13 or 30? Number pairs',
  phone: 'Phone numbers',
  spelling: 'Spelled surnames',
  date: 'Dates',
  price: 'Prices',
};

function DictationDrill() {
  const speech = useSpeech();
  const [mode, setMode] = useState<DictationMode>('pairs');
  const [rate, setRate] = useState(1);
  const [item, setItem] = useState<DictationItem>(() => makeDictation('pairs'));
  const [value, setValue] = useState('');
  const [result, setResult] = useState<null | boolean>(null);
  const [score, setScore] = useState({ ok: 0, total: 0 });

  const fresh = (m: DictationMode = mode) => {
    const next = makeDictation(m);
    setItem(next);
    setValue('');
    setResult(null);
    return next;
  };
  const check = () => {
    if (!value.trim()) return;
    const ok = checkAnswer(item.kind, value, item.answer);
    setResult(ok);
    setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), total: s.total + 1 }));
  };

  return (
    <div className={`${card} space-y-3`}>
      <h3 className={h3}>Quick dictation</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="dict-mode" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Drill</label>
          <select id="dict-mode" className={input} value={mode} onChange={(e) => { const m = e.target.value as DictationMode; setMode(m); fresh(m); }}>
            {(Object.keys(DICTATION_LABELS) as DictationMode[]).map((m) => <option key={m} value={m}>{DICTATION_LABELS[m]}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="dict-rate" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Speed</label>
          <select id="dict-rate" className={input} value={rate} onChange={(e) => setRate(Number(e.target.value))}>
            <option value={0.85}>Slower</option>
            <option value={1}>Normal</option>
            <option value={1.12}>Test speed or faster</option>
          </select>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={primaryButton} onClick={() => speech.speak([[0, item.say]], rate)} disabled={!speech.supported}>
          <Play className="w-4 h-4" /> Play
        </button>
        <button type="button" className={secondaryButton} onClick={() => { const n = fresh(); speech.speak([[0, n.say]], rate); }} disabled={!speech.supported}>
          Next
        </button>
      </div>
      <label htmlFor="dict-answer" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Your answer</label>
      <div className="flex gap-2">
        <input id="dict-answer" className={input} value={value} placeholder={item.hint} autoComplete="off" spellCheck={false}
          onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && check()} />
        <button type="button" className={secondaryButton} onClick={check}>Check</button>
      </div>
      <p aria-live="polite" className="text-sm">
        {result === true && <span className={good}><Check className="inline w-4 h-4" /> Correct. Press Next for another.</span>}
        {result === false && (
          <span><span className={bad}><X className="inline w-4 h-4" /> Not quite.</span> The answer was <b>{item.show}</b>. You heard: "{item.say}"</span>
        )}
      </p>
      <p className={note}>Score this session: {score.ok} of {score.total}</p>
      {!speech.supported && <p className={note}>This browser can't read aloud. Open the app in Chrome or Edge, or ask a friend to read the answers to you.</p>}
    </div>
  );
}

function FormDrill() {
  const speech = useSpeech();
  const [values, setValues] = useState<string[]>(() => FORM_QUESTIONS.map(() => ''));
  const [checked, setChecked] = useState(false);
  const results = FORM_QUESTIONS.map((q, i) => checkAnswer(q.kind, values[i], q.answer));
  return (
    <div className={`${card} space-y-3`}>
      <h3 className={h3}>Part 1 form: book a course</h3>
      <p className={body}>Write <b>ONE WORD AND/OR A NUMBER</b> for each answer. Press Play and listen once, as in the test.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={primaryButton} onClick={() => speech.speak(FORM_CONVERSATION, 1)} disabled={!speech.supported}>
          <Play className="w-4 h-4" /> Play conversation
        </button>
        <button type="button" className={secondaryButton} onClick={speech.stop}>Stop</button>
      </div>
      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_12rem] items-center">
        {FORM_QUESTIONS.map((q, i) => (
          <React.Fragment key={q.label}>
            <label htmlFor={`form-${i}`} className="text-sm font-semibold text-slate-800 dark:text-slate-200">{i + 1}. {q.label}</label>
            <input id={`form-${i}`} className={input} value={values[i]} autoComplete="off" spellCheck={false}
              onChange={(e) => { const v = [...values]; v[i] = e.target.value; setValues(v); setChecked(false); }} />
          </React.Fragment>
        ))}
      </div>
      <button type="button" className={secondaryButton} onClick={() => setChecked(true)}>Check answers</button>
      {checked && (
        <div aria-live="polite" className="space-y-1 text-sm">
          {FORM_QUESTIONS.map((q, i) => (
            <p key={q.label}>{i + 1}. {results[i] ? <span className={good}>Correct</span> : <><span className={bad}>Answer:</span> {q.explain}</>}</p>
          ))}
          <p className="font-bold text-slate-900 dark:text-white">{results.filter(Boolean).length} of {FORM_QUESTIONS.length}</p>
        </div>
      )}
      <details className="text-sm">
        <summary className="cursor-pointer font-semibold min-h-11 flex items-center">Show the transcript</summary>
        <div className="space-y-1 mt-2">
          {FORM_CONVERSATION.map(([who, line], i) => (
            <p key={i} className={body}><b>{who ? 'Caller' : 'Receptionist'}:</b> {line}</p>
          ))}
        </div>
      </details>
      {!speech.supported && <p className={note}>This browser can't read aloud. Use the transcript with a friend reading it to you.</p>}
    </div>
  );
}

const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi'];

function ReadingWorkout() {
  const p = READING_PASSAGE;
  const [headings, setHeadings] = useState<string[]>(['', '', '', '']);
  const [gaps, setGaps] = useState<string[]>(['', '', '', '']);
  const [choices, setChoices] = useState<Array<number | null>>([null, null]);
  const [checked, setChecked] = useState(false);

  const rows = useMemo(() => {
    const out: Array<{ ok: boolean; text: string }> = [];
    p.headingAnswers.forEach((a, i) => out.push({ ok: headings[i] === String(a), text: `Answer: ${ROMAN[a]}. ${p.headingWhy[i]}` }));
    p.completion.forEach((c, i) => {
      const ok = checkAnswer('text', gaps[i], c.a);
      const plural = !ok && c.a.endsWith('s') && gaps[i].trim().toLowerCase() === c.a.slice(0, -1);
      out.push({ ok, text: `Answer: ${c.a}${plural ? ' (the plural s matters)' : ''}` });
    });
    p.multipleChoice.forEach((m, i) => out.push({ ok: choices[i] === m.answer, text: `Answer: ${'ABCD'[m.answer]}` }));
    return out;
  }, [headings, gaps, choices, p]);
  const score = rows.filter((r) => r.ok).length;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className={`${card} space-y-2`}>
        <p className={note}>Practice passage (invented). Give yourself 12 minutes.</p>
        <h3 className={h2}>{p.title}</h3>
        {p.paragraphs.map((para) => (
          <p key={para.letter} className={body}><b>{para.letter}</b> {para.text}</p>
        ))}
      </div>
      <div className={`${card} space-y-4`}>
        <div>
          <p className={h3}>Questions 1–4: choose the heading for each paragraph.</p>
          <ol className="list-[lower-roman] pl-6 my-2 text-sm text-slate-700 dark:text-slate-300">
            {p.headings.map((h) => <li key={h}>{h}</li>)}
          </ol>
          <div className="grid gap-2 sm:grid-cols-2">
            {['A', 'B', 'C', 'D'].map((letter, i) => (
              <div key={letter}>
                <label htmlFor={`rh-${i}`} className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">{i + 1}. Paragraph {letter}</label>
                <select id={`rh-${i}`} className={input} value={headings[i]} onChange={(e) => { const v = [...headings]; v[i] = e.target.value; setHeadings(v); }}>
                  <option value="">Choose</option>
                  {ROMAN.map((r, j) => <option key={r} value={String(j)}>{r}</option>)}
                </select>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <p className={h3}>Questions 5–8: write NO MORE THAN TWO WORDS from the passage.</p>
          {p.completion.map((c, i) => (
            <div key={c.q}>
              <label htmlFor={`rc-${i}`} className="block text-sm text-slate-700 dark:text-slate-300 mb-1">{i + 5}. {c.q}</label>
              <input id={`rc-${i}`} className={input} value={gaps[i]} autoComplete="off" spellCheck={false}
                onChange={(e) => { const v = [...gaps]; v[i] = e.target.value; setGaps(v); }} />
            </div>
          ))}
        </div>
        <div className="space-y-3">
          <p className={h3}>Questions 9–10: choose the correct letter.</p>
          {p.multipleChoice.map((m, i) => (
            <fieldset key={m.q}>
              <legend className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">{i + 9}. {m.q}</legend>
              {m.options.map((o, j) => (
                <label key={o} className="flex items-center gap-2 min-h-10 text-sm text-slate-700 dark:text-slate-300">
                  <input type="radio" name={`rm-${i}`} checked={choices[i] === j} onChange={() => { const v = [...choices]; v[i] = j; setChoices(v); }} className="w-5 h-5 accent-brand-600" />
                  {'ABCD'[j]}. {o}
                </label>
              ))}
            </fieldset>
          ))}
        </div>
        <button type="button" className={primaryButton} onClick={() => setChecked(true)}>Check answers</button>
        {checked && (
          <div aria-live="polite" className="space-y-1 text-sm">
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{score} of 10</p>
            <p className={body}>{score >= 9 ? 'Excellent: keep this up and you are in band 8 territory.' : score >= 7 ? 'Good: this is band 7 to 7.5 level.' : 'Read the explanations, then find each answer in the text.'}</p>
            {rows.map((r, i) => (
              <p key={i}>{i + 1}. {r.ok ? <span className={good}>Correct</span> : <span className={bad}>{r.text}</span>}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PracticeSection() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className={h2}>Practice zone</h2>
        <p className={body}>Real test timing, a new question every time, and quick drills with instant answers. All questions are original practice material.</p>
      </div>
      <PracticeTimer />
      <div className="space-y-3">
        <h3 className={h2}>Listening workout: read-aloud drills</h3>
        <p className={note}>Your browser reads these aloud. In the real test you hear everything once. Headphones help.</p>
        <div className="grid gap-4 lg:grid-cols-2">
          <DictationDrill />
          <FormDrill />
        </div>
      </div>
      <div className="space-y-3">
        <h3 className={h2}>Reading workout</h3>
        <ReadingWorkout />
      </div>
      <div className="space-y-3">
        <h3 className={h2}>True, False or Not Given: quick quiz</h3>
        <TfngQuiz />
      </div>
      <div className="space-y-3">
        <h3 className={h2}>Spot the mistake</h3>
        <SpotTheMistake />
      </div>
    </div>
  );
}

/* --------------------------------------------------------- test day & news */

function TestDaySection() {
  return (
    <div className="space-y-6">
      <div className={`${card} space-y-3`}>
        <h2 className={h2}>What's new in IELTS, and 2027</h2>
        <p className={note}>Checked against official IELTS, British Council and IDP announcements on {WHATS_NEW.checked}.</p>
        <p className="rounded-xl bg-accent-50 dark:bg-accent-950/40 p-4 text-sm text-slate-800 dark:text-slate-200">
          <b className="text-accent-800 dark:text-accent-200">2027 in one line:</b> {WHATS_NEW.summary}
        </p>
        <ol className="relative border-l-2 border-brand-500 ml-2 space-y-4 pl-5">
          {WHATS_NEW.items.map((n) => (
            <li key={n.title} className="relative">
              <span className="absolute -left-[29px] top-1 w-3.5 h-3.5 rounded-full bg-accent-500 ring-4 ring-white dark:ring-slate-900" aria-hidden="true" />
              <div className="text-xs font-bold text-brand-700 dark:text-brand-300">{n.date}</div>
              <div className={h3}>{n.title}</div>
              <p className={body}>{n.text}</p>
            </li>
          ))}
        </ol>
        <div className="grid gap-3 sm:grid-cols-2">
          {WHATS_NEW.advice.map((a) => (
            <div key={a.title} className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
              <b className="block text-sm text-slate-900 dark:text-white">{a.title}</b>
              <span className={body}>{a.text}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={`${card} overflow-x-auto`}>
        <h2 className={`${h2} mb-1`}>A 12-day countdown to test day</h2>
        <p className={`${note} mb-3`}>Count back 12 days from your test date. For a plan built around your own test date, hours and weakest skill, use the Sprint planner in the IELTS Sprint tab.</p>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500 dark:text-slate-400">
              <th className="py-2 pr-3">Day</th>
              <th className="py-2 pr-3">Focus</th>
              <th className="py-2">What to do</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
            {TWELVE_DAY_PLAN.map((d) => (
              <tr key={d.day} className={d.mock ? 'bg-accent-50 dark:bg-accent-950/40 font-semibold' : ''}>
                <td className="py-2 px-2 whitespace-nowrap">{d.day}</td>
                <td className="py-2 pr-3">{d.focus}</td>
                <td className="py-2 pr-2">{d.todo}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {TEST_DAY.map((t) => (
          <div key={t.title} className={`${card} space-y-2`}>
            <h3 className={h3}>{t.title}</h3>
            <ul className="space-y-1.5">
              {t.items.map((i) => (
                <li key={i} className={`${body} flex gap-2`}>
                  <span className="mt-1 inline-block w-4 h-4 shrink-0 rounded border-2 border-brand-500" aria-hidden="true" />
                  {i}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className={card}>
        <h3 className={`${h3} mb-2`}>Sources and free official practice</h3>
        <ul className="columns-1 md:columns-2 gap-6 text-sm">
          {SPRINT_SOURCES.map((s) => (
            <li key={s.url} className="break-inside-avoid mb-1.5">
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-brand-700 dark:text-brand-300 underline decoration-accent-400 underline-offset-2">{s.label}</a>
            </li>
          ))}
        </ul>
        <p className={`${note} mt-3`}>Tips are rewritten in our own words. Raw-score ranges are approximate and change a little between tests.</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ page */

export const SprintGuide: React.FC = () => {
  const [section, setSection] = useState<SectionId>('tips');
  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-brand-600 text-white p-6 sm:p-8">
        <p className="text-xs font-semibold text-brand-100 mb-2">IELTS Sprint</p>
        <h1 className="text-3xl sm:text-5xl font-bold font-serif leading-tight">From band 6 to 7.5</h1>
        <p className="mt-3 max-w-2xl text-sm sm:text-base text-brand-50">
          Proven tips for all four skills, band 7 templates, model answers and practice drills, in plain English. You don't need 7.5 in every skill: 8, 7.5, 6.5 and 7 average 7.25, which rounds up to 7.5.
        </p>
      </div>
      <div role="tablist" aria-label="Sprint Guide sections" className="flex gap-2 overflow-x-auto pb-1">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={section === s.id}
            onClick={() => setSection(s.id)}
            className={`inline-flex items-center gap-1.5 min-h-11 px-4 rounded-full text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              section === s.id
                ? 'bg-brand-700 dark:bg-brand-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {s.icon}
            {s.label}
          </button>
        ))}
      </div>
      <div role="tabpanel">
        {section === 'tips' && <ExpertTipsSection />}
        {section === 'writing' && <WritingSection />}
        {section === 'speaking' && <SpeakingSection />}
        {section === 'lr' && <ListeningReadingSection />}
        {section === 'practice' && <PracticeSection />}
        {section === 'testday' && <TestDaySection />}
      </div>
    </div>
  );
};
