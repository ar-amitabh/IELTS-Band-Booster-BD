import React, { useState } from 'react';
import { postApi } from '../lib/api';
import { StudentProfile } from '../types/ielts';
import { useWeaknessTracker } from '../hooks/useWeaknessTracker';

interface WeaknessDiagnosticRadarProps {
  profile: StudentProfile;
  onInjectTasksIntoSchedule: (drills: Array<{ title: string; module: string; durationMinutes: number; instructions: string }>) => void;
}

interface SeverityItem {
  module: string;
  trapName: string;
  severity: 'critical' | 'moderate' | 'minor';
  estimatedBandPenalty: string;
  surgicalFix: string;
}

interface WeaknessAnalysis {
  rootCauseDiagnosis: string;
  overallRiskLevel: 'High' | 'Moderate' | 'Controlled';
  severityMatrix: SeverityItem[];
  targetedDailyDrills: Array<{
    title: string;
    module: string;
    durationMinutes: number;
    instructions: string;
  }>;
  examinerInsight: string;
}

const COMMON_IELTS_TRAPS = [
  { id: 'w_t2_examples', module: 'Writing', label: 'Lack of specific real-world examples in Task 2 body paragraphs' },
  { id: 'w_cc_repetitive', module: 'Writing', label: 'Repetitive mechanical linkers (Firstly, Secondly, Furthermore)' },
  { id: 'w_t1_no_overview', module: 'Writing', label: 'Missing or data-heavy Task 1 overview' },
  { id: 'r_tfng_confusion', module: 'Reading', label: 'Conflating False (contradicted) with Not Given (unmentioned)' },
  { id: 'r_headings_trap', module: 'Reading', label: 'Falling for paragraph heading distractors with keyword matching' },
  { id: 'r_p3_time_out', module: 'Reading', label: 'Running out of time on Passage 3 due to slow Passage 1 & 2 pacing' },
  { id: 'l_self_correct', module: 'Listening', label: 'Audio speaker self-correction trap (writing the first number heard)' },
  { id: 'l_spelling_s', module: 'Listening', label: 'Dropping plural "s" endings or misspelling double consonants' },
  { id: 's_part2_stall', module: 'Speaking', label: 'Stalling at 1m15s in Part 2 long turn without enough content' },
  { id: 's_part3_short', module: 'Speaking', label: 'Giving short 1-sentence answers in Part 3 abstract discussions' },
];

