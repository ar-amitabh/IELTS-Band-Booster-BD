import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { GoogleSignInModal } from './GoogleSignInModal';
import {
  Compass,
  CalendarCheck,
  PenTool,
  Mic,
  Sparkles,
  Sun,
  Moon,
  Gift,
  Target,
  Cloud,
  LogOut,
  CheckCircle2,
  User as UserIcon,
  Calculator,
  BookOpen,
} from 'lucide-react';

interface HeaderProps {
  activeTab: 'today' | 'roadmap' | 'daily' | 'writing' | 'speaking' | 'ai-guide' | 'toolkit' | 'sprint';
  setActiveTab: (tab: 'today' | 'roadmap' | 'daily' | 'writing' | 'speaking' | 'ai-guide' | 'toolkit' | 'sprint') => void;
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
  const { theme, toggleTheme } = useTheme();
  const { user, signOutUser, isSyncing, cloudEnabled } = useAuth();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState<boolean>(false);
  const [isSignInModalOpen, setIsSignInModalOpen] = useState<boolean>(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Zone 1: Brand wordmark with dynamic emblem */}
          <button
            onClick={() => setActiveTab('today')}
            className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-teal-600 to-indigo-600 flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform">
              <Target className="w-4 h-4" />
            </div>
            <div className="text-xl font-bold tracking-tight whitespace-nowrap text-slate-900 dark:text-white transition-colors">
              <span className="font-serif italic font-normal text-teal-700 dark:text-teal-400 mr-1.5">IELTS</span>
              <span>Band Booster</span>
            </div>
          </button>

