import React, { useState, useEffect } from 'react';
import { DAILY_DROPS, DailyDropItem } from '../data/dailyDrops';
import { Sparkles, Flame, Gift, CheckCircle2, Award, Zap, ArrowRight, X, Volume2 } from 'lucide-react';

interface DailyLoginDropModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartDailyPractice: () => void;
}

const LOCAL_STORAGE_KEY_LAST_CLAIMED = 'ielts_prepmaster_daily_drop_claimed_v1';

export const DailyLoginDropModal: React.FC<DailyLoginDropModalProps> = ({
  isOpen,
  onClose,
  onStartDailyPractice,
}) => {
  const [currentDayDrop, setCurrentDayDrop] = useState<DailyDropItem>(DAILY_DROPS[0]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [drillAnswered, setDrillAnswered] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  const [bonusClaimed, setBonusClaimed] = useState<boolean>(false);

  useEffect(() => {
    // Determine drop based on calendar day
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
    const dropIndex = dayOfYear % DAILY_DROPS.length;
    setCurrentDayDrop(DAILY_DROPS[dropIndex] || DAILY_DROPS[0]);
  }, []);

  const handleSelectOption = (idx: number) => {
    if (drillAnswered) return;
    setSelectedOption(idx);
    const correct = idx === currentDayDrop.microDrill.correctIndex;
    setIsCorrect(correct);
    setDrillAnswered(true);
    setBonusClaimed(true);

    try {
      const today = new Date().toISOString().split('T')[0];
      localStorage.setItem(LOCAL_STORAGE_KEY_LAST_CLAIMED, today);
    } catch {
      // ignore
    }
  };

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-GB'; // British English for IELTS standard
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 animate-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-6 text-slate-900 dark:text-slate-100 relative max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-500 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top Header Badge */}
        <div className="flex items-center gap-3 pr-8">
          <div className="shrink-0 w-12 h-12 rounded-xl bg-teal-100 dark:bg-teal-900 flex items-center justify-center text-teal-800 dark:text-teal-100">
            <Gift className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                Daily Streak Shield Active
              </span>
              <span className="text-2xs font-mono font-bold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-full border border-amber-300/40 dark:border-amber-800/40">
                +25 XP CLAIMED
              </span>
            </div>
            <h2 className="text-xl font-bold font-serif text-slate-900 dark:text-white mt-0.5">
              Today's Band 8+ Examiner Drop
            </h2>
          </div>
        </div>

        {/* Motivation Callout */}
        <div className="p-3 bg-teal-50 dark:bg-slate-800 border border-teal-200 dark:border-teal-700/70 rounded-xl text-xs text-slate-800 dark:text-slate-200 flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
          <span>
            You opened the app today! Your streak is protected. Complete this 45-second micro-drill to supercharge your momentum.
          </span>
        </div>

        {/* Academic Word of the Day Card */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl space-y-3 shadow-2xs">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-x-2">
                <h3 className="text-lg font-bold font-serif text-slate-900 dark:text-white">
                  {currentDayDrop.academicWord}
                </h3>
                <span className="text-xs font-mono text-slate-600 dark:text-slate-300">
                  {currentDayDrop.phonetic}
                </span>
                <button
                  type="button"
                  onClick={() => handleSpeak(currentDayDrop.academicWord)}
                  title="Listen to British pronunciation"
                  className="text-teal-700 dark:text-teal-400 hover:text-teal-900 dark:hover:text-teal-300 cursor-pointer p-0.5"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200 mt-0.5">
                {currentDayDrop.definition}
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-teal-900 dark:text-teal-200 bg-teal-50 dark:bg-teal-950/70 px-2 py-0.5 rounded border border-teal-200 dark:border-teal-700 shrink-0">
              Band 8.5 Collocation
            </span>
          </div>

          <div className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block mb-0.5">
              Target Academic Collocation:
            </span>
            <div className="font-mono text-teal-800 dark:text-teal-300 font-semibold text-xs">
              "{currentDayDrop.collocation}"
            </div>
            <div className="text-slate-700 dark:text-slate-300 text-xs mt-1 italic">
              "{currentDayDrop.band8Sentence}"
            </div>
          </div>

          <div className="text-xs text-amber-950 dark:text-amber-100 bg-amber-50 dark:bg-slate-850 p-2.5 rounded-lg border border-amber-200 dark:border-amber-800/60 flex items-start gap-1.5 leading-relaxed">
            <Zap className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-amber-950 dark:text-amber-300">Senior Examiner Insight:</strong> {currentDayDrop.examinerSecret}
            </div>
          </div>
        </div>

        {/* 45-Second Daily Micro-Drill */}
        <div className="space-y-3 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-x-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              45-Second Micro-Checkin (+25 XP)
            </span>
            <span className="text-2xs text-slate-500 dark:text-slate-400 font-mono">1 Rapid Question</span>
          </div>

          <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
            {currentDayDrop.microDrill.question}
          </p>

          <div className="space-y-2">
            {currentDayDrop.microDrill.options.map((opt, idx) => {
              const isChosen = selectedOption === idx;
              const isAnswerKey = idx === currentDayDrop.microDrill.correctIndex;
              let btnClass = 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 hover:border-slate-300 dark:hover:border-slate-600 text-slate-800 dark:text-slate-200';

              if (drillAnswered) {
                if (isAnswerKey) {
                  btnClass = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-200 font-medium';
                } else if (isChosen) {
                  btnClass = 'border-rose-400 bg-rose-50 dark:bg-rose-950/50 text-rose-950 dark:text-rose-200';
                } else {
                  btnClass = 'opacity-50 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={drillAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full p-2.5 rounded-lg border text-left text-xs transition-colors cursor-pointer flex items-center justify-between gap-3 ${btnClass}`}
                >
                  <span>{opt}</span>
                  {drillAnswered && isAnswerKey && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {drillAnswered && (
            <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-950 dark:text-emerald-200 animate-in space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <span>{isCorrect ? '🎯 Spot On! +25 Bonus XP Earned' : '💡 Examiner Review Note:'}</span>
              </div>
              <p className="text-2xs leading-relaxed">
                {currentDayDrop.microDrill.explanation}
              </p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="pt-2 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Review Later
          </button>

          <button
            onClick={() => {
              onClose();
              onStartDailyPractice();
            }}
            className="flex-1 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Launch Today's Daily Schedule</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
