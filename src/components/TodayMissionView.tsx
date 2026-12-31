import React, { useState, useEffect } from 'react';
import { postApi } from '../lib/api';
import { StudentProfile, StudyPlan, DailyTask, TaskStatus } from '../types/ielts';
import { useTaskState } from '../hooks/useTaskState';
import { StudyTimer } from './StudyTimer';
import { TenMinuteMinimumMission } from './TenMinuteMinimumMission';
import { WeeklyMomentumCard } from './WeeklyMomentumCard';
import {
  Target,
  Clock,
  Calendar,
  Sparkles,
  Play,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  ShieldAlert,
  ArrowRight,
  Leaf,
  Coffee,
  RotateCcw,
} from 'lucide-react';

interface TodayMissionViewProps {
  profile: StudentProfile;
  plan: StudyPlan | null;
  onOpenWriting: () => void;
  onOpenSpeaking: () => void;
  onOpenRoadmap: () => void;
  onReplan: () => void;
}

const LOCAL_STORAGE_KEY_SCHEDULE_CACHE = 'ielts_prepmaster_cached_schedule_v1';

export const TodayMissionView: React.FC<TodayMissionViewProps> = ({
  profile,
  plan,
  onOpenWriting,
  onOpenSpeaking,
  onOpenRoadmap,
  onReplan,
}) => {
  const {
    getTaskStatus,
    setTaskStatus,
    toggleTaskCompleted,
    getDayCompletionStats,
  } = useTaskState();

  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedDay] = useState<number>(1);
  const [activeTimerTask, setActiveTimerTask] = useState<DailyTask | null>(null);
  const [isLowEnergyMode, setIsLowEnergyMode] = useState<boolean>(false);
  const [justCompletedTaskId, setJustCompletedTaskId] = useState<string | null>(null);
  const [completionToast, setCompletionToast] = useState<string | null>(null);

  // Load or fetch today's 3-5 prioritized tasks
  useEffect(() => {
    async function loadTasks() {
      setLoading(true);
      try {
        const cached = localStorage.getItem(LOCAL_STORAGE_KEY_SCHEDULE_CACHE);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed?.tasks && parsed.tasks.length > 0) {
            // Cap at 4 prioritized high-yield tasks to avoid clutter
            setTasks(parsed.tasks.slice(0, 4));
            setLoading(false);
            return;
          }
        }

        // Fetch fresh schedule
        const data = await postApi('/api/daily-schedule', {
            dayNumber: selectedDay,
            availableMinutes: 60,
            profile,
            currentPhase: 'Phase 1: Foundation Diagnostics & Weakness Calibration',
            timeSlot: 'morning',
            priorityModule: 'Writing',
            energyLevel: 'medium',
          });
        if (data.schedule?.tasks) {
          const prioritized = data.schedule.tasks.slice(0, 4);
          setTasks(prioritized);
          localStorage.setItem(LOCAL_STORAGE_KEY_SCHEDULE_CACHE, JSON.stringify(data.schedule));
        }
      } catch (e) {
        console.error('Failed to load today tasks:', e);
      } finally {
        setLoading(false);
      }
    }

    loadTasks();
  }, [profile, selectedDay]);

  const stats = getDayCompletionStats(tasks, selectedDay);

  // Determine the next active task to launch
  const nextTask = tasks.find(t => getTaskStatus(t.id, selectedDay) !== 'completed');
  const allTasksCompleted = tasks.length > 0 && stats.completedCount === tasks.length;

  // Primary action button click handler
  const handlePrimaryStart = () => {
    if (!nextTask) return;
    setTaskStatus(nextTask.id, 'in_progress', selectedDay);

    if (nextTask.module === 'Writing') {
      onOpenWriting();
    } else if (nextTask.module === 'Speaking') {
      onOpenSpeaking();
    } else {
      setActiveTimerTask(nextTask);
    }
  };

  const handleTaskStatusChange = (taskId: string, newStatus: TaskStatus) => {
    setTaskStatus(taskId, newStatus, selectedDay);
    if (newStatus === 'completed') {
      setJustCompletedTaskId(taskId);
      setCompletionToast('Task completed! Great focus.');
      setTimeout(() => {
        setJustCompletedTaskId(null);
        setCompletionToast(null);
      }, 3200);
    }
  };

  // Exam Countdown calculation
  const calculateDaysRemaining = (): number => {
    if (profile.examDate) {
      const examTime = new Date(profile.examDate).getTime();
      const todayTime = new Date().getTime();
      const diff = Math.ceil((examTime - todayTime) / (1000 * 60 * 60 * 24));
      if (diff > 0) return diff;
    }
    return profile.planDurationDays || 30;
  };

  const daysRemaining = calculateDaysRemaining();
  const mainWeakness = profile.weakAreas && profile.weakAreas.length > 0
    ? profile.weakAreas[0]
    : 'Task 2 Cohesion & Section 4 Distractor Traps';

  return (
    <div className="max-w-4xl mx-auto space-y-7 pb-16 transition-colors">
      {/* Subtle Toast Feedback */}
      {completionToast && (
        <div className="fixed bottom-6 right-6 z-50 p-4 bg-teal-900 text-white rounded-xl shadow-lg border border-teal-700 text-xs flex items-center gap-2.5 animate-in">
          <CheckCircle2 className="w-4 h-4 text-teal-300" />
          <span>{completionToast}</span>
        </div>
      )}

      {/* 1. Calm Hero Card: Today's Mission Dashboard */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
        {/* Top Header: Unboxed clean metadata (Zero-Pill Discipline) */}
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="text-xs font-mono font-medium text-slate-500 dark:text-slate-400 flex items-center gap-2 flex-wrap">
              <span>Day {selectedDay} of {profile.planDurationDays}</span>
              <span aria-hidden="true">·</span>
              <span>{profile.examType === 'general' ? 'General Training' : 'Academic'}</span>
              <span aria-hidden="true">·</span>
              <span className="text-teal-700 dark:text-teal-400 font-semibold">{daysRemaining} Days Until Exam</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-slate-900 dark:text-white tracking-tight mt-1">
              Today's Mission
            </h1>
          </div>

          <button
            onClick={onOpenRoadmap}
            className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 transition-colors cursor-pointer self-start sm:self-auto"
          >
            View Full Roadmap →
          </button>
        </div>

        {/* 4 Focus Metrics Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xs">
            <div className="text-xs text-slate-700 dark:text-slate-200 font-semibold">Estimated Band</div>
            <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">
              Band {profile.currentBands.overall.toFixed(1)}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-0.5">Current diagnostic baseline</div>
          </div>

          <div className="p-4 rounded-xl bg-teal-50/90 dark:bg-teal-950/70 border border-teal-200 dark:border-teal-700 shadow-2xs">
            <div className="text-xs text-teal-900 dark:text-teal-200 font-bold">Target Band</div>
            <div className="text-2xl font-bold font-mono text-teal-950 dark:text-teal-50 mt-1">
              Band {profile.targetBands.overall.toFixed(1)}
            </div>
            <div className="text-xs text-teal-800 dark:text-teal-300 font-medium mt-0.5">+{ (profile.targetBands.overall - profile.currentBands.overall).toFixed(1) } target jump</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xs">
            <div className="text-xs text-slate-700 dark:text-slate-200 font-semibold">Study Budget</div>
            <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">
              {stats.totalMinutes || 60} <span className="text-xs font-normal text-slate-600 dark:text-slate-300">min</span>
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-0.5">{stats.completedMinutes} min completed</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xs">
            <div className="text-xs text-slate-700 dark:text-slate-200 font-semibold">Exam Countdown</div>
            <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">
              {daysRemaining} <span className="text-xs font-normal text-slate-600 dark:text-slate-300">days</span>
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-0.5">Consistent pacing</div>
          </div>
        </div>

        {/* Today's Main Weakness Focus */}
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-slate-800 border border-rose-200 dark:border-rose-900/70 flex items-start gap-3 shadow-2xs">
          <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="text-xs font-bold text-rose-900 dark:text-rose-300">
              Today's High-Yield Bottleneck Fix:
            </span>
            <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-normal">
              <strong className="text-rose-900 dark:text-rose-200 font-semibold">{mainWeakness}</strong> · Low-yield questions skipped so 100% of your energy targets the exact hurdle capping your band.
            </p>
          </div>
        </div>

        {/* Task Completion Progress Bar */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300 font-medium">
            <span>Progress: {stats.completedCount} of {tasks.length} tasks completed ({stats.percent}%)</span>
            <span className="font-mono text-slate-800 dark:text-slate-200">{stats.completedMinutes} / {stats.totalMinutes || 60} mins</span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-teal-600 dark:bg-teal-400 h-full transition-all duration-500 rounded-full"
              style={{ width: `${stats.percent}%` }}
            />
          </div>
        </div>

        {/* ONE CLEAR CONTINUE / START BUTTON */}
        <div className="pt-2">
          {allTasksCompleted ? (
            <div className="p-4 rounded-xl bg-teal-50 dark:bg-slate-800 border border-teal-300 dark:border-teal-700 text-teal-950 dark:text-teal-100 flex items-center justify-between gap-4 shadow-2xs">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0" />
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  Today's mission is fully accomplished! Take a relaxing break or review vocabulary.
                </span>
              </div>
              <button
                onClick={onOpenRoadmap}
                className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-xs font-semibold cursor-pointer shrink-0 shadow-xs"
              >
                Inspect Roadmap
              </button>
            </div>
          ) : nextTask ? (
            <button
              onClick={handlePrimaryStart}
              className="w-full py-4 px-6 bg-teal-700 dark:bg-teal-600 hover:bg-teal-800 dark:hover:bg-teal-500 text-white font-semibold rounded-xl text-sm transition-all shadow-sm hover:shadow-md cursor-pointer flex items-center justify-center gap-3"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>
                Continue Mission: Start {nextTask.title} ({nextTask.durationMinutes} min) →
              </span>
            </button>
          ) : null}
        </div>
      </div>

      {/* 2. Recovery / Low-Energy Option ("Only have 10 minutes?") */}
      {!isLowEnergyMode ? (
        <div className="p-4 rounded-2xl bg-teal-50/60 dark:bg-slate-800 border border-teal-200 dark:border-teal-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs">
          <div className="flex items-center gap-2.5">
            <Coffee className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
            <div className="text-slate-800 dark:text-slate-200">
              <strong className="text-teal-900 dark:text-teal-300 font-semibold">Feeling tired or short on time today?</strong>{' '}
              Maintain your daily habit without burnout.
            </div>
          </div>

          <button
            onClick={() => setIsLowEnergyMode(true)}
            className="px-3.5 py-1.5 rounded-lg border border-teal-300 dark:border-teal-700 bg-white dark:bg-slate-900 text-teal-900 dark:text-teal-200 hover:bg-teal-50 dark:hover:bg-slate-800 font-semibold whitespace-nowrap cursor-pointer transition-colors shadow-2xs self-start sm:self-auto"
          >
            Only Have 10 Minutes? 🌿
          </button>
        </div>
      ) : (
        <TenMinuteMinimumMission
          onComplete={() => {
            // mark first task as completed
            if (tasks.length > 0) {
              setTaskStatus(tasks[0].id, 'completed', selectedDay, {
                verifiedByActivity: '10-minute minimum mission',
                notes: 'Completed 5 vocab questions + 1 speaking prompt',
              });
            }
          }}
          onExit={() => setIsLowEnergyMode(false)}
        />
      )}

      {/* 3. The 3–5 Prioritized Tasks List */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold font-serif text-slate-900 dark:text-white">
            Prioritized Tasks for Today ({tasks.length} Focus Blocks)
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
            {stats.completedCount}/{tasks.length} Done
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
            Calibrating your prioritized tasks...
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((task, idx) => {
              const currentStatus = getTaskStatus(task.id, selectedDay);
              const isDone = currentStatus === 'completed';
              const isInProgress = currentStatus === 'in_progress';
              const isJustDone = justCompletedTaskId === task.id;

              return (
                <div
                  key={task.id || idx}
                  className={`border rounded-2xl p-5 transition-all shadow-xs ${
                    isDone
                      ? 'border-teal-300 dark:border-teal-700 bg-teal-50/50 dark:bg-slate-800'
                      : isInProgress
                      ? 'border-2 border-sky-500 dark:border-sky-500 bg-sky-50/50 dark:bg-slate-800 shadow-sm'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 hover:border-slate-300 dark:hover:border-slate-600'
                  } ${isJustDone ? 'scale-[1.01] transition-transform duration-300' : ''}`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    {/* Left: Check action + Task Content */}
                    <div className="flex items-start gap-3.5">
                      <button
                        onClick={() => toggleTaskCompleted(task.id, selectedDay)}
                        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center transition-colors cursor-pointer ${
                          isDone
                            ? 'bg-teal-600 border-teal-600 text-white shadow-xs'
                            : 'border-slate-300 dark:border-slate-600 hover:border-teal-500 bg-white dark:bg-slate-800'
                        }`}
                        title={isDone ? 'Mark uncompleted' : 'Mark completed'}
                      >
                        {isDone && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </button>

                      <div className="space-y-1.5">
                        {/* Clean unboxed metadata (Zero-Pill Discipline) */}
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                          <span className="font-mono text-teal-700 dark:text-teal-400 font-bold">{task.durationMinutes} min</span>
                          <span aria-hidden="true" className="text-slate-500 dark:text-slate-400">·</span>
                          <span className="text-slate-900 dark:text-white font-bold">{task.module}</span>
                          <span aria-hidden="true" className="text-slate-500 dark:text-slate-400">·</span>
                          <span className="text-slate-600 dark:text-slate-300 capitalize">{task.type.replace('_', ' ')}</span>
                          {isInProgress && (
                            <>
                              <span aria-hidden="true" className="text-slate-500 dark:text-slate-400">·</span>
                              <span className="text-sky-700 dark:text-sky-300 font-bold">In Progress</span>
                            </>
                          )}
                        </div>

                        <h3 className={`text-sm font-bold ${isDone ? 'line-through text-slate-500 dark:text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                          {task.title}
                        </h3>

                        <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-normal">
                          {task.instructions}
                        </p>

                        <div className="text-xs text-slate-600 dark:text-slate-300 font-mono font-medium pt-0.5">
                          Materials: {task.materials}
                        </div>
                      </div>
                    </div>

                    {/* Right: Action Buttons & Subtle Status Dropdown */}
                    <div className="flex flex-col sm:items-end gap-2.5 shrink-0 self-end sm:self-start">
                      <div className="flex items-center gap-2">
                        {task.module === 'Writing' && (
                          <button
                            onClick={onOpenWriting}
                            className="px-3 py-1.5 text-xs font-semibold bg-teal-50 dark:bg-slate-800 hover:bg-teal-100 dark:hover:bg-slate-700 border border-teal-300 dark:border-teal-700 text-teal-900 dark:text-teal-200 rounded-lg transition-colors cursor-pointer shadow-2xs whitespace-nowrap"
                          >
                            Open Writing Lab →
                          </button>
                        )}

                        {task.module === 'Speaking' && (
                          <button
                            onClick={onOpenSpeaking}
                            className="px-3 py-1.5 text-xs font-semibold bg-teal-50 dark:bg-slate-800 hover:bg-teal-100 dark:hover:bg-slate-700 border border-teal-300 dark:border-teal-700 text-teal-900 dark:text-teal-200 rounded-lg transition-colors cursor-pointer shadow-2xs whitespace-nowrap"
                          >
                            Speaking Cue →
                          </button>
                        )}

                        <button
                          onClick={() => {
                            setTaskStatus(task.id, 'in_progress', selectedDay);
                            setActiveTimerTask(task);
                          }}
                          className="px-3 py-1.5 text-xs font-medium bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                        >
                          ⏱ {task.durationMinutes}m Timer
                        </button>
                      </div>

                      {/* Status Selector */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">State:</span>
                        <select
                          value={currentStatus}
                          onChange={(e) => handleTaskStatusChange(task.id, e.target.value as TaskStatus)}
                          className="text-xs py-1 px-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white cursor-pointer focus:outline-hidden"
                        >
                          <option value="not_started">Not Started</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                          <option value="partially_completed">Partially Completed</option>
                          <option value="postponed">Postponed</option>
                          <option value="skipped">Skipped</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Weekly Consistency & Momentum Tracker (Zero Streak Anxiety) */}
      <WeeklyMomentumCard onStartStudy={handlePrimaryStart} />

      {/* Interactive Study Timer Modal */}
      {activeTimerTask && (
        <StudyTimer
          taskTitle={activeTimerTask.title}
          initialMinutes={activeTimerTask.durationMinutes}
          onClose={() => setActiveTimerTask(null)}
          onComplete={() => {
            handleTaskStatusChange(activeTimerTask.id, 'completed');
            setActiveTimerTask(null);
          }}
        />
      )}
    </div>
  );
};
