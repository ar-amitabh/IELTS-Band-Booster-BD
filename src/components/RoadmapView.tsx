import React, { useState } from 'react';
import { StudyPlan, StudentProfile } from '../types/ielts';
import { ProgressVisualization } from './ProgressVisualization';
import { StreakAndRewards } from './StreakAndRewards';
import { ExpertStrategiesSection } from './ExpertStrategiesSection';
import { Target, TrendingUp, CheckCircle2, Clock, Sparkles, Compass, Award } from 'lucide-react';

interface RoadmapViewProps {
  plan: StudyPlan;
  profile: StudentProfile;
  onOpenDaily: () => void;
  onOpenWriting?: () => void;
  onOpenSpeaking?: () => void;
  onReplan: () => void;
}

const LOCAL_STORAGE_KEY_PHASE_MILESTONES = 'ielts_prepmaster_phase_milestones_v1';
const LOCAL_STORAGE_KEY_MODULE_MILESTONES = 'ielts_prepmaster_module_milestones_v1';

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  plan,
  profile,
  onOpenDaily,
  onOpenWriting = () => {},
  onOpenSpeaking = () => {},
  onReplan,
}) => {
  const [completedMilestones, setCompletedMilestones] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_PHASE_MILESTONES);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [moduleMilestones, setModuleMilestones] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_MODULE_MILESTONES);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const toggleMilestone = (milestoneKey: string) => {
    setCompletedMilestones(prev => {
      const updated = {
        ...prev,
        [milestoneKey]: !prev[milestoneKey],
      };
      localStorage.setItem(LOCAL_STORAGE_KEY_PHASE_MILESTONES, JSON.stringify(updated));
      return updated;
    });
  };

  const toggleModuleMilestone = (id: string) => {
    setModuleMilestones(prev => {
      const updated = {
        ...prev,
        [id]: !prev[id],
      };
      localStorage.setItem(LOCAL_STORAGE_KEY_MODULE_MILESTONES, JSON.stringify(updated));
      return updated;
    });
  };

  const { overview, phases, strategicAdvice } = plan;
  const totalMilestones = phases.reduce((acc, p) => acc + p.keyMilestones.length, 0);
  const completedCount = Object.values(completedMilestones).filter(Boolean).length;
  const progressPercent = totalMilestones > 0 ? Math.round((completedCount / totalMilestones) * 100) : 0;

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12 transition-colors">
      {/* Plan Header Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 sm:p-7 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium mb-1.5 flex-wrap">
              <span className="flex items-center gap-1 font-mono">
                <span>🎓</span>
                {profile.examType === 'general' ? 'GT' : 'Academic'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono flex items-center gap-1">
                <span>⏳</span>
                {overview.durationDays} Days
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono flex items-center gap-1">
                <span>⏱️</span>
                {profile.dailyHoursGoal}h / day
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight font-serif">
              {overview.planName || `${overview.durationDays}-Day IELTS Roadmap`}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onOpenDaily}
              className="px-4 py-2.5 bg-teal-700 dark:bg-teal-600 hover:bg-teal-800 dark:hover:bg-teal-500 text-white text-xs font-semibold rounded-xl transition-all cursor-pointer shadow-xs whitespace-nowrap flex items-center gap-1.5"
            >
              <span>Today's Mission →</span>
            </button>
            <button
              onClick={onReplan}
              className="px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              Edit Goal
            </button>
          </div>
        </div>

        {/* Bands Delta & Stats Grid (Short words + Icons) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 mt-5">
          <div className="p-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xs">
            <div className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-200 font-semibold">
              <span className="flex items-center gap-1">
                <span>🎯</span> Start
              </span>
            </div>
            <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">
              Band {overview.currentOverall.toFixed(1)}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 font-mono font-medium mt-0.5">
              L{profile.currentBands.listening} · R{profile.currentBands.reading} · W{profile.currentBands.writing} · S{profile.currentBands.speaking}
            </div>
          </div>

          <div className="p-3.5 bg-teal-50/90 dark:bg-teal-950/70 border border-teal-200 dark:border-teal-700 rounded-xl shadow-2xs">
            <div className="flex items-center justify-between text-xs text-teal-900 dark:text-teal-200 font-bold">
              <span className="flex items-center gap-1">
                <span>🚀</span> Target Goal
              </span>
            </div>
            <div className="text-2xl font-bold font-mono text-teal-950 dark:text-teal-50 mt-1">
              Band {overview.targetOverall.toFixed(1)}
            </div>
            <div className="text-xs text-teal-800 dark:text-teal-300 font-medium font-mono mt-0.5">
              L{profile.targetBands.listening} · R{profile.targetBands.reading} · W{profile.targetBands.writing} · S{profile.targetBands.speaking}
            </div>
          </div>

          <div className="p-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xs">
            <div className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-200 font-semibold">
              <span className="flex items-center gap-1">
                <span>📈</span> Band Gap
              </span>
            </div>
            <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">
              +{overview.gap.toFixed(1)}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 font-mono font-medium mt-0.5">
              {overview.gap <= 0.5 ? 'Moderate' : overview.gap <= 1.0 ? 'Standard' : 'Major Jump'}
            </div>
          </div>

          <div className="p-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xs">
            <div className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-200 font-semibold">
              <span className="flex items-center gap-1">
                <span>⚡</span> Milestones
              </span>
            </div>
            <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">
              {progressPercent}%
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 font-mono font-medium mt-0.5">
              {completedCount} / {totalMilestones} done
            </div>
          </div>
        </div>

        {/* AI Verdict Callout */}
        <div className="mt-5 p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs shadow-2xs">
          <div className="font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-1.5 text-xs">
            <span>💡</span>
            <span>AI Feasibility Verdict:</span>
          </div>
          <p className="text-slate-800 dark:text-slate-200 leading-relaxed text-xs font-normal">
            {overview.feasibilityVerdict}
          </p>
        </div>

        {/* Module Weighting Distribution */}
        {overview.moduleWeights && (
          <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Module Study Allocation (Weighted by Diagnostic Gap)
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">100% Total Syllabus</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { name: 'Writing', val: overview.moduleWeights.writing, color: 'bg-indigo-600' },
                { name: 'Reading', val: overview.moduleWeights.reading, color: 'bg-emerald-600' },
                { name: 'Listening', val: overview.moduleWeights.listening, color: 'bg-amber-600' },
                { name: 'Speaking', val: overview.moduleWeights.speaking, color: 'bg-sky-600' },
              ].map(item => (
                <div key={item.name} className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-100 dark:border-slate-700/60">
                  <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                    <span>{item.name}</span>
                    <span className="font-mono font-bold">{item.val}%</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div
                      className={`h-full ${item.color}`}
                      style={{ width: `${item.val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Daily Streak Flame & Motivational Reward System */}
      <StreakAndRewards
        onOpenDaily={onOpenDaily}
      />

      {/* Dedicated Progress Visualization Component */}
      <ProgressVisualization
        plan={plan}
        profile={profile}
        completedMilestones={completedMilestones}
        onToggleMilestone={toggleMilestone}
        moduleMilestones={moduleMilestones}
        onToggleModuleMilestone={toggleModuleMilestone}
        onOpenDaily={onOpenDaily}
        onOpenWriting={onOpenWriting}
        onOpenSpeaking={onOpenSpeaking}
      />

      {/* IELTS Expert Strategies & Trap Elimination Playbook */}
      <ExpertStrategiesSection />

      {/* Phase-by-Phase Roadmap */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white font-serif flex items-center gap-2">
            <span>🗺️</span>
            <span>Learning Phases ({phases.length})</span>
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
            ⚡ Tap checkboxes when done
          </span>
        </div>

        <div className="space-y-4">
          {phases.map((phase) => (
            <div
              key={phase.phaseNumber}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <span className="flex items-center justify-center w-7 h-7 rounded-md bg-teal-700 dark:bg-teal-600 text-white text-xs font-mono font-bold">
                    0{phase.phaseNumber}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                      {phase.title}
                    </h3>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                      {phase.daysRange} · Approx. {phase.weeklyHours} hrs/week
                    </div>
                  </div>
                </div>

                <div className="text-xs text-slate-700 dark:text-slate-300 max-w-sm sm:text-right font-medium">
                  {phase.focus}
                </div>
              </div>

              {/* Milestones list */}
              <div className="mt-4 space-y-2.5">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Key Verification Milestones:
                </div>
                {phase.keyMilestones.map((m, mIdx) => {
                  const mKey = `p${phase.phaseNumber}-m${mIdx}`;
                  const isChecked = !!completedMilestones[mKey];
                  return (
                    <label
                      key={mIdx}
                      className={`flex items-start gap-3 p-2.5 rounded-lg border cursor-pointer transition-colors text-xs ${
                        isChecked
                          ? 'bg-slate-100/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 line-through'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleMilestone(mKey)}
                        className="mt-0.5 h-4 w-4 rounded text-teal-600 dark:text-teal-300 focus:ring-teal-500 cursor-pointer"
                      />
                      <span className="leading-relaxed font-normal">{m}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Strategic Examiner Advice */}
      {strategicAdvice && strategicAdvice.length > 0 && (
        <div className="bg-teal-50 dark:bg-teal-950 text-slate-800 dark:text-slate-100 rounded-xl p-6 sm:p-7 border border-teal-200 dark:border-teal-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold font-serif tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-300" />
              Senior IELTS Examiner Strategic Directives
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">High-ROI Principles</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs leading-relaxed">
            {strategicAdvice.map((tip, idx) => (
              <div key={idx} className="p-3.5 bg-white dark:bg-slate-900 rounded-lg border border-teal-200 dark:border-teal-800">
                <span className="text-indigo-600 dark:text-indigo-300 font-mono font-semibold mr-1.5">#{idx + 1}</span>
                <span className="text-slate-700 dark:text-slate-200">{tip}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
