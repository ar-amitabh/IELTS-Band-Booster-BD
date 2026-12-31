import React, { useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { Calculator, CalendarDays, ClipboardCheck, LineChart, ListChecks, Download, Printer, Trash2, Languages, CheckSquare, Bug, Monitor } from 'lucide-react';
import type { StudentProfile } from '../types/ielts';
import {
  COMPUTER_TEST_TIPS,
  DAILY_HABITS,
  DRILLS,
  ERROR_REASONS,
  LANGUAGE_TIPS,
  QUESTION_TYPES,
  REVIEW_ROUTINE,
  adviceForReason,
  reasonSummary,
  topWeakSpots,
  weeklyPracticeSet,
  type ErrorEntry,
  type ErrorReason,
  RAW_SCORE_TEST_LABELS,
  RUBRICS,
  SKILLS,
  SKILL_LABELS,
  generatePlan,
  localToday,
  addDays,
  minSumForOverall,
  mockTrend,
  overallBand,
  planToIcs,
  rawScoreNeeded,
  rawScoreTable,
  rawScoreToBand,
  routesToOverall,
  scoreRubric,
  sumBands,
  type MockEntry,
  type RawScoreTest,
  type RubricId,
  type Skill,
  type SkillBands,
} from '../core';

const BAND_OPTIONS = Array.from({ length: 19 }, (_, i) => i / 2);
const MOCK_LOG_KEY = 'ielts_band_booster_mock_log_v1';
const ERROR_LOG_KEY = 'ielts_band_booster_error_log_v1';
const HABITS_KEY = 'ielts_band_booster_habits_v1';
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

type ToolId = 'planner' | 'habits' | 'calculator' | 'converter' | 'mocks' | 'errors' | 'computer' | 'selfcheck' | 'tips';

const TOOLS: Array<{ id: ToolId; label: string; icon: React.ReactNode }> = [
  { id: 'planner', label: 'Sprint planner', icon: <CalendarDays className="w-4 h-4" /> },
  { id: 'habits', label: 'Daily habits', icon: <CheckSquare className="w-4 h-4" /> },
  { id: 'calculator', label: 'Targets', icon: <Calculator className="w-4 h-4" /> },
  { id: 'converter', label: 'Score converter', icon: <ListChecks className="w-4 h-4" /> },
  { id: 'mocks', label: 'Mock log', icon: <LineChart className="w-4 h-4" /> },
  { id: 'errors', label: 'Review and error log', icon: <Bug className="w-4 h-4" /> },
  { id: 'computer', label: 'Computer test tips', icon: <Monitor className="w-4 h-4" /> },
  { id: 'selfcheck', label: 'Self-check', icon: <ClipboardCheck className="w-4 h-4" /> },
  { id: 'tips', label: 'Tips for Bangla speakers', icon: <Languages className="w-4 h-4" /> },
];

const card = 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5';
const label = 'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1';
const input =
  'w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white bg-white dark:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500';
const primaryButton =
  'px-4 py-2 bg-teal-700 dark:bg-teal-600 hover:bg-teal-800 dark:hover:bg-teal-500 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50';

function fromProfile(profile: StudentProfile | null, which: 'currentBands' | 'targetBands', fallback: number): SkillBands {
  const b = profile?.[which];
  return {
    listening: b?.listening ?? fallback,
    reading: b?.reading ?? fallback,
    writing: b?.writing ?? fallback,
    speaking: b?.speaking ?? fallback,
  };
}

function BandSelect({ value, onChange, id }: { value: number; onChange: (v: number) => void; id: string }) {
  return (
    <select id={id} className={input} value={value} onChange={(e) => onChange(Number(e.target.value))}>
      {BAND_OPTIONS.map((b) => (
        <option key={b} value={b}>
          {b.toFixed(1)}
        </option>
      ))}
    </select>
  );
}

function SkillBandInputs({ title, bands, onChange, idPrefix }: { title: string; bands: SkillBands; onChange: (b: SkillBands) => void; idPrefix: string }) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-xs font-bold text-slate-900 dark:text-white mb-1">{title}</legend>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {SKILLS.map((skill) => (
          <div key={skill}>
            <label htmlFor={`${idPrefix}-${skill}`} className={label}>
              {SKILL_LABELS[skill]}
            </label>
            <BandSelect id={`${idPrefix}-${skill}`} value={bands[skill]} onChange={(v) => onChange({ ...bands, [skill]: v })} />
          </div>
        ))}
      </div>
    </fieldset>
  );
}

