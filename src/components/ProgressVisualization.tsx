import React from 'react';
import { StudyPlan, StudentProfile } from '../types/ielts';

export interface ModuleProgressItem {
  id: string;
  module: 'Listening' | 'Reading' | 'Writing' | 'Speaking';
  title: string;
  description: string;
  completed: boolean;
  phase: number;
}

interface ProgressVisualizationProps {
  plan: StudyPlan;
  profile: StudentProfile;
  completedMilestones: Record<string, boolean>;
  onToggleMilestone: (milestoneKey: string) => void;
  moduleMilestones: Record<string, boolean>;
  onToggleModuleMilestone: (id: string) => void;
  onOpenDaily: () => void;
  onOpenWriting: () => void;
  onOpenSpeaking: () => void;
}

export const ProgressVisualization: React.FC<ProgressVisualizationProps> = ({
  plan,
  profile,
  completedMilestones,
  onToggleMilestone,
  moduleMilestones,
  onToggleModuleMilestone,
  onOpenDaily,
  onOpenWriting,
  onOpenSpeaking,
}) => {
  const { overview, phases } = plan;

  // Calculate Overall Roadmap Milestones
  const totalPhaseMilestones = phases.reduce((acc, p) => acc + p.keyMilestones.length, 0);
  const completedPhaseCount = Object.values(completedMilestones).filter(Boolean).length;
  const overallMilestonePercent = totalPhaseMilestones > 0
    ? Math.round((completedPhaseCount / totalPhaseMilestones) * 100)
    : 0;

  // Core module-specific developmental milestones
  const MODULE_BENCHMARKS: Record<'listening' | 'reading' | 'writing' | 'speaking', Array<{ id: string; label: string; note: string }>> = {
    writing: [
      { id: 'w_ov', label: 'Task 1 Clear Overview Structure', note: 'Trend identification without data errors' },
      { id: 'w_t2_body', label: 'Task 2 PEEL Body Paragraphs', note: 'Point, Explanation, Evidence, Link' },
      { id: 'w_cohesion', label: 'Advanced Cohesive Devices', note: 'Subordination, referential pronouns, concession' },
      { id: 'w_colloc', label: 'Band 7+ Academic Collocations', note: 'Replaced informal phrasing with AWL vocabulary' },
      { id: 'w_timed', label: 'Full 60-min Timed Mock Essay', note: '20 min Task 1 + 40 min Task 2 under exam pressure' }
    ],
    reading: [
      { id: 'r_tfng', label: 'True / False / Not Given Mastery', note: 'Zero confusion between False vs Not Given' },
      { id: 'r_skim', label: 'Skimming & Scanning Strategy', note: 'Locating keywords in under 45 seconds per question' },
      { id: 'r_headings', label: 'Paragraph Headings Elimination', note: 'Distinguishing main idea from supporting detail' },
      { id: 'r_vocab_log', label: 'Unfamiliar Synonym Matrix', note: '50+ reading paraphrases logged and memorized' },
      { id: 'r_timed', label: 'Full 55-min Timed 3-Passage Mock', note: 'Completed 40 questions with 5 minutes for transfer' }
    ],
    listening: [
      { id: 'l_spelling', label: 'Zero-Loss Spelling Trap Bank', note: 'Double consonants, addresses, compound words' },
      { id: 'l_signpost', label: 'Signpost Words in Lecture (Sec 4)', note: 'Anticipating turns in monologues' },
      { id: 'l_distract', label: 'Distractor Filter Calibration', note: 'Catching self-corrections (e.g. "Actually, let\'s make it 3pm")' },
      { id: 'l_map_plan', label: 'Map & Diagram Directional Terms', note: 'North, clock-wise, adjacent to, opposite' },
      { id: 'l_timed', label: 'Full 40-Question Section 1-4 Test', note: 'Scoring consistently at or above target band' }
    ],
    speaking: [
      { id: 's_part2', label: 'Part 2 Full 2-Minute Long Turn', note: 'Speaking smoothly without awkward pauses' },
      { id: 's_prep_notes', label: '1-Minute Rapid Bullet Framework', note: 'Story arcs (Who, What, Why, Significance)' },
      { id: 's_hedging', label: 'Part 3 Abstract Hedging Phrases', note: "'It could be argued that...', 'One prevailing view...'" },
      { id: 's_pronun', label: 'Intonation & Sentence Stress', note: 'Chunking words naturally rather than robotic monotone' },
      { id: 's_sim', label: 'Simulated 14-min Examiner Interview', note: 'Recorded and critiqued across all 4 criteria' }
    ],
  };

  // Compute individual module percentages
  const calculateModuleProgress = (moduleKey: 'listening' | 'reading' | 'writing' | 'speaking') => {
    const list = MODULE_BENCHMARKS[moduleKey];
    const completed = list.filter(item => !!moduleMilestones[item.id]).length;
    const percent = Math.round((completed / list.length) * 100);
    return { completed, total: list.length, percent };
  };

  const writingProgress = calculateModuleProgress('writing');
  const readingProgress = calculateModuleProgress('reading');
  const listeningProgress = calculateModuleProgress('listening');
  const speakingProgress = calculateModuleProgress('speaking');

  // Overall aggregate readiness score
  const totalModuleItems = 20;
  const totalCompletedModuleItems =
    writingProgress.completed + readingProgress.completed + listeningProgress.completed + speakingProgress.completed;
  const combinedModulePercent = Math.round((totalCompletedModuleItems / totalModuleItems) * 100);

  // Overall combined index: 50% roadmap phase milestones + 50% module competency items
  const blendedReadinessScore = Math.round((overallMilestonePercent * 0.45) + (combinedModulePercent * 0.55));

  const getReadinessStatus = (score: number) => {
    if (score >= 85) return { text: 'Peak Ready 🚀', color: 'text-teal-700 dark:text-teal-300 bg-teal-50 border-teal-200 dark:bg-teal-950/40 dark:border-teal-800' };
    if (score >= 60) return { text: 'Solid Pacing ✨', color: 'text-sky-700 dark:text-sky-300 bg-sky-50 border-sky-200 dark:bg-sky-950/40 dark:border-sky-800' };
    if (score >= 30) return { text: 'Building Up 🌱', color: 'text-teal-700 dark:text-teal-300 bg-teal-50 border-teal-200 dark:bg-teal-950/40 dark:border-teal-800' };
    return { text: 'Foundations Mode 🌿', color: 'text-slate-700 dark:text-slate-200 bg-slate-100 border-slate-200 dark:bg-slate-800 dark:border-slate-700' };
  };

  const statusBadge = getReadinessStatus(blendedReadinessScore);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 sm:p-7 shadow-xs space-y-6 transition-colors">
      {/* Header zone with overall readiness summary */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400 font-mono mb-1">
            <span>📊 Analytics</span>
            <span aria-hidden="true">·</span>
            <span>⚡ Skills</span>
            <span aria-hidden="true">·</span>
            <span>🎯 Target Band {profile.targetBands.overall.toFixed(1)}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-serif text-slate-900 dark:text-white tracking-tight">
            Competency & Mastery Radar
          </h2>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <div className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${statusBadge.color}`}>
            {statusBadge.text}
          </div>
        </div>
      </div>

      {/* Aggregate Readiness Bar and Dual Progress Gauges */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Blended Readiness Score */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <span>🎯</span>
              <span>Readiness Score</span>
            </div>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-bold font-mono text-slate-900 dark:text-white">
                {blendedReadinessScore}%
              </span>
              <span className="text-xs text-slate-600 dark:text-slate-300 font-mono font-medium">Exam Preparedness</span>
            </div>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden mt-3">
            <div
              className="bg-teal-600 dark:bg-teal-400 h-full transition-all duration-500 rounded-full"
              style={{ width: `${blendedReadinessScore}%` }}
            />
          </div>
        </div>

        {/* Card 2: Roadmap Phase Velocity */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <span>🗺️</span>
              <span>Phase Velocity</span>
            </div>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-bold font-mono text-slate-900 dark:text-white">
                {overallMilestonePercent}%
              </span>
              <span className="text-xs text-slate-600 dark:text-slate-300 font-mono font-medium">{completedPhaseCount}/{totalPhaseMilestones} Milestones</span>
            </div>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden mt-3">
            <div
              className="bg-sky-600 dark:bg-sky-400 h-full transition-all duration-500 rounded-full"
              style={{ width: `${overallMilestonePercent}%` }}
            />
          </div>
        </div>

        {/* Card 3: Module Skills */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <span>⚡</span>
              <span>Module Skills</span>
            </div>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-bold font-mono text-slate-900 dark:text-white">
                {combinedModulePercent}%
              </span>
              <span className="text-xs text-slate-600 dark:text-slate-300 font-mono font-medium">{totalCompletedModuleItems}/20 Mastered</span>
            </div>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden mt-3">
            <div
              className="bg-teal-600 dark:bg-teal-400 h-full transition-all duration-500 rounded-full"
              style={{ width: `${combinedModulePercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Module-by-Module Granular Progress Section */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-serif">
              Module Competency Breakdown
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Check off core skill benchmarks as you complete practice sessions in each module.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
            {totalCompletedModuleItems} of {totalModuleItems} Skills Mastered
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Writing Module */}
          <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 transition-colors shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
                <h4 className="text-sm font-bold text-slate-900 dark:text-white font-serif">
                  Writing Module Progress
                </h4>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  Band {profile.currentBands.writing} → {profile.targetBands.writing}
                </span>
                <span className="text-xs font-mono font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-800">
                  {writingProgress.percent}%
                </span>
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-indigo-600 h-full transition-all duration-300"
                style={{ width: `${writingProgress.percent}%` }}
              />
            </div>

            {/* Checklist */}
            <div className="space-y-2 pt-1">
              {MODULE_BENCHMARKS.writing.map(item => {
                const isChecked = !!moduleMilestones[item.id];
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-2.5 p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                      isChecked
                        ? 'bg-slate-100/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 line-through'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => onToggleModuleMilestone(item.id)}
                      className="mt-0.5 h-3.5 w-3.5 rounded text-indigo-600 dark:text-indigo-300 focus:ring-indigo-500 cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="font-semibold text-slate-900 dark:text-white">{item.label}</div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 font-normal">{item.note}</div>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="pt-1 flex justify-end">
              <button
                onClick={onOpenWriting}
                className="text-xs text-indigo-700 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300 font-medium cursor-pointer"
              >
                Open Writing Evaluator →
              </button>
            </div>
          </div>

          {/* Reading Module */}
          <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 transition-colors shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                <h4 className="text-sm font-bold text-slate-900 dark:text-white font-serif">
                  Reading Module Progress
                </h4>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate-600 dark:text-slate-300 font-medium">
                  Band {profile.currentBands.reading} → {profile.targetBands.reading}
                </span>
                <span className="text-xs font-mono font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-700">
                  {readingProgress.percent}%
                </span>
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-emerald-600 h-full transition-all duration-300"
                style={{ width: `${readingProgress.percent}%` }}
              />
            </div>

            {/* Checklist */}
            <div className="space-y-2 pt-1">
              {MODULE_BENCHMARKS.reading.map(item => {
                const isChecked = !!moduleMilestones[item.id];
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-2.5 p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                      isChecked
                        ? 'bg-slate-100/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 line-through'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => onToggleModuleMilestone(item.id)}
                      className="mt-0.5 h-3.5 w-3.5 rounded text-emerald-600 dark:text-emerald-300 focus:ring-emerald-500 cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="font-semibold text-slate-900 dark:text-white">{item.label}</div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 font-normal">{item.note}</div>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="pt-1 flex justify-end">
              <button
                onClick={onOpenDaily}
                className="text-xs text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-300 font-medium cursor-pointer"
              >
                Schedule Reading Drill Today →
              </button>
            </div>
          </div>

          {/* Listening Module */}
          <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 transition-colors shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <h4 className="text-sm font-bold text-slate-900 dark:text-white font-serif">
                  Listening Module Progress
                </h4>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate-600 dark:text-slate-300 font-medium">
                  Band {profile.currentBands.listening} → {profile.targetBands.listening}
                </span>
                <span className="text-xs font-mono font-bold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/70 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-700">
                  {listeningProgress.percent}%
                </span>
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-amber-500 h-full transition-all duration-300"
                style={{ width: `${listeningProgress.percent}%` }}
              />
            </div>

            {/* Checklist */}
            <div className="space-y-2 pt-1">
              {MODULE_BENCHMARKS.listening.map(item => {
                const isChecked = !!moduleMilestones[item.id];
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-2.5 p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                      isChecked
                        ? 'bg-slate-100/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 line-through'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => onToggleModuleMilestone(item.id)}
                      className="mt-0.5 h-3.5 w-3.5 rounded text-amber-600 dark:text-amber-300 focus:ring-amber-500 cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="font-semibold text-slate-900 dark:text-white">{item.label}</div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 font-normal">{item.note}</div>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="pt-1 flex justify-end">
              <button
                onClick={onOpenDaily}
                className="text-xs text-amber-800 dark:text-amber-400 hover:text-amber-950 dark:hover:text-amber-300 font-medium cursor-pointer"
              >
                Practice Listening Section 4 →
              </button>
            </div>
          </div>

          {/* Speaking Module */}
          <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 transition-colors shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                <h4 className="text-sm font-bold text-slate-900 dark:text-white font-serif">
                  Speaking Module Progress
                </h4>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate-600 dark:text-slate-300 font-medium">
                  Band {profile.currentBands.speaking} → {profile.targetBands.speaking}
                </span>
                <span className="text-xs font-mono font-bold text-sky-800 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/70 px-2 py-0.5 rounded border border-sky-200 dark:border-sky-700">
                  {speakingProgress.percent}%
                </span>
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-sky-500 h-full transition-all duration-300"
                style={{ width: `${speakingProgress.percent}%` }}
              />
            </div>

            {/* Checklist */}
            <div className="space-y-2 pt-1">
              {MODULE_BENCHMARKS.speaking.map(item => {
                const isChecked = !!moduleMilestones[item.id];
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-2.5 p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                      isChecked
                        ? 'bg-slate-100/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 line-through'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => onToggleModuleMilestone(item.id)}
                      className="mt-0.5 h-3.5 w-3.5 rounded text-sky-600 dark:text-sky-300 focus:ring-sky-500 cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="font-semibold text-slate-900 dark:text-white">{item.label}</div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 font-normal">{item.note}</div>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="pt-1 flex justify-end">
              <button
                onClick={onOpenSpeaking}
                className="text-xs text-sky-700 dark:text-sky-400 hover:text-sky-900 dark:hover:text-sky-300 font-medium cursor-pointer"
              >
                Launch Speaking Simulator →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
