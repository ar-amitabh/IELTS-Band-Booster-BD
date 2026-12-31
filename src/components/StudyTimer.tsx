import React, { useState, useEffect } from 'react';

interface StudyTimerProps {
  taskTitle: string;
  initialMinutes: number;
  onClose: () => void;
  onComplete: () => void;
}

export const StudyTimer: React.FC<StudyTimerProps> = ({
  taskTitle,
  initialMinutes,
  onClose,
  onComplete,
}) => {
  const [secondsRemaining, setSecondsRemaining] = useState<number>(initialMinutes * 60);
  const [isActive, setIsActive] = useState<boolean>(true);

  useEffect(() => {
    let interval: any = null;
    if (isActive && secondsRemaining > 0) {
      interval = setInterval(() => {
        setSecondsRemaining(prev => prev - 1);
      }, 1000);
    } else if (secondsRemaining === 0) {
      setIsActive(false);
    }
    return () => clearInterval(interval);
  }, [isActive, secondsRemaining]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setSecondsRemaining(initialMinutes * 60);
  };

  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const totalSeconds = initialMinutes * 60;
  const progressPercent = totalSeconds > 0 ? Math.round(((totalSeconds - secondsRemaining) / totalSeconds) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 max-w-md w-full p-6 text-center space-y-6">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono font-semibold text-indigo-700 dark:text-indigo-300">Exam Focus Timer</span>
          <button
            onClick={onClose}
            className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-2">
            {taskTitle}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Simulate authentic IELTS time pressure
          </p>
        </div>

        {/* Big Countdown Timer */}
        <div className="py-6 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-800">
          <div className="text-5xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
            {formattedTime}
          </div>
          <div className="w-48 bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mx-auto mt-4 overflow-hidden">
            <div
              className="bg-indigo-600 h-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={toggleTimer}
            className={`px-5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer text-white shadow-xs ${
              isActive ? 'bg-amber-600 hover:bg-amber-700' : 'bg-teal-700 hover:bg-teal-800'
            }`}
          >
            {isActive ? 'Pause' : 'Resume'}
          </button>
          <button
            onClick={resetTimer}
            className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            Reset
          </button>
          <button
            onClick={onComplete}
            className="px-4 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:text-emerald-800 dark:hover:text-emerald-300 bg-emerald-50 dark:bg-emerald-950 hover:bg-emerald-100 dark:hover:bg-emerald-900 rounded-lg transition-colors cursor-pointer"
          >
            ✓ Mark Done
          </button>
        </div>
      </div>
    </div>
  );
};