export const WeaknessDiagnosticRadar: React.FC<WeaknessDiagnosticRadarProps> = ({
  profile,
  onInjectTasksIntoSchedule,
}) => {
  const { state: trackerState, markErrorStatus, getRecurringErrors, getTopWeaknessesForStudyPlan } = useWeaknessTracker();

  const [selectedWeaknessIds, setSelectedWeaknessIds] = useState<string[]>([
    'w_t2_examples',
    'r_tfng_confusion',
    'l_self_correct'
  ]);
  const [customErrorNotes, setCustomErrorNotes] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [analysis, setAnalysis] = useState<WeaknessAnalysis | null>(null);
  const [injectedSuccess, setInjectedSuccess] = useState<boolean>(false);

  const toggleWeakness = (id: string) => {
    setSelectedWeaknessIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleRunDiagnosis = async () => {
    setLoading(true);
    setInjectedSuccess(false);

    const manualWeaknessLabels = selectedWeaknessIds.map(
      id => COMMON_IELTS_TRAPS.find(t => t.id === id)?.label || id
    );

    // Combine manual selections with real submission tracked errors
    const trackedErrors = getTopWeaknessesForStudyPlan();
    const combinedWeaknesses = Array.from(new Set([...manualWeaknessLabels, ...trackedErrors]));

    try {
      const data = await postApi('/api/analyze-weaknesses', {
          weaknesses: combinedWeaknesses,
          currentBands: profile.currentBands,
          targetBands: profile.targetBands,
          examType: profile.examType,
          notes: customErrorNotes,
        });
      if (data.analysis) {
        setAnalysis(data.analysis);
      }
    } catch (err) {
      console.error('Failed to analyze weaknesses:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInjectIntoDaily = () => {
    if (!analysis?.targetedDailyDrills) return;
    onInjectTasksIntoSchedule(analysis.targetedDailyDrills);
    setInjectedSuccess(true);
  };

  const activeErrorsList = getRecurringErrors();

  return (
    <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl p-6 sm:p-8 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">
            <span>Surgical Error Analysis</span>
            <span aria-hidden="true">·</span>
            <span>Task Submission Analytics</span>
            <span aria-hidden="true">·</span>
            <span>Adaptive Study Calibration</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-serif text-slate-900 dark:text-white tracking-tight">
            Extreme Weakness Identification & Radar Scanner
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Continuously analyzes errors logged from your essay evaluations, diagnostic answers, and practice drills to pinpoint recurring bottlenecks and adapt future study plans.
          </p>
        </div>

        <div className="shrink-0">
          <button
            onClick={handleRunDiagnosis}
            disabled={loading}
            className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-lg shadow-xs transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-2"
          >
            <span>{loading ? 'Diagnosing Errors...' : '🎯 Run AI Deep Weakness Audit'}</span>
          </button>
        </div>
      </div>

      {/* NEW: Live Submission-Tracked Error History & Module Health */}
      <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700/90 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400 block mb-0.5">
              Live Submission Diagnostics
            </span>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white font-serif">
              Tracked Error Log & Module Health Status
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
            {activeErrorsList.length} Active Recurring Tripwires Tracked
          </span>
        </div>

        {/* Module Health Density Meter */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          {(['Writing', 'Reading', 'Listening', 'Speaking'] as const).map(mod => {
            const h = trackerState.moduleHealth[mod];
            return (
              <div key={mod} className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
                <div className="flex justify-between items-center text-2xs font-medium text-slate-600 dark:text-slate-300">
                  <span>{mod}</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-100">{h.severityScore}% Risk</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div
                    className={`h-full ${
                      h.severityScore >= 60 ? 'bg-rose-500' : h.severityScore >= 30 ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${h.severityScore}%` }}
                  />
                </div>
                <div className="text-2xs text-slate-500 dark:text-slate-400 mt-1 truncate">
                  {h.dominantWeakness || 'No recurring errors logged'}
                </div>
              </div>
            );
          })}
        </div>

        {/* List of Active Logged Errors with Resolution Affordance */}
        {activeErrorsList.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 block">
              Active Recurring Examination Tripwires:
            </span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {activeErrorsList.map(err => (
                <div
                  key={err.id}
                  className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${err.severity === 'critical' ? 'bg-rose-600' : 'bg-amber-500'}`} />
                      {err.module}: {err.skillTag}
                    </span>
                    <span className="font-mono text-2xs font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950 px-1.5 py-0.5 rounded border border-rose-200 dark:border-rose-800">
                      x{err.frequency} recurring
                    </span>
                  </div>

                  <p className="text-2xs text-slate-600 dark:text-slate-300 leading-tight">
                    {err.description}
                  </p>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800 text-2xs">
                    <span className="text-slate-500 dark:text-slate-400 font-mono">
                      Last seen: {new Date(err.lastSeen).toLocaleDateString()}
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => markErrorStatus(err.id, 'improving')}
                        className="text-amber-700 dark:text-amber-300 hover:text-amber-900 dark:hover:text-amber-100 font-medium cursor-pointer"
                      >
                        Improving
                      </button>
                      <button
                        type="button"
                        onClick={() => markErrorStatus(err.id, 'resolved')}
                        className="text-emerald-700 dark:text-emerald-300 hover:text-emerald-900 dark:hover:text-emerald-100 font-semibold cursor-pointer"
                      >
                        ✓ Mark Resolved
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Traps Selection Matrix */}
      <div className="space-y-3">
        <label className="text-xs font-bold text-slate-800 dark:text-slate-100 block">
          Select Your Recurring Examination Friction Points:
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {COMMON_IELTS_TRAPS.map(trap => {
            const isSelected = selectedWeaknessIds.includes(trap.id);
            return (
              <button
                key={trap.id}
                type="button"
                onClick={() => toggleWeakness(trap.id)}
                className={`p-3 rounded-lg border text-left transition-colors cursor-pointer flex items-start justify-between gap-3 text-xs ${
                  isSelected
                    ? 'border-rose-400 bg-rose-50/60 dark:bg-rose-950/60 text-rose-950 dark:text-rose-100 font-medium shadow-2xs'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-200 bg-slate-50/50 dark:bg-slate-800/50'
                }`}
              >
                <div>
                  <span className="font-mono text-2xs font-bold text-slate-500 dark:text-slate-400 block mb-0.5">
                    {trap.module} Module
                  </span>
                  <span>{trap.label}</span>
                </div>
                <span className={`font-mono text-xs shrink-0 ${isSelected ? 'text-rose-600 dark:text-rose-300 font-bold' : 'text-slate-500 dark:text-slate-400'}`}>
                  {isSelected ? '✓ ACTIVE' : '+'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Custom Error Notes Input */}
        <div className="pt-2">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-200 block mb-1">
            Optional: Describe any specific recent mistakes you made in practice tests:
          </label>
          <input
            type="text"
            placeholder="e.g. In Reading test 15 I scored 28/40 because I spent 26 mins on Passage 1 and missed 6 T/F/NG in Passage 2..."
            value={customErrorNotes}
            onChange={e => setCustomErrorNotes(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-rose-500"
          />
        </div>
      </div>

      {/* Analysis Output Section */}
      {analysis && (
        <div className="space-y-6 pt-4 border-t border-slate-100 dark:border-slate-800 animate-in">
          {/* Root Cause Diagnosis */}
          <div className="p-5 rounded-xl bg-teal-50 dark:bg-teal-950 text-slate-800 dark:text-slate-100 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-rose-700 dark:text-rose-300">
                Root Cause Cognitive Diagnosis
              </span>
              <span className={`text-2xs font-mono font-bold px-2 py-0.5 rounded ${
                analysis.overallRiskLevel === 'High'
                  ? 'bg-rose-900/80 text-rose-300 border border-rose-700'
                  : 'bg-amber-900/80 text-amber-800 dark:text-amber-300 border border-amber-700'
              }`}>
                Risk Level: {analysis.overallRiskLevel}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
              {analysis.rootCauseDiagnosis}
            </p>
          </div>

          {/* Severity Matrix Cards */}
          <div className="space-y-3">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
              Diagnostic Severity & Band Penalty Matrix:
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {analysis.severityMatrix.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${
                        item.severity === 'critical' ? 'bg-rose-600' : 'bg-amber-500'
                      }`} />
                      {item.module}: {item.trapName}
                    </span>
                    <span className="font-mono text-2xs font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-800 px-1.5 py-0.5 rounded">
                      {item.estimatedBandPenalty}
                    </span>
                  </div>

                  <div className="p-2.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 leading-relaxed">
                    <strong className="text-indigo-900 dark:text-indigo-100 block mb-0.5">Surgical Counter-Measure:</strong>
                    {item.surgicalFix}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Targeted Daily Drills & Injection Action */}
          <div className="p-5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/30 dark:bg-indigo-950/30 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-indigo-950 dark:text-indigo-100 font-serif">
                  Generated Weakness Recovery Drills ({analysis.targetedDailyDrills.length} Sessions)
                </h4>
                <p className="text-xs text-indigo-900/80 dark:text-indigo-100/80 mt-0.5">
                  These micro-sessions specifically target the cognitive traps diagnosed above.
                </p>
              </div>

              <button
                onClick={handleInjectIntoDaily}
                disabled={injectedSuccess}
                className="px-4 py-2 bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                {injectedSuccess ? '✓ Injected Into Daily Schedule!' : '⚡ Inject Drills Into Today\'s Plan'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {analysis.targetedDailyDrills.map((drill, dIdx) => (
                <div key={dIdx} className="p-3 bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-800 rounded-lg text-xs space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-indigo-950 dark:text-indigo-100">{drill.title}</span>
                    <span className="font-mono font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950 px-1.5 py-0.5 rounded">
                      {drill.durationMinutes}m
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-2xs leading-relaxed">
                    {drill.instructions}
                  </p>
                </div>
              ))}
            </div>

            {analysis.examinerInsight && (
              <div className="text-2xs text-indigo-900 dark:text-indigo-100 border-t border-indigo-100 dark:border-indigo-800 pt-2 flex items-center gap-1.5">
                <span className="font-bold">Chief Examiner Pro-Tip:</span>
                <span>{analysis.examinerInsight}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
