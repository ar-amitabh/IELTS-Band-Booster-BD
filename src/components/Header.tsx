import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { GoogleSignInModal } from './GoogleSignInModal';
import { ReadingComfort } from './ReadingComfort';
import {
  Compass,
  CalendarCheck,
  PenTool,
  Mic,
  Sparkles,
  Gift,
  Target,
  Cloud,
  LogOut,
  CheckCircle2,
  Calculator,
  BookOpen,
} from 'lucide-react';

export type AppTab = 'today' | 'roadmap' | 'daily' | 'writing' | 'speaking' | 'ai-guide' | 'toolkit' | 'sprint';

const TABS: { id: AppTab; label: string; Icon: typeof Target }[] = [
  { id: 'today', label: "Today's Mission", Icon: CheckCircle2 },
  { id: 'roadmap', label: 'Study Roadmap', Icon: Compass },
  { id: 'daily', label: 'Daily Plan', Icon: CalendarCheck },
  { id: 'writing', label: 'Writing Lab', Icon: PenTool },
  { id: 'speaking', label: 'Speaking Lab', Icon: Mic },
  { id: 'ai-guide', label: 'AI Insights', Icon: Sparkles },
  { id: 'toolkit', label: 'IELTS Sprint', Icon: Calculator },
  { id: 'sprint', label: 'Sprint Guide', Icon: BookOpen },
];

interface HeaderProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  onOpenOnboarding: () => void;
  onOpenDailyDrop: () => void;
  hasPlan: boolean;
  isDailyDropClaimed?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenOnboarding,
  onOpenDailyDrop,
  hasPlan,
  isDailyDropClaimed = false,
}) => {
  const { user, signOutUser, isSyncing, cloudEnabled } = useAuth();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState<boolean>(false);
  const [isSignInModalOpen, setIsSignInModalOpen] = useState<boolean>(false);
  const tabRow = useRef<HTMLDivElement>(null);

  // On a phone the tab row scrolls sideways: keep the open tab in view.
  useEffect(() => {
    const row = tabRow.current;
    const open = row?.querySelector<HTMLElement>('[aria-current="page"]');
    if (row && open) row.scrollLeft = open.offsetLeft - (row.clientWidth - open.offsetWidth) / 2;
  }, [activeTab]);

  return (
    <>
      <header className="relative z-40 bg-white dark:bg-slate-950 transition-colors">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Zone 1: Brand wordmark with dynamic emblem */}
          <button
            onClick={() => setActiveTab('today')}
            aria-label="IELTS Band Booster, open Today's Mission"
            className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0"
          >
            <div className="w-8 h-8 rounded-lg bg-teal-700 dark:bg-teal-600 flex items-center justify-center text-white">
              <Target className="w-4 h-4" />
            </div>
            <div className="wordmark text-xl font-bold tracking-tight whitespace-nowrap text-slate-900 dark:text-white transition-colors">
              <span className="hidden sm:inline text-teal-700 dark:text-teal-400">IELTS </span>
              <span>Band Booster</span>
            </div>
          </button>

          {/* Zone 2: sign-in, daily word, reading comfort, goal */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Google Sign-In / User Profile Button */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(prev => !prev)}
                  className="flex items-center gap-2 p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  title={`Signed in as ${user.email}`}
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'User'}
                      className="w-6 h-6 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold font-mono">
                      {user.email?.charAt(0).toUpperCase() || 'U'}
                    </div>
                  )}
                  <span className="hidden lg:inline text-xs font-semibold text-slate-800 dark:text-slate-200 max-w-[100px] truncate">
                    {user.displayName?.split(' ')[0] || user.email?.split('@')[0]}
                  </span>
                  <span className="flex items-center gap-1 text-2xs text-emerald-600 dark:text-emerald-400 font-mono">
                    <Cloud className="w-3 h-3" />
                    <span className="hidden sm:inline">{isSyncing ? 'Syncing...' : 'Synced'}</span>
                  </span>
                </button>

                {/* User Dropdown */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-3 space-y-2.5 z-50 text-xs animate-in">
                    <div className="pb-2 border-b border-slate-100 dark:border-slate-800">
                      <div className="font-bold text-slate-900 dark:text-white truncate">
                        {user.displayName || 'IELTS Band Booster Student'}
                      </div>
                      <div className="text-2xs text-slate-500 dark:text-slate-400 truncate">
                        {user.email}
                      </div>
                      <div className="text-2xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1">
                        <Cloud className="w-3 h-3" />
                        <span>IELTS Band Booster Cloud Sync Active</span>
                      </div>
                    </div>

                    <div className="text-2xs text-slate-500">
                      All study roadmaps, tasks, streaks, and weakness logs are continuously backed up to Firebase.
                    </div>

                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        signOutUser();
                      }}
                      className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 font-semibold cursor-pointer transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : cloudEnabled ? (
              <button
                onClick={() => setIsSignInModalOpen(true)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-all cursor-pointer shadow-2xs"
                title="Sign in with Google to protect your data across devices"
              >
                <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
                <span className="hidden sm:inline">Google Sign In</span>
              </button>
            ) : null}

            <button
              onClick={onOpenDailyDrop}
              aria-label={isDailyDropClaimed ? "Today's word and question (done)" : "Today's word and question"}
              title="Today's word and question"
              className="relative flex items-center justify-center w-10 h-10 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
            >
              <Gift className="w-5 h-5" aria-hidden="true" />
              {!isDailyDropClaimed && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-accent-500 dark:bg-accent-300 rounded-full" />
              )}
            </button>

            <ReadingComfort />

            {/* Goal Action Button */}
            <button
              onClick={onOpenOnboarding}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-teal-700 dark:bg-teal-600 hover:bg-teal-800 dark:hover:bg-teal-500 rounded-lg transition-colors whitespace-nowrap cursor-pointer shadow-xs"
            >
              {hasPlan ? 'Adjust Goal' : 'Start Plan'}
            </button>
          </div>
        </div>
      </header>

      {/* Only this slim row stays on screen while scrolling, so the text gets the space. */}
      <nav
        aria-label="Main"
        className="sticky top-0 z-30 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 transition-colors"
      >
        <div
          ref={tabRow}
          className="relative max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 flex gap-1 overflow-x-auto [scrollbar-width:none]"
        >
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              aria-current={activeTab === id ? 'page' : undefined}
              className={`flex items-center gap-2 px-3 h-12 shrink-0 whitespace-nowrap text-xs font-semibold border-b-2 -outline-offset-2 transition-colors cursor-pointer ${
                activeTab === id
                  ? 'border-teal-600 dark:border-teal-400 text-teal-800 dark:text-teal-300'
                  : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </nav>

      {/* Google Sign In Trust & Cloud Modal */}
      <GoogleSignInModal
        isOpen={isSignInModalOpen}
        onClose={() => setIsSignInModalOpen(false)}
      />
    </>
  );
};

