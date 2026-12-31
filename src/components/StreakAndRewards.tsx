import React, { useState } from 'react';
import { StreakData } from '../types/ielts';
import { REWARD_BADGES } from '../data/expertStrategies';
import { Sparkles, CheckCircle2, Shield, Flame, TrendingUp, Trophy, ArrowRight, Heart } from 'lucide-react';

interface StreakAndRewardsProps {
  onDailyCheckIn?: () => void;
  onOpenDaily: () => void;
}

const LOCAL_STORAGE_KEY_STREAK = 'ielts_prepmaster_streak_data_v1';

export const StreakAndRewards: React.FC<StreakAndRewardsProps> = ({
  onOpenDaily,
}) => {
  const getTodayDateString = () => new Date().toISOString().split('T')[0];

  const [streakData, setStreakData] = useState<StreakData>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_STREAK);
      if (saved) {
        const parsed = JSON.parse(saved);
        const today = getTodayDateString();
        const isToday = parsed.lastCompletedDate === today;
        return {
          ...parsed,
          todayCompleted: isToday,
        };
      }
    } catch {
      // ignore
    }
    return {
      currentStreak: 2,
      longestStreak: 5,
      lastCompletedDate: '',
      streakFreezes: 1,
      totalXp: 120,
      level: 2,
      levelTitle: 'Band 6.5 Scholar',
      unlockedBadges: ['badge-first-step', 'badge-xp-100'],
      completedDaysHistory: [],
      todayCompleted: false,
    };
  });

  const [showCelebration, setShowCelebration] = useState<boolean>(false);
  const [celebrationXp, setCelebrationXp] = useState<number>(50);

  const saveStreakData = (updated: StreakData) => {
    setStreakData(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_STREAK, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save streak data:', e);
    }
  };

  const getLevelInfo = (xp: number) => {
    if (xp >= 500) return { level: 5, title: 'Band 8.5+ Elite', nextXp: 1000, prevXp: 500 };
    if (xp >= 300) return { level: 4, title: 'Band 7.5+ Advanced', nextXp: 500, prevXp: 300 };
    if (xp >= 180) return { level: 3, title: 'Band 7.0 Good', nextXp: 300, prevXp: 180 };
    if (xp >= 80) return { level: 2, title: 'Band 6.5 Competent', nextXp: 180, prevXp: 80 };
    return { level: 1, title: 'Band 6.0 Starter', nextXp: 80, prevXp: 0 };
  };

  const currentLevelInfo = getLevelInfo(streakData.totalXp);
  const xpInCurrentLevel = streakData.totalXp - currentLevelInfo.prevXp;
  const xpNeededForLevel = currentLevelInfo.nextXp - currentLevelInfo.prevXp;
  const levelProgressPercent = Math.min(100, Math.round((xpInCurrentLevel / xpNeededForLevel) * 100));

  const handleCheckInToday = () => {
    if (streakData.todayCompleted) return;

    const today = getTodayDateString();
    const newStreak = streakData.currentStreak + 1;
    const newLongest = Math.max(newStreak, streakData.longestStreak);
    const earnedXp = 50;
    const newTotalXp = streakData.totalXp + earnedXp;
    const newHistory = Array.from(new Set([...streakData.completedDaysHistory, today]));

    const newBadges = [...streakData.unlockedBadges];
    REWARD_BADGES.forEach(badge => {
      if (!newBadges.includes(badge.id)) {
        if (badge.requiredStreak && newStreak >= badge.requiredStreak) {
          newBadges.push(badge.id);
        } else if (badge.requiredXp && newTotalXp >= badge.requiredXp) {
          newBadges.push(badge.id);
        }
      }
    });

    const nextLevel = getLevelInfo(newTotalXp);

    const updated: StreakData = {
      ...streakData,
      currentStreak: newStreak,
      longestStreak: newLongest,
      lastCompletedDate: today,
      totalXp: newTotalXp,
      level: nextLevel.level,
      levelTitle: nextLevel.title,
      unlockedBadges: newBadges,
      completedDaysHistory: newHistory,
      todayCompleted: true,
    };

    saveStreakData(updated);
    setCelebrationXp(earnedXp);
    setShowCelebration(true);
  };

  // 7-day rolling days of week
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const today = new Date();
  const pastSevenDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(today.getDate() - (6 - i));
    const dateStr = d.toISOString().split('T')[0];
    const isToday = i === 6;
    const isCompleted = streakData.completedDaysHistory.includes(dateStr) || (isToday && streakData.todayCompleted);
    return {
      name: daysOfWeek[d.getDay()],
      dateStr,
      isToday,
      isCompleted,
    };
  });

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5 transition-colors">
      {/* Top Banner: Calm & Encouraging (Zero Failure Guilt) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3.5">
          {/* Calming, neutral icon badge */}
          <div className="w-12 h-12 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200/70 dark:border-teal-800/60 flex items-center justify-center text-teal-700 dark:text-teal-300 font-mono font-bold text-base shadow-2xs">
            {streakData.todayCompleted ? '✨' : '🌱'}
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-bold font-serif text-slate-900 dark:text-white flex items-center gap-1.5">
                <span>{streakData.currentStreak} Day Rhythm</span>
              </h3>

              {streakData.todayCompleted ? (
                <span className="text-2xs font-semibold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 px-2 py-0.5 rounded-md flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Done today
                </span>
              ) : (
                <span className="text-2xs font-semibold text-teal-700 dark:text-teal-400 bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200/60 dark:border-teal-800 px-2 py-0.5 rounded-md flex items-center gap-1">
                  🌿 Let's get back on track
                </span>
              )}
            </div>

            {/* Gen Z Scannable Quick Pills with icons */}
            <div className="flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono flex-wrap">
              <span>⚡ {streakData.longestStreak}d Best</span>
              <span aria-hidden="true">·</span>
              <span>🛡️ {streakData.streakFreezes} Freeze</span>
              <span aria-hidden="true">·</span>
              <span>⭐ {streakData.totalXp} XP</span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div>
          {!streakData.todayCompleted ? (
            <button
              onClick={handleCheckInToday}
              className="w-full sm:w-auto px-4 py-2 bg-teal-700 dark:bg-teal-600 hover:bg-teal-800 dark:hover:bg-teal-500 text-white text-xs font-semibold rounded-xl shadow-xs transition-transform cursor-pointer flex items-center justify-center gap-1.5"
            >
              <span>+50 XP Check-In</span>
            </button>
          ) : (
            <button
              onClick={onOpenDaily}
              className="w-full sm:w-auto px-4 py-2 bg-teal-50 dark:bg-slate-800 hover:bg-teal-100 dark:hover:bg-slate-700 text-teal-800 dark:text-teal-300 text-xs font-semibold rounded-xl border border-teal-200 dark:border-slate-700 transition-colors cursor-pointer"
            >
              Today's Tasks →
            </button>
          )}
        </div>
      </div>

      {/* 2 Calm Visual Panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Tier Level: Icon Rich & Concise */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xs space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <span>🎓</span>
              <span>Lv. {currentLevelInfo.level} · {currentLevelInfo.title}</span>
            </span>
            <span className="font-mono text-teal-700 dark:text-teal-400 font-bold">
              {streakData.totalXp} XP
            </span>
          </div>

          <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
            <div
              className="bg-teal-600 dark:bg-teal-400 h-full transition-all duration-500 rounded-full"
              style={{ width: `${levelProgressPercent}%` }}
            />
          </div>

          <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300 font-mono font-medium">
            <span>+{xpInCurrentLevel} XP</span>
            <span>{xpNeededForLevel - xpInCurrentLevel} XP to Next Lv</span>
          </div>
        </div>

        {/* 7-Day Rolling Visualizer: Calming, Neutral Circles */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xs space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <span>📅</span>
              <span>7-Day Habit Flow</span>
            </span>
            <span className="text-xs text-teal-800 dark:text-teal-300 font-semibold">
              Zero pressure
            </span>
          </div>

          <div className="flex items-center justify-between gap-1 pt-1">
            {pastSevenDays.map((day, idx) => (
              <div key={idx} className="flex flex-col items-center gap-1 flex-1">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-2xs font-mono font-bold border transition-colors ${
                    day.isCompleted
                      ? 'bg-teal-600 border-teal-600 text-white shadow-2xs'
                      : day.isToday
                      ? 'bg-white dark:bg-slate-900 border-2 border-teal-500 text-teal-700 dark:text-teal-300 ring-2 ring-teal-200 dark:ring-teal-900/60'
                      : 'bg-slate-200/90 dark:bg-slate-700 border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300'
                  }`}
                  title={`${day.name} · ${day.isCompleted ? 'Completed' : day.isToday ? "Today: Let's get back on track" : 'Rest day'}`}
                >
                  {day.isCompleted ? '✓' : day.isToday ? '▶' : '·'}
                </div>
                <span className={`text-2xs font-mono ${day.isToday ? 'font-bold text-teal-800 dark:text-teal-300' : 'text-slate-600 dark:text-slate-400'}`}>
                  {day.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Rewards Shelf: Visual, Gen Z Friendly */}
      <div className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <span>🏆</span>
            <span>Unlocked ({streakData.unlockedBadges.length}/{REWARD_BADGES.length})</span>
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Tap for details</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {REWARD_BADGES.map(badge => {
            const isUnlocked = streakData.unlockedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  isUnlocked
                    ? 'bg-white dark:bg-slate-800 border-teal-300 dark:border-teal-700 shadow-2xs'
                    : 'bg-slate-100 dark:bg-slate-850 border-slate-200 dark:border-slate-800 opacity-60'
                }`}
              >
                <div className="text-xl mb-0.5">{badge.icon}</div>
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {badge.title}
                </div>
                <span className={`inline-block mt-0.5 text-2xs font-mono font-bold ${isUnlocked ? 'text-teal-700 dark:text-teal-300' : 'text-slate-500 dark:text-slate-400'}`}>
                  {isUnlocked ? '✓ Unlocked' : 'Locked'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Supportive Note */}
      {!streakData.todayCompleted && (
        <div className="p-3.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/70 text-xs text-teal-950 dark:text-teal-200 flex items-center gap-2">
          <span>🌿</span>
          <span><strong>Let's get back on track:</strong> Even a 10-minute task today keeps your Band 7.5 pace alive.</span>
        </div>
      )}

      {/* Gentle Celebration Modal */}
      {showCelebration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 animate-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-teal-200 dark:border-teal-800 max-w-xs w-full p-5 text-center space-y-4">
            <div className="text-4xl">✨ 🎯 🌿</div>

            <div className="space-y-1">
              <span className="text-2xs font-mono font-bold text-teal-700 dark:text-teal-400">
                +50 XP Claimed!
              </span>
              <h4 className="text-base font-bold font-serif text-slate-900 dark:text-white">
                Rhythm Maintained
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                You're on a <strong className="font-mono">{streakData.currentStreak} day</strong> momentum streak. Great focus!
              </p>
            </div>

            <button
              onClick={() => setShowCelebration(false)}
              className="w-full py-2 bg-teal-700 dark:bg-teal-600 hover:bg-teal-800 dark:hover:bg-teal-500 text-white text-xs font-semibold rounded-xl cursor-pointer"
            >
              Continue 🚀
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