function downloadFile(name: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/* ---------------------------------------------------------------- calculator */

function BandCalculator({ profile }: { profile: StudentProfile | null }) {
  const [bands, setBands] = useState<SkillBands>(() => fromProfile(profile, 'currentBands', 6));
  const [targetOverall, setTargetOverall] = useState<number>(profile?.targetBands.overall ?? 7);
  const [minimumPerSkill, setMinimumPerSkill] = useState<number>(0);
  const readingTest: RawScoreTest = profile?.examType === 'general' ? 'general-reading' : 'academic-reading';

  const overall = overallBand(bands);
  const sum = sumBands(bands);
  const needed = minSumForOverall(targetOverall);
  const routes = useMemo(
    () =>
      routesToOverall(bands, targetOverall, {
        minimumPerSkill: minimumPerSkill > 0 ? { listening: minimumPerSkill, reading: minimumPerSkill, writing: minimumPerSkill, speaking: minimumPerSkill } : undefined,
      }),
    [bands, targetOverall, minimumPerSkill],
  );

  return (
    <div className={card}>
      <div>
        <h2 className="text-lg font-bold font-serif text-slate-900 dark:text-white">Targets and band calculator</h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          The overall band is the average of the four skills, rounded to the nearest half band. An average ending in .25 rounds up to .5, and .75 rounds up to the next band.
        </p>
      </div>

      <SkillBandInputs title="Your skill bands" bands={bands} onChange={setBands} idPrefix="calc" />

      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-xl bg-teal-50 dark:bg-slate-800 border border-teal-200 dark:border-teal-800 text-center">
          <div className="text-xs font-semibold text-teal-900 dark:text-teal-200">Overall band</div>
          <div className="text-3xl font-bold font-mono text-teal-950 dark:text-teal-50">{overall.toFixed(1)}</div>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">Sum of the four</div>
          <div className="text-3xl font-bold font-mono text-slate-900 dark:text-white">{sum.toFixed(1)}</div>
        </div>
      </div>

      <div className="border-t border-slate-100 dark:border-slate-800 pt-5 space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">What do I need for my target?</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="calc-target" className={label}>
              Target overall
            </label>
            <BandSelect id="calc-target" value={targetOverall} onChange={setTargetOverall} />
          </div>
          <div>
            <label htmlFor="calc-min" className={label}>
              No skill below (optional)
            </label>
            <BandSelect id="calc-min" value={minimumPerSkill} onChange={setMinimumPerSkill} />
          </div>
        </div>
        <p className="text-xs text-slate-700 dark:text-slate-300">
          Overall {targetOverall.toFixed(1)} needs the four bands to add up to at least <strong>{needed.toFixed(1)}</strong>
          {sum >= needed ? '. You already have that.' : `, which is ${(needed - sum).toFixed(1)} more than now.`}
        </p>
        {routes.length === 0 ? (
          <p className="text-xs text-amber-700 dark:text-amber-400">No combination of bands reaches that target with these limits.</p>
        ) : (
          <ol className="space-y-2">
            {routes.map((route, i) => (
              <li key={i} className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="font-bold text-slate-900 dark:text-white">Route {i + 1}</span>
                {SKILLS.map((s) => (
                  <span key={s} className={route.steps[s] > 0 ? 'text-teal-800 dark:text-teal-300 font-semibold' : 'text-slate-500 dark:text-slate-400'}>
                    {SKILL_LABELS[s]} {route.bands[s].toFixed(1)}
                    {route.steps[s] > 0 ? ` (+${(route.steps[s] / 2).toFixed(1)})` : ''}
                    {s === 'listening' && rawScoreNeeded(route.bands[s], 'listening') !== null ? ` · about ${rawScoreNeeded(route.bands[s], 'listening')}/40` : ''}
                    {s === 'reading' && rawScoreNeeded(route.bands[s], readingTest) !== null ? ` · about ${rawScoreNeeded(route.bands[s], readingTest)}/40` : ''}
                  </span>
                ))}
              </li>
            ))}
          </ol>
        )}
        <p className="text-2xs text-slate-500 dark:text-slate-400">
          Routes are sorted by a rough effort score. Pushing Listening and Reading is usually the fastest route, because a few more correct answers raise the band, while Writing and Speaking move slower. Correct answers out of 40 are approximate.
        </p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- converter */

function ScoreConverter() {
  const [test, setTest] = useState<RawScoreTest>('listening');
  const [raw, setRaw] = useState<string>('30');
  const [wanted, setWanted] = useState<number>(7);
  const result = rawScoreToBand(Number(raw), test);
  const needed = rawScoreNeeded(wanted, test);

  return (
    <div className={card}>
      <div>
        <h2 className="text-lg font-bold font-serif text-slate-900 dark:text-white">Listening and Reading score converter</h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Turn correct answers out of 40 into an approximate band. The exact conversion changes slightly between test versions.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label htmlFor="conv-test" className={label}>
            Test
          </label>
          <select id="conv-test" className={input} value={test} onChange={(e) => setTest(e.target.value as RawScoreTest)}>
            {(Object.keys(RAW_SCORE_TEST_LABELS) as RawScoreTest[]).map((t) => (
              <option key={t} value={t}>
                {RAW_SCORE_TEST_LABELS[t]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="conv-raw" className={label}>
            Correct answers (0 to 40)
          </label>
          <input id="conv-raw" type="number" min={0} max={40} className={input} value={raw} onChange={(e) => setRaw(e.target.value)} />
        </div>
        <div className="p-3 rounded-xl bg-teal-50 dark:bg-slate-800 border border-teal-200 dark:border-teal-800 text-center">
          <div className="text-xs font-semibold text-teal-900 dark:text-teal-200">Approximate band</div>
          <div className="text-2xl font-bold font-mono text-teal-950 dark:text-teal-50">{result.band === null ? '–' : result.band.toFixed(1)}</div>
          <div className="text-2xs text-slate-600 dark:text-slate-400">{result.note}</div>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3 text-xs text-slate-700 dark:text-slate-300">
        <div className="w-32">
          <label htmlFor="conv-wanted" className={label}>
            Band I want
          </label>
          <BandSelect id="conv-wanted" value={wanted} onChange={setWanted} />
        </div>
        <p className="pb-2">
          {needed === null ? 'That band is outside the table.' : (
            <>
              Aim for at least <strong>{needed} correct out of 40</strong>.
            </>
          )}
        </p>
      </div>

      <table className="w-full text-xs border-collapse">
        <thead>
          <tr className="text-left text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
            <th className="py-1.5">Correct answers</th>
            <th className="py-1.5">Band</th>
          </tr>
        </thead>
        <tbody>
          {rawScoreTable(test).map((row) => (
            <tr key={row.band} className="border-b border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-mono">
              <td className="py-1">{row.from === row.to ? row.from : `${row.from} to ${row.to}`}</td>
              <td className="py-1">{row.band.toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------------------------------------------------------- planner */

function loadJson<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or disabled: keep working for this session.
  }
}

const LONG_DAY_OPTIONS: Array<{ label: string; days: number[] }> = [
  { label: 'None', days: [] },
  { label: 'Friday and Saturday', days: [5, 6] },
  { label: 'Saturday and Sunday', days: [6, 0] },
];

const PHASE_STYLE: Record<string, string> = {
  Build: 'bg-sky-100 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200',
  Push: 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200',
  Sharpen: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200',
};

function WeeklySetCard({ current, target }: { current: SkillBands; target: SkillBands }) {
  const [week, setWeek] = useState<number>(0);
  const set = weeklyPracticeSet(current, target, 35, week);
  return (
    <div className="p-4 rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/60 dark:bg-teal-950/30 text-xs space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          This week's practice set: {SKILL_LABELS[set.skill]} ({set.minutes} min)
        </h3>
        <button className="text-xs font-semibold text-teal-700 dark:text-teal-400 cursor-pointer" onClick={() => setWeek((w) => w + 1)}>
          Next week's set
        </button>
      </div>
      <p className="text-slate-700 dark:text-slate-300">Aimed at your weakest skill, {set.reason}. Do it once a week on top of the plan.</p>
      <ol className="list-decimal pl-5 space-y-1.5 text-slate-800 dark:text-slate-200">
        {set.drills.map((d) => (
          <li key={d.id}>
            <strong>{d.title}</strong> ({d.minutes} min): {d.steps.join(' ')}
          </li>
        ))}
      </ol>
    </div>
  );
}

function StudyPlanner({ profile, onOpenTool }: { profile: StudentProfile | null; onOpenTool: (t: ToolId) => void }) {
  const today = localToday();
  const [startDate, setStartDate] = useState<string>(today);
  const [testDate, setTestDate] = useState<string>(profile?.examDate || addDays(today, 19));
  const [current, setCurrent] = useState<SkillBands>(() => fromProfile(profile, 'currentBands', 6));
  const [target, setTarget] = useState<SkillBands>(() => fromProfile(profile, 'targetBands', 7));
  const [minutes, setMinutes] = useState<number>(profile ? Math.round(profile.dailyHoursGoal * 60) : 180);
  const [longDayOption, setLongDayOption] = useState<number>(1);
  const [longMinutes, setLongMinutes] = useState<number>(330);
  const [restDay, setRestDay] = useState<number>(-1);
  const [speakingTime, setSpeakingTime] = useState<string>('');
  const [writtenTime, setWrittenTime] = useState<string>('');
  const [useWeakSpots, setUseWeakSpots] = useState<boolean>(true);
  const [showAll, setShowAll] = useState<boolean>(false);

  const weakSpots = useMemo(
    () => topWeakSpots(loadJson<ErrorEntry[]>(ERROR_LOG_KEY, []), 3).map((w) => `${SKILL_LABELS[w.skill]}: ${w.questionType}`),
    [],
  );

  const plan = useMemo(
    () =>
      generatePlan({
        startDate,
        testDate,
        current,
        target,
        minutesPerDay: minutes,
        longDays: LONG_DAY_OPTIONS[longDayOption].days,
        minutesOnLongDays: longMinutes,
        restWeekdays: restDay >= 0 ? [restDay] : [],
        testTimes: { speaking: speakingTime, written: writtenTime },
        weakSpots: useWeakSpots ? weakSpots : [],
      }),
    [startDate, testDate, current, target, minutes, longDayOption, longMinutes, restDay, speakingTime, writtenTime, useWeakSpots, weakSpots],
  );
  // Include every day for the print preview, including when opened with Ctrl+P.
  const [printing, setPrinting] = useState(false);
  useEffect(() => {
    const beforePrint = () => flushSync(() => setPrinting(true));
    const afterPrint = () => setPrinting(false);
    window.addEventListener('beforeprint', beforePrint);
    window.addEventListener('afterprint', afterPrint);
    return () => {
      window.removeEventListener('beforeprint', beforePrint);
      window.removeEventListener('afterprint', afterPrint);
    };
  }, []);
  const visibleDays = showAll || printing ? plan.days : plan.days.slice(0, 21);
  const drillById = useMemo(() => new Map(DRILLS.map((d) => [d.id, d])), []);
  const phaseRanges = (['Build', 'Push', 'Sharpen'] as const)
    .map((phase) => {
      const days = plan.days.filter((d) => d.phase === phase && d.type !== 'test');
      return days.length ? { phase, from: days[0].date, to: days[days.length - 1].date } : null;
    })
    .filter((x): x is { phase: 'Build' | 'Push' | 'Sharpen'; from: string; to: string } => x !== null);

  return (
    <div className={card}>
      <div>
        <h2 className="text-lg font-bold font-serif text-slate-900 dark:text-white">IELTS sprint planner</h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Pick your test date and study time and get a day-by-day sprint: Build, Push and Sharpen phases, full mocks each followed by a review day, the last mock as a dress rehearsal at your real test times, and a light day before the test. Daily habits come on top.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label htmlFor="plan-start" className={label}>
            Start date
          </label>
          <input id="plan-start" type="date" className={input} value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </div>
        <div>
          <label htmlFor="plan-test" className={label}>
            Test date
          </label>
          <input id="plan-test" type="date" className={input} value={testDate} onChange={(e) => setTestDate(e.target.value)} />
        </div>
        <div>
          <label htmlFor="plan-minutes" className={label}>
            Minutes on a normal day
          </label>
          <input id="plan-minutes" type="number" min={15} max={600} step={15} className={input} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} />
        </div>
        <div>
          <label htmlFor="plan-rest" className={label}>
            Weekly rest day
          </label>
          <select id="plan-rest" className={input} value={restDay} onChange={(e) => setRestDay(Number(e.target.value))}>
            <option value={-1}>None</option>
            {WEEKDAYS.map((d, i) => (
              <option key={d} value={i}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="plan-long" className={label}>
            Longer study days
          </label>
          <select id="plan-long" className={input} value={longDayOption} onChange={(e) => setLongDayOption(Number(e.target.value))}>
            {LONG_DAY_OPTIONS.map((o, i) => (
              <option key={o.label} value={i}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="plan-long-min" className={label}>
            Minutes on longer days
          </label>
          <input id="plan-long-min" type="number" min={15} max={600} step={15} className={input} value={longMinutes} disabled={longDayOption === 0} onChange={(e) => setLongMinutes(Number(e.target.value))} />
        </div>
        <div>
          <label htmlFor="plan-speaking-time" className={label}>
            Speaking test time (optional)
          </label>
          <input id="plan-speaking-time" type="time" className={input} value={speakingTime} onChange={(e) => setSpeakingTime(e.target.value)} />
        </div>
        <div>
          <label htmlFor="plan-written-time" className={label}>
            L, R and W start time (optional)
          </label>
          <input id="plan-written-time" type="time" className={input} value={writtenTime} onChange={(e) => setWrittenTime(e.target.value)} />
        </div>
      </div>

      <SkillBandInputs title="Current bands" bands={current} onChange={setCurrent} idPrefix="plan-current" />
      <SkillBandInputs title="Target bands" bands={target} onChange={setTarget} idPrefix="plan-target" />

      <label className="flex items-start gap-2 text-xs text-slate-800 dark:text-slate-200">
        <input type="checkbox" className="mt-0.5 accent-teal-600" checked={useWeakSpots} onChange={(e) => setUseWeakSpots(e.target.checked)} />
        <span>
          Add my weakest question types from the error log to Push and Sharpen days
          {weakSpots.length > 0 ? `: ${weakSpots.join('; ')}` : '. Your error log is empty, so log your first mock to use this.'}
        </span>
      </label>

      {plan.warnings.length > 0 && (
        <ul className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200 list-disc pl-6 space-y-1">
          {plan.warnings.map((w, i) => (
            <li key={i}>{w}</li>
          ))}
        </ul>
      )}

      {plan.days.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {phaseRanges.map((p) => (
              <div key={p.phase} className={`p-3 rounded-xl ${PHASE_STYLE[p.phase]}`}>
                <div className="font-bold">{p.phase}</div>
                <div>
                  {p.from} to {p.to}
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 space-y-1">
            <div>
              {plan.days.length - 1} days before the test, {plan.mockDates.length} full mock{plan.mockDates.length === 1 ? '' : 's'}
              {plan.mockDates.length > 0 ? `: ${plan.mockDates.join(', ')}` : ''}. Overall now {plan.currentOverall.toFixed(1)}, target {plan.targetOverall.toFixed(1)}.
            </div>
            <div>
              Every day, on top of the plan: {DAILY_HABITS.map((h) => `${h.minutes} min ${h.title.toLowerCase()}`).join(' and ')}.{' '}
              <button className="font-semibold text-teal-700 dark:text-teal-400 cursor-pointer" onClick={() => onOpenTool('habits')}>
                Tick them off
              </button>
            </div>
            <div>
              Time split: {SKILLS.map((s) => `${SKILL_LABELS[s]} ${plan.focusShare[s]}%`).join(', ')}.
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button className={primaryButton} onClick={() => downloadFile('ielts-sprint.ics', planToIcs(plan), 'text/calendar')}>
              <span className="inline-flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5" /> Add mocks and test day to my calendar (.ics)
              </span>
            </button>
            <button
              className="px-4 py-2 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-lg cursor-pointer"
              onClick={() => downloadFile('ielts-sprint-every-day.ics', planToIcs(plan, { includeStudyDays: true }), 'text/calendar')}
            >
              Every day (.ics)
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-lg cursor-pointer"
              onClick={() => window.print()}
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" /> Print
            </button>
          </div>

          <div className="study-plan-days overflow-x-auto">
            <table className="w-full text-xs border-collapse min-w-[560px]">
              <thead>
                <tr className="text-left text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                  <th className="py-2 pr-2">Day</th>
                  <th className="py-2 pr-2">Date</th>
                  <th className="py-2 pr-2">Phase</th>
                  <th className="py-2">Focus and tasks</th>
                </tr>
              </thead>
              <tbody>
                {visibleDays.map((day) => (
                  <tr
                    key={day.date}
                    className={`border-b border-slate-100 dark:border-slate-800 align-top ${
                      day.type === 'mock' || day.type === 'test' ? 'bg-teal-50/70 dark:bg-teal-950/30' : ''
                    }`}
                  >
                    <td className="py-2 pr-2 font-mono">{day.dayNumber}</td>
                    <td className="py-2 pr-2 font-mono whitespace-nowrap">{day.date}</td>
                    <td className="py-2 pr-2">
                      <span className={`px-1.5 py-0.5 rounded ${PHASE_STYLE[day.phase]}`}>{day.phase}</span>
                    </td>
                    <td className="py-2 space-y-1">
                      <div className="font-semibold text-slate-900 dark:text-white">{day.label}</div>
                      {day.blocks.map((b, i) => {
                        const drill = drillById.get(b.drillId);
                        return (
                          <div key={i} className="text-slate-700 dark:text-slate-300">
                            <span className="font-mono">{b.minutes} min</span> {b.drillId === 'review' || b.drillId === 'taper' ? 'All skills' : SKILL_LABELS[b.skill]}: {b.title}
                            {drill && <span className="text-slate-500 dark:text-slate-400"> ({drill.steps[0]})</span>}
                          </div>
                        );
                      })}
                      {day.type === 'review' && (
                        <button className="text-teal-700 dark:text-teal-400 font-semibold cursor-pointer" onClick={() => onOpenTool('errors')}>
                          Open the review routine and error log
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {plan.days.length > 21 && (
            <button className="text-xs font-semibold text-teal-700 dark:text-teal-400 cursor-pointer" onClick={() => setShowAll((v) => !v)}>
              {showAll ? 'Show fewer days' : `Show all ${plan.days.length} days`}
            </button>
          )}

          <WeeklySetCard current={current} target={target} />
        </>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- daily habits */

function DailyHabits() {
  const today = localToday();
  const [done, setDone] = useState<Record<string, string[]>>(() => loadJson<Record<string, string[]>>(HABITS_KEY, {}));
  useEffect(() => saveJson(HABITS_KEY, done), [done]);

  const todayDone = new Set(done[today] ?? []);
  const toggle = (id: string) => {
    const next = new Set(todayDone);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setDone({ ...done, [today]: [...next] });
  };
  const fullDay = (date: string) => DAILY_HABITS.every((h) => (done[date] ?? []).includes(h.id));
  let streak = 0;
  for (let d = fullDay(today) ? today : addDays(today, -1); fullDay(d); d = addDays(d, -1)) streak += 1;
  const last14 = Array.from({ length: 14 }, (_, i) => addDays(today, i - 13));

  return (
    <div className={card}>
      <div>
        <h2 className="text-lg font-bold font-serif text-slate-900 dark:text-white">Daily habits</h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">About 30 minutes every day, on top of your sprint plan. Small daily practice keeps Speaking fluent and grows your vocabulary.</p>
      </div>
      <div className="space-y-2">
        {DAILY_HABITS.map((h) => (
          <label key={h.id} className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs cursor-pointer">
            <input type="checkbox" className="mt-0.5 accent-teal-600 w-4 h-4" checked={todayDone.has(h.id)} onChange={() => toggle(h.id)} />
            <span>
              <span className="font-bold text-slate-900 dark:text-white">
                {h.minutes} min: {h.title}
              </span>
              <span className="block text-slate-600 dark:text-slate-400">{h.detail}</span>
            </span>
          </label>
        ))}
      </div>
      <div className="text-xs text-slate-800 dark:text-slate-200">
        Streak: <strong>{streak}</strong> day{streak === 1 ? '' : 's'} with both habits done.
      </div>
      <div className="flex gap-1" aria-label="Last 14 days">
        {last14.map((d) => (
          <div
            key={d}
            title={d}
            className={`h-6 flex-1 rounded ${fullDay(d) ? 'bg-teal-500' : (done[d] ?? []).length > 0 ? 'bg-teal-200 dark:bg-teal-800' : 'bg-slate-200 dark:bg-slate-800'}`}
          />
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- review and error log */

function ErrorLog({ profile }: { profile: StudentProfile | null }) {
  const [entries, setEntries] = useState<ErrorEntry[]>(() => loadJson<ErrorEntry[]>(ERROR_LOG_KEY, []));
  const [routineDone, setRoutineDone] = useState<boolean[]>(REVIEW_ROUTINE.map(() => false));
  const [form, setForm] = useState<Omit<ErrorEntry, 'id'>>({
    date: localToday(),
    source: 'Mock 1',
    skill: 'reading',
    questionType: QUESTION_TYPES.reading[0],
    reason: ERROR_REASONS[0],
    fix: '',
  });
  useEffect(() => saveJson(ERROR_LOG_KEY, entries), [entries]);

  const top = topWeakSpots(entries, 3);
  const reasons = reasonSummary(entries);
  const current = fromProfile(profile, 'currentBands', 6);
  const target = fromProfile(profile, 'targetBands', 7);

  const add = () => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setEntries((prev) => [...prev, { ...form, id }]);
    setForm({ ...form, fix: '' });
  };

  return (
    <div className="space-y-6">
      <div className={card}>
        <div>
          <h2 className="text-lg font-bold font-serif text-slate-900 dark:text-white">Review routine after each mock</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">About 2 hours, on the day after a mock. Tick each step as you go.</p>
        </div>
        <ol className="space-y-2">
          {REVIEW_ROUTINE.map((step, i) => (
            <li key={i}>
              <label className="flex items-start gap-2 text-xs text-slate-800 dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-0.5 accent-teal-600"
                  checked={routineDone[i]}
                  onChange={(e) => setRoutineDone(routineDone.map((v, j) => (j === i ? e.target.checked : v)))}
                />
                <span>
                  <strong>{i + 1}.</strong> {step}
                </span>
              </label>
            </li>
          ))}
        </ol>
      </div>

      <div className={card}>
        <div>
          <h2 className="text-lg font-bold font-serif text-slate-900 dark:text-white">Error log</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Log each wrong answer or weak point with the question type and why it went wrong. Your top 3 weak question types feed the next days of the sprint planner.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="err-date" className={label}>
              Date
            </label>
            <input id="err-date" type="date" className={input} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
          <div>
            <label htmlFor="err-source" className={label}>
              From
            </label>
            <input id="err-source" className={input} value={form.source} placeholder="Mock 1" onChange={(e) => setForm({ ...form, source: e.target.value })} />
          </div>
          <div>
            <label htmlFor="err-skill" className={label}>
              Skill
            </label>
            <select
              id="err-skill"
              className={input}
              value={form.skill}
              onChange={(e) => {
                const skill = e.target.value as Skill;
                setForm({ ...form, skill, questionType: QUESTION_TYPES[skill][0] });
              }}
            >
              {SKILLS.map((s) => (
                <option key={s} value={s}>
                  {SKILL_LABELS[s]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="err-type" className={label}>
              Question type
            </label>
            <select id="err-type" className={input} value={form.questionType} onChange={(e) => setForm({ ...form, questionType: e.target.value })}>
              {QUESTION_TYPES[form.skill].map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="err-reason" className={label}>
              Why it was wrong
            </label>
            <select id="err-reason" className={input} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value as ErrorReason })}>
              {ERROR_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="err-fix" className={label}>
              Fix (optional)
            </label>
            <input id="err-fix" className={input} value={form.fix} placeholder="What I will do next time" onChange={(e) => setForm({ ...form, fix: e.target.value })} />
          </div>
        </div>
        <button className={primaryButton} onClick={add}>
          Add to error log
        </button>

        {top.length > 0 && (
          <div className="p-4 rounded-xl bg-teal-50 dark:bg-slate-800 border border-teal-200 dark:border-teal-800 text-xs text-teal-950 dark:text-teal-100 space-y-2">
            <div className="font-bold text-sm">Your weakest question types right now</div>
            <ol className="list-decimal pl-5 space-y-1.5">
              {top.map((w) => (
                <li key={`${w.skill}-${w.questionType}`}>
                  <strong>
                    {SKILL_LABELS[w.skill]}: {w.questionType}
                  </strong>{' '}
                  ({w.count} error{w.count === 1 ? '' : 's'}, mostly "{w.mainReason.toLowerCase()}"). {adviceForReason(w.mainReason)}
                </li>
              ))}
            </ol>
            <div>These now appear as a daily drill on Push and Sharpen days in the sprint planner.</div>
          </div>
        )}

        {reasons.length > 0 && (
          <div className="text-xs text-slate-700 dark:text-slate-300">
            Why answers went wrong: {reasons.map((r) => `${r.reason} ${r.count}`).join(', ')}.
          </div>
        )}

        {entries.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse min-w-[560px]">
              <thead>
                <tr className="text-left text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                  <th className="py-1.5 pr-2">Date</th>
                  <th className="py-1.5 pr-2">From</th>
                  <th className="py-1.5 pr-2">Skill</th>
                  <th className="py-1.5 pr-2">Question type</th>
                  <th className="py-1.5 pr-2">Why wrong</th>
                  <th className="py-1.5 pr-2">Fix</th>
                  <th className="py-1.5 sr-only">Delete</th>
                </tr>
              </thead>
              <tbody>
                {[...entries].reverse().map((e) => (
                  <tr key={e.id} className="border-b border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-200">
                    <td className="py-1 pr-2 font-mono whitespace-nowrap">{e.date}</td>
                    <td className="py-1 pr-2">{e.source}</td>
                    <td className="py-1 pr-2">{SKILL_LABELS[e.skill]}</td>
                    <td className="py-1 pr-2">{e.questionType}</td>
                    <td className="py-1 pr-2">{e.reason}</td>
                    <td className="py-1 pr-2">{e.fix}</td>
                    <td className="py-1 text-right">
                      <button aria-label="Delete this error" className="text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-300 cursor-pointer" onClick={() => setEntries((prev) => prev.filter((x) => x.id !== e.id))}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <WeeklySetCard current={current} target={target} />
    </div>
  );
}

/* ---------------------------------------------------------------- computer test tips */

function ComputerTips() {
  return (
    <div className={card}>
      <div>
        <h2 className="text-lg font-bold font-serif text-slate-900 dark:text-white">Computer-delivered test tips</h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">If you take IELTS on a computer, practise the way you will sit it.</p>
      </div>
      <ul className="space-y-3">
        {COMPUTER_TEST_TIPS.map((t) => (
          <li key={t.title} className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
            <div className="font-bold text-slate-900 dark:text-white">
              {t.skill === 'general' ? 'All parts' : SKILL_LABELS[t.skill]}: {t.title}
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-1">{t.tip}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------------------------------------------------------------- mock log */

function loadMockLog(): MockEntry[] {
  try {
    const saved = localStorage.getItem(MOCK_LOG_KEY);
    return saved ? (JSON.parse(saved) as MockEntry[]) : [];
  } catch {
    return [];
  }
}

function MockLog({ profile }: { profile: StudentProfile | null }) {
  const [entries, setEntries] = useState<MockEntry[]>(loadMockLog);
  const [form, setForm] = useState<Omit<MockEntry, 'id'>>({
    date: localToday(),
    listeningRaw: 28,
    readingRaw: 28,
    readingTest: profile?.examType === 'general' ? 'general-reading' : 'academic-reading',
    writing: 6,
    speaking: 6,
  });

  useEffect(() => {
    try {
      localStorage.setItem(MOCK_LOG_KEY, JSON.stringify(entries));
    } catch {
      // Storage full or disabled: the log still works for this session.
    }
  }, [entries]);

  const target = profile ? fromProfile(profile, 'targetBands', 7) : undefined;
  const trend = mockTrend(entries, target);

  const addEntry = () => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setEntries((prev) => [...prev, { ...form, id }]);
  };

  return (
    <div className={card}>
      <div>
        <h2 className="text-lg font-bold font-serif text-slate-900 dark:text-white">Mock test log</h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Log each practice test to see your bands over time and which skill to work on next. Saved only in this browser.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
        <div className="col-span-2 sm:col-span-1">
          <label htmlFor="mock-date" className={label}>
            Date
          </label>
          <input id="mock-date" type="date" className={input} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        </div>
        <div>
          <label htmlFor="mock-l" className={label}>
            Listening /40
          </label>
          <input id="mock-l" type="number" min={0} max={40} className={input} value={form.listeningRaw} onChange={(e) => setForm({ ...form, listeningRaw: Number(e.target.value) })} />
        </div>
        <div>
          <label htmlFor="mock-r" className={label}>
            Reading /40
          </label>
          <input id="mock-r" type="number" min={0} max={40} className={input} value={form.readingRaw} onChange={(e) => setForm({ ...form, readingRaw: Number(e.target.value) })} />
        </div>
        <div>
          <label htmlFor="mock-rt" className={label}>
            Reading type
          </label>
          <select id="mock-rt" className={input} value={form.readingTest} onChange={(e) => setForm({ ...form, readingTest: e.target.value as MockEntry['readingTest'] })}>
            <option value="academic-reading">Academic</option>
            <option value="general-reading">General</option>
          </select>
        </div>
        <div>
          <label htmlFor="mock-w" className={label}>
            Writing band
          </label>
          <BandSelect id="mock-w" value={form.writing} onChange={(v) => setForm({ ...form, writing: v })} />
        </div>
        <div>
          <label htmlFor="mock-s" className={label}>
            Speaking band
          </label>
          <BandSelect id="mock-s" value={form.speaking} onChange={(v) => setForm({ ...form, speaking: v })} />
        </div>
      </div>
      <button className={primaryButton} onClick={addEntry}>
        Add this mock
      </button>

      {trend.latest && (
        <div className="p-3 rounded-xl bg-teal-50 dark:bg-slate-800 border border-teal-200 dark:border-teal-800 text-xs text-teal-950 dark:text-teal-100 space-y-1">
          <div>
            Latest overall: <strong className="font-mono">{trend.latest.overall.toFixed(1)}</strong>
            {trend.results.length > 1 && (
              <>
                {' '}· Since your first mock:{' '}
                {SKILLS.map((s) => `${SKILL_LABELS[s]} ${trend.change[s] >= 0 ? '+' : ''}${trend.change[s].toFixed(1)}`).join(', ')}
              </>
            )}
          </div>
          {trend.nextFocus && (
            <div>
              Work on <strong>{SKILL_LABELS[trend.nextFocus]}</strong> next
              {target ? ', the skill furthest below your target.' : ', your lowest skill.'}
            </div>
          )}
          {trend.slipped.length > 0 && <div>Dropped since the last mock: {trend.slipped.map((s) => SKILL_LABELS[s]).join(', ')}. Check what changed.</div>}
        </div>
      )}

      {trend.results.length > 0 && (
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="text-left text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
              <th className="py-1.5">Date</th>
              {SKILLS.map((s) => (
                <th key={s} className="py-1.5">
                  {SKILL_LABELS[s].slice(0, 1)}
                </th>
              ))}
              <th className="py-1.5">Overall</th>
              <th className="py-1.5 sr-only">Delete</th>
            </tr>
          </thead>
          <tbody>
            {[...trend.results].reverse().map((r) => (
              <tr key={r.entry.id} className="border-b border-slate-100 dark:border-slate-800 font-mono text-slate-800 dark:text-slate-200">
                <td className="py-1">{r.entry.date}</td>
                {SKILLS.map((s) => (
                  <td key={s} className="py-1">
                    {r.bands[s].toFixed(1)}
                  </td>
                ))}
                <td className="py-1 font-bold">{r.overall.toFixed(1)}</td>
                <td className="py-1 text-right">
                  <button
                    aria-label={`Delete mock from ${r.entry.date}`}
                    className="text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-300 cursor-pointer"
                    onClick={() => setEntries((prev) => prev.filter((e) => e.id !== r.entry.id))}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- self-check */

function SelfCheck() {
  const [rubricId, setRubricId] = useState<RubricId>('writing-task2');
  const [ticked, setTicked] = useState<Record<string, boolean>>({});
  const rubric = RUBRICS[rubricId];
  const result = scoreRubric(rubricId, ticked);

  return (
    <div className={card}>
      <div>
        <h2 className="text-lg font-bold font-serif text-slate-900 dark:text-white">Writing and Speaking self-check</h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Tick only what is clearly true of your answer, or ask a study partner to tick for you. The result is a rough guide to practice, not an official score.
        </p>
      </div>
      <div className="w-full sm:w-64">
        <label htmlFor="rubric" className={label}>
          What are you checking?
        </label>
        <select
          id="rubric"
          className={input}
          value={rubricId}
          onChange={(e) => {
            setRubricId(e.target.value as RubricId);
            setTicked({});
          }}
        >
          {(Object.keys(RUBRICS) as RubricId[]).map((id) => (
            <option key={id} value={id}>
              {RUBRICS[id].title}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rubric.criteria.map((c) => (
          <fieldset key={c.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
            <legend className="px-1 text-xs font-bold text-slate-900 dark:text-white">{c.name}</legend>
            {c.checks.map((check, i) => {
              const key = `${c.id}:${i}`;
              return (
                <label key={key} className="flex items-start gap-2 text-xs text-slate-800 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-0.5 accent-teal-600"
                    checked={Boolean(ticked[key])}
                    onChange={(e) => setTicked({ ...ticked, [key]: e.target.checked })}
                  />
                  <span>{check}</span>
                </label>
              );
            })}
          </fieldset>
        ))}
      </div>

      <div className="p-4 rounded-xl bg-teal-50 dark:bg-slate-800 border border-teal-200 dark:border-teal-800 text-xs text-teal-950 dark:text-teal-100 space-y-1.5">
        <div>
          Rough self-estimate: <strong className="font-mono text-base">{result.roughBand.toFixed(1)}</strong>
        </div>
        <div>
          Practise <strong>{result.focus.name}</strong> first.
          {result.focus.missing.length > 0 && ` Start with: ${result.focus.missing[0]}`}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- language tips */

function LanguageTips() {
  const [code, setCode] = useState<string>(LANGUAGE_TIPS[0].code);
  const set = LANGUAGE_TIPS.find((s) => s.code === code) ?? LANGUAGE_TIPS[0];

  return (
    <div className={card}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold font-serif text-slate-900 dark:text-white">Common mistakes by first language</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Mistakes that come from how your first language works, with the fix and a short practice. Fixing these is often the fastest half band.
          </p>
        </div>
        <div className="w-full sm:w-48">
          <label htmlFor="tips-lang" className={label}>
            First language
          </label>
          <select id="tips-lang" className={input} value={code} onChange={(e) => setCode(e.target.value)}>
            {LANGUAGE_TIPS.map((s) => (
              <option key={s.code} value={s.code}>
                {s.name} ({s.nativeName})
              </option>
            ))}
          </select>
        </div>
      </div>

      <ol className="space-y-3">
        {set.tips.map((tip) => (
          <li key={tip.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs space-y-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-bold text-slate-900 dark:text-white text-sm">{tip.title}</span>
              <span className="font-mono text-2xs text-slate-500 dark:text-slate-400">{tip.area}</span>
            </div>
            <p className="text-slate-700 dark:text-slate-300">{tip.why}</p>
            <p className="text-rose-800 dark:text-rose-300">
              <span className="font-semibold">Instead of:</span> {tip.wrong}
            </p>
            <p className="text-emerald-800 dark:text-emerald-300">
              <span className="font-semibold">Say or write:</span> {tip.right}
            </p>
            <p className="text-slate-700 dark:text-slate-300">
              <span className="font-semibold">Practice:</span> {tip.practice}
            </p>
          </li>
        ))}
      </ol>
      <p className="text-2xs text-slate-500 dark:text-slate-400">
        Speak another language? Add tips for it in src/core/languageTips.ts on GitHub.
      </p>
    </div>
  );
}

/* ---------------------------------------------------------------- toolkit */

export const BandToolkit: React.FC<{ profile: StudentProfile | null }> = ({ profile }) => {
  const [tool, setTool] = useState<ToolId>('planner');

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div>
        <div className="text-xs font-mono font-semibold text-teal-700 dark:text-teal-400">Free · Offline · No account needed</div>
        <h1 className="text-2xl font-bold font-serif text-slate-900 dark:text-white mt-1">IELTS Sprint toolkit</h1>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
          Everything on this page runs in your browser and works without an AI key. Your plans, logs and answers stay on this device and are never sent anywhere.
        </p>
      </div>

      <div role="tablist" aria-label="Toolkit tools" className="flex flex-wrap gap-2">
        {TOOLS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tool === t.id}
            onClick={() => setTool(t.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
              tool === t.id
                ? 'bg-teal-600 border-teal-600 text-white'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {tool === 'planner' && <StudyPlanner profile={profile} onOpenTool={setTool} />}
      {tool === 'habits' && <DailyHabits />}
      {tool === 'calculator' && <BandCalculator profile={profile} />}
      {tool === 'converter' && <ScoreConverter />}
      {tool === 'mocks' && <MockLog profile={profile} />}
      {tool === 'errors' && <ErrorLog profile={profile} />}
      {tool === 'computer' && <ComputerTips />}
      {tool === 'selfcheck' && <SelfCheck />}
      {tool === 'tips' && <LanguageTips />}
    </div>
  );
};