          {/* Zone 2: Navigation Links with expressive icons */}
          <nav className="hidden xl:flex items-center gap-4 [&_svg]:hidden 2xl:[&_svg]:block text-xs font-semibold text-slate-600 dark:text-slate-300">
            <button
              onClick={() => setActiveTab('today')}
              className={`flex items-center gap-1.5 pb-1 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'today'
                  ? 'text-teal-800 dark:text-teal-300 border-b-2 border-teal-600 dark:border-teal-400 font-bold'
                  : 'hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span>Today's Mission</span>
            </button>

            <button
              onClick={() => setActiveTab('roadmap')}
              className={`flex items-center gap-1.5 pb-1 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'roadmap'
                  ? 'text-teal-800 dark:text-teal-300 border-b-2 border-teal-600 dark:border-teal-400 font-bold'
                  : 'hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>Study Roadmap</span>
            </button>

            <button
              onClick={() => setActiveTab('daily')}
              className={`flex items-center gap-1.5 pb-1 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'daily'
                  ? 'text-teal-800 dark:text-teal-300 border-b-2 border-teal-600 dark:border-teal-400 font-bold'
                  : 'hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Daily Plan</span>
            </button>

            <button
              onClick={() => setActiveTab('writing')}
              className={`flex items-center gap-1.5 pb-1 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'writing'
                  ? 'text-teal-800 dark:text-teal-300 border-b-2 border-teal-600 dark:border-teal-400 font-bold'
                  : 'hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <PenTool className="w-4 h-4" />
              <span>Writing Lab</span>
            </button>

            <button
              onClick={() => setActiveTab('speaking')}
              className={`flex items-center gap-1.5 pb-1 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'speaking'
                  ? 'text-teal-800 dark:text-teal-300 border-b-2 border-teal-600 dark:border-teal-400 font-bold'
                  : 'hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Mic className="w-4 h-4" />
              <span>Speaking Lab</span>
            </button>

            <button
              onClick={() => setActiveTab('ai-guide')}
              className={`flex items-center gap-1.5 pb-1 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'ai-guide'
                  ? 'text-teal-800 dark:text-teal-300 border-b-2 border-teal-600 dark:border-teal-400 font-bold'
                  : 'hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>AI Insights</span>
            </button>

            <button
              onClick={() => setActiveTab('toolkit')}
              className={`flex items-center gap-1.5 pb-1 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'toolkit'
                  ? 'text-teal-800 dark:text-teal-300 border-b-2 border-teal-600 dark:border-teal-400 font-bold'
                  : 'hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Calculator className="w-4 h-4" />
              <span>IELTS Sprint</span>
            </button>

            <button
              onClick={() => setActiveTab('sprint')}
              className={`flex items-center gap-1.5 pb-1 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'sprint'
                  ? 'text-teal-800 dark:text-teal-300 border-b-2 border-teal-600 dark:border-teal-400 font-bold'
                  : 'hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Sprint Guide</span>
            </button>
          </nav>

          {/* Zone 3: Google Sign-In + Daily Drop Gift + Theme Toggle + Primary Action */}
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
                  <span className="flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">
                    <Cloud className="w-3 h-3" />
                    <span className="hidden sm:inline">{isSyncing ? 'Syncing...' : 'Synced'}</span>
                  </span>
                </button>

                {/* User Dropdown */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-3 space-y-2.5 z-50 text-xs animate-in fade-in">
                    <div className="pb-2 border-b border-slate-100 dark:border-slate-800">
                      <div className="font-bold text-slate-900 dark:text-white truncate">
                        {user.displayName || 'IELTS Band Booster Student'}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {user.email}
                      </div>
                      <div className="text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1">
                        <Cloud className="w-3 h-3" />
                        <span>IELTS Band Booster Cloud Sync Active</span>
                      </div>
                    </div>

                    <div className="text-[10px] text-slate-400">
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
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-all cursor-pointer shadow-2xs active:scale-95"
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

            {/* Daily Drop Gift Button with notification pulse */}
            <button
              onClick={onOpenDailyDrop}
              title="Today's Examiner Loot Drop & Streak Saver"
              className="relative p-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 transition-transform active:scale-95 cursor-pointer border border-amber-500/20"
            >
              <Gift className="w-4 h-4" />
              {!isDailyDropClaimed && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-500 rounded-full animate-ping" />
              )}
            </button>

            {/* Dark / Light Theme Toggle */}
            <button
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer border border-slate-200 dark:border-slate-700"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-700" />}
            </button>

            {/* Goal Action Button */}
            <button
              onClick={onOpenOnboarding}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-500 rounded-lg transition-colors whitespace-nowrap cursor-pointer shadow-xs active:scale-[0.98]"
            >
              {hasPlan ? 'Adjust Goal' : 'Start Plan'}
            </button>
          </div>
        </div>

        {/* Mobile nav bar with expressive icons */}
        <div className="xl:hidden flex items-center justify-around border-t border-slate-100 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-900 px-2 py-2 overflow-x-auto text-xs">
          <button
            onClick={() => setActiveTab('today')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded whitespace-nowrap ${
              activeTab === 'today'
                ? 'text-teal-800 dark:text-teal-300 font-bold bg-teal-50 dark:bg-slate-800'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
            <span>Today</span>
          </button>

          <button
            onClick={() => setActiveTab('roadmap')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded whitespace-nowrap ${
              activeTab === 'roadmap'
                ? 'text-teal-800 dark:text-teal-300 font-bold bg-teal-50 dark:bg-slate-800'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Roadmap</span>
          </button>

          <button
            onClick={() => setActiveTab('daily')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded whitespace-nowrap ${
              activeTab === 'daily'
                ? 'text-teal-800 dark:text-teal-300 font-bold bg-teal-50 dark:bg-slate-800'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>Daily</span>
          </button>

          <button
            onClick={() => setActiveTab('writing')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded whitespace-nowrap ${
              activeTab === 'writing'
                ? 'text-teal-800 dark:text-teal-300 font-bold bg-teal-50 dark:bg-slate-800'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>Writing</span>
          </button>

          <button
            onClick={() => setActiveTab('speaking')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded whitespace-nowrap ${
              activeTab === 'speaking'
                ? 'text-teal-800 dark:text-teal-300 font-bold bg-teal-50 dark:bg-slate-800'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Speaking</span>
          </button>

          <button
            onClick={() => setActiveTab('ai-guide')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded whitespace-nowrap ${
              activeTab === 'ai-guide'
                ? 'text-teal-800 dark:text-teal-300 font-bold bg-teal-50 dark:bg-slate-800'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Guide</span>
          </button>

          <button
            onClick={() => setActiveTab('toolkit')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded whitespace-nowrap ${
              activeTab === 'toolkit'
                ? 'text-teal-800 dark:text-teal-300 font-bold bg-teal-50 dark:bg-slate-800'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>IELTS Sprint</span>
          </button>

          <button
            onClick={() => setActiveTab('sprint')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded whitespace-nowrap ${
              activeTab === 'sprint'
                ? 'text-teal-800 dark:text-teal-300 font-bold bg-teal-50 dark:bg-slate-800'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Guide</span>
          </button>
        </div>
      </header>

      {/* Google Sign In Trust & Cloud Modal */}
      <GoogleSignInModal
        isOpen={isSignInModalOpen}
        onClose={() => setIsSignInModalOpen(false)}
      />
    </>
  );
};

