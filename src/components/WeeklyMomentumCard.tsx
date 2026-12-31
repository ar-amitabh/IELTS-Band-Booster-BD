import React from 'react';
import { useTaskState } from '../hooks/useTaskState';
import { Calendar, Clock, CheckCircle2, TrendingUp, Sparkles, Heart } from 'lucide-react';

interface WeeklyMomentumCardProps {
  onStartStudy?: () => void;
}

export const WeeklyMomentumCard: React.FC<WeeklyMomentumCardProps> = ({ onStartStudy }) => {
  const { getWeeklyConsistencyStats } = useTaskState();
  const stats = getWeeklyConsistencyStats();

  const momentumColor = {
    peak: 'text-emerald-700 dark:text-emerald-300',
    strong: 'text-teal-700 dark:text-teal-300',
    steady: 'text-sky-700 dark:text-sky-300',
    fresh_start: 'text-indigo-700 dark:text-indigo-300',
  }[stats.momentumLevel];

  const momentumLabel = {
    peak: 'Peak Rhythm',
    strong: 'Strong Momentum',
    steady: 'Steady Consistency',
    fresh_start: 'Fresh Start',
  }[stats.momentumLevel];

  const hoursLogged = (stats.weeklyMinutes / 60).toFixed(1);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4 transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="text-2xs font-mono font-semibold text-slate-500 dark:text-slate-400">
            Weekly Momentum · Pressure-Free Consistency
          </div>
          <h3 className="text-sm font-bold font-serif text-slate-900 dark:text-white mt-0.5">
            Your Consistency Habit
          </h3>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-semibold">
          <TrendingUp className={`w-3.5 h-3.5 ${momentumColor}`} />
          <span className={momentumColor}>{momentumLabel}</span>
        </div>
      </div>

      {/* 4 Quiet Clean Metrics (Zero-Pill Discipline) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-200 font-semibold">
            <Calendar className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            <span>Study Days</span>
          </div>
          <div className="text-xl font-bold font-mono text-slate-900 dark:text-white mt-1">
            {stats.studyDaysCount} <span className="text-xs font-normal text-slate-600 dark:text-slate-300">/ 7 days</span>
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-0.5">
            This week's active days
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-200 font-semibold">
            <Clock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            <span>Weekly Time</span>
          </div>
          <div className="text-xl font-bold font-mono text-slate-900 dark:text-white mt-1">
            {hoursLogged} <span className="text-xs font-normal text-slate-600 dark:text-slate-300">hrs</span>
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-0.5">
            {stats.weeklyMinutes} min focused practice
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-200 font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
            <span>Tasks Finished</span>
          </div>
          <div className="text-xl font-bold font-mono text-slate-900 dark:text-white mt-1">
            {stats.tasksCompletedCount}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-0.5">
            Surgical drills verified
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-teal-50/90 dark:bg-teal-950/70 border border-teal-200 dark:border-teal-700 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs text-teal-900 dark:text-teal-200 font-bold">
            <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
            <span>Habit Rhythm</span>
          </div>
          <div className="text-xl font-bold font-mono text-teal-950 dark:text-teal-50 mt-1">
            {stats.studyDaysCount >= 5 ? 'High' : stats.studyDaysCount >= 3 ? 'Good' : 'Building'}
          </div>
          <div className="text-xs text-teal-800 dark:text-teal-300 font-medium mt-0.5">
            Zero streak guilt
          </div>
        </div>
      </div>

      {/* Encouraging Supportive Message */}
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <span className="text-base">🌱</span>
          <p className="text-slate-800 dark:text-slate-200 leading-relaxed font-normal">
            {stats.supportiveMessage}
          </p>
        </div>

        {onStartStudy && (
          <button
            onClick={onStartStudy}
            className="text-xs font-semibold text-teal-700 dark:text-teal-300 hover:text-teal-800 dark:hover:text-teal-200 shrink-0 cursor-pointer"
          >
            Study Now →
          </button>
        )}
      </div>
    </div>
  );
};
