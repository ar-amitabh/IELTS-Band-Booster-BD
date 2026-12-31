import React, { useState, useEffect } from 'react';
import { postApi, IS_STATIC_DEMO } from './lib/api';
import { Header, type AppTab } from './components/Header';
import { OnboardingModal } from './components/OnboardingModal';
import { TodayMissionView } from './components/TodayMissionView';
import { RoadmapView } from './components/RoadmapView';
import { DailyScheduler } from './components/DailyScheduler';
import { WritingEvaluator } from './components/WritingEvaluator';
import { SpeakingPractice } from './components/SpeakingPractice';
import { AiAnalysisGuide } from './components/AiAnalysisGuide';
import { StudentProfile, StudyPlan } from './types/ielts';
import { useWeaknessTracker } from './hooks/useWeaknessTracker';
import { useAuth } from './context/AuthContext';
import { DailyLoginDropModal } from './components/DailyLoginDropModal';
import { BandToolkit } from './components/BandToolkit';
import { SprintGuide } from './components/SprintGuide';
import { Target, CheckCircle2, ShieldAlert, Sparkles, ArrowRight } from 'lucide-react';

const LOCAL_STORAGE_KEY_PROFILE = 'ielts_prepmaster_profile_v1';
const LOCAL_STORAGE_KEY_PLAN = 'ielts_prepmaster_plan_v1';
const LOCAL_STORAGE_KEY_DAILY_DROP = 'ielts_prepmaster_daily_drop_claimed_v1';

export default function App({ openWriting = false }: { openWriting?: boolean }) {
  const { user, syncCurrentDataToCloud, fetchCloudUserData } = useAuth();
  const { getTopWeaknessesForStudyPlan, getCalibratedModuleWeights } = useWeaknessTracker();
  const [activeTab, setActiveTab] = useState<AppTab>(openWriting ? 'writing' : 'today');
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);
  const [isDailyDropOpen, setIsDailyDropOpen] = useState<boolean>(false);
  const [isDailyDropClaimed, setIsDailyDropClaimed] = useState<boolean>(false);
  const [loadingPlan, setLoadingPlan] = useState<boolean>(false);

  // A newly opened tab starts at its top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab]);

  // Restore cloud user data when user logs in if local state is empty
  useEffect(() => {
    async function restoreFromCloud() {
      if (user && !profile) {
        const cloudData = await fetchCloudUserData();
        if (cloudData?.profile) {
          setProfile(cloudData.profile);
        }
        if (cloudData?.plan) {
          setPlan(cloudData.plan);
        }
      }
    }
    restoreFromCloud();
  }, [user, profile, fetchCloudUserData]);

  // Load saved state on mount
  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem(LOCAL_STORAGE_KEY_PROFILE);
      const savedPlan = localStorage.getItem(LOCAL_STORAGE_KEY_PLAN);
      if (savedProfile) {
        setProfile(JSON.parse(savedProfile));
      }
      if (savedPlan) {
        setPlan(JSON.parse(savedPlan));
      } else if (!savedProfile) {
        // First visit: the live demo opens straight on the IELTS Sprint;
        // a full install opens the onboarding questions.
        if (IS_STATIC_DEMO) setActiveTab('toolkit');
        else setIsOnboardingOpen(true);
      }

      // Check if daily drop was claimed today
      const today = new Date().toISOString().split('T')[0];
      const lastClaimed = localStorage.getItem(LOCAL_STORAGE_KEY_DAILY_DROP);
      const claimedToday = lastClaimed === today;
      setIsDailyDropClaimed(claimedToday);
    } catch (e) {
      console.error('Error loading saved IELTS data:', e);
    }
  }, []);

  const handlePlanGenerated = async (newProfile: StudentProfile) => {
    setProfile(newProfile);
    setLoadingPlan(true);

    try {
      // Extract tracked recurring errors to directly influence the study plan
      const trackedWeaknesses = getTopWeaknessesForStudyPlan();
      const combinedWeakAreas = Array.from(new Set([...newProfile.weakAreas, ...trackedWeaknesses]));

      const profileWithTrackedWeaknesses = {
        ...newProfile,
        weakAreas: combinedWeakAreas,
      };

      localStorage.setItem(LOCAL_STORAGE_KEY_PROFILE, JSON.stringify(profileWithTrackedWeaknesses));

      const data = await postApi('/api/generate-plan', {
          isFirstTime: profileWithTrackedWeaknesses.isFirstTime,
          currentBands: profileWithTrackedWeaknesses.currentBands,
          targetBands: profileWithTrackedWeaknesses.targetBands,
          examType: profileWithTrackedWeaknesses.examType,
          durationDays: profileWithTrackedWeaknesses.planDurationDays,
          examDate: profileWithTrackedWeaknesses.examDate,
          dailyHours: profileWithTrackedWeaknesses.dailyHoursGoal,
          weakAreas: combinedWeakAreas,
        });
      if (data.plan) {
        // Dynamically calibrate module allocations based on real tracked error density
        if (data.plan.overview?.moduleWeights) {
          const calibratedWeights = getCalibratedModuleWeights(data.plan.overview.moduleWeights);
          data.plan.overview.moduleWeights = calibratedWeights;
        }

        setPlan(data.plan);
        localStorage.setItem(LOCAL_STORAGE_KEY_PLAN, JSON.stringify(data.plan));

        // Sync to Firestore Cloud immediately if user is signed in
        if (user) {
          syncCurrentDataToCloud({
            profile: profileWithTrackedWeaknesses,
            plan: data.plan,
          });
        }
      }
    } catch (err) {
      console.error('Failed to generate study plan:', err);
    } finally {
      setLoadingPlan(false);
      setActiveTab('today');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col font-sans transition-colors selection:bg-teal-100 selection:text-teal-900">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenOnboarding={() => setIsOnboardingOpen(true)}
        onOpenDailyDrop={() => setIsDailyDropOpen(true)}
        hasPlan={!!plan}
        isDailyDropClaimed={isDailyDropClaimed}
      />

      {IS_STATIC_DEMO && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900 text-xs text-amber-950 dark:text-amber-100 text-center px-4 py-2">
          Live demo: everything runs in your browser and stays on this device. AI comments are off unless you add your own key in the Writing Lab.
        </div>
      )}

      <main key={activeTab} className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in">
        {activeTab === 'toolkit' ? (
          <BandToolkit profile={profile} />
        ) : activeTab === 'sprint' ? (
          <SprintGuide />
        ) : loadingPlan ? (
          <div className="py-24 text-center space-y-4 max-w-md mx-auto">
            <div className="w-12 h-12 border-3 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <h2 className="text-xl font-bold font-serif text-slate-900 dark:text-white">
              Calibrating Your Personalized Mission...
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Eliminating low-yield questions and mapping your highest-return weaknesses for Band {profile?.targetBands.overall.toFixed(1) || '7.5'}.
            </p>
          </div>
        ) : profile && plan ? (
          <div>
            {/* 1. Primary Home Screen: Today's Mission */}
            {activeTab === 'today' && (
              <TodayMissionView
                profile={profile}
                plan={plan}
                onOpenWriting={() => setActiveTab('writing')}
                onOpenSpeaking={() => setActiveTab('speaking')}
                onOpenRoadmap={() => setActiveTab('roadmap')}
                onReplan={() => setIsOnboardingOpen(true)}
              />
            )}

            {/* 2. Full Strategic Roadmap */}
            {activeTab === 'roadmap' && (
              <RoadmapView
                plan={plan}
                profile={profile}
                onOpenDaily={() => setActiveTab('today')}
                onOpenWriting={() => setActiveTab('writing')}
                onOpenSpeaking={() => setActiveTab('speaking')}
                onReplan={() => setIsOnboardingOpen(true)}
              />
            )}

            {/* Daily Scheduler fallback/alternative */}
            {activeTab === 'daily' && (
              <DailyScheduler
                profile={profile}
                onOpenWriting={() => setActiveTab('writing')}
                onOpenSpeaking={() => setActiveTab('speaking')}
              />
            )}

            {/* 3. Writing Lab */}
            {activeTab === 'writing' && (
              <WritingEvaluator profile={profile} />
            )}

            {/* 4. Speaking Lab */}
            {activeTab === 'speaking' && (
              <SpeakingPractice profile={profile} />
            )}

            {/* 5. AI Pedagogical Insights */}
            {activeTab === 'ai-guide' && (
              <AiAnalysisGuide />
            )}
          </div>
        ) : (
          /* Welcome State when no plan yet */
          <div className="max-w-3xl mx-auto py-16 text-center space-y-8 animate-in">
            <div className="space-y-4">
              <div className="text-xs font-mono font-semibold text-teal-700 dark:text-teal-400 flex items-center justify-center gap-2">
                <span>Academic & General Training</span>
                <span aria-hidden="true">·</span>
                <span>Built around your weakest skill</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white tracking-tight font-serif max-w-2xl mx-auto leading-tight">
                Study Smarter and Reach Your Target Band
              </h1>

              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 max-w-xl mx-auto leading-relaxed">
                Other apps force you to grind easy questions you already know. <strong>IELTS Band Booster</strong> eliminates low-yield busywork and builds focused daily missions targeting the exact traps capping your band.
              </p>
            </div>

            {/* 3 Value Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left max-w-2xl mx-auto">
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm transition-all space-y-1.5">
                <div className="text-teal-700 dark:text-teal-400 font-bold text-sm">01. Today's Mission</div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  Never wonder what to study. Open the app and see 3–4 prioritized tasks ready to launch.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm transition-all space-y-1.5">
                <div className="text-teal-700 dark:text-teal-400 font-bold text-sm">02. 10-Min Recovery</div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  Tired after work? Switch to a 10-minute micro-mission to maintain your habit with zero guilt.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm transition-all space-y-1.5">
                <div className="text-teal-700 dark:text-teal-400 font-bold text-sm">03. Works Offline</div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  Band calculator, study planner, mock log and self-checks run in your browser, free, with no account or AI key.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <button
                onClick={() => setIsOnboardingOpen(true)}
                className="w-full sm:w-auto px-8 py-3.5 bg-teal-700 dark:bg-teal-600 hover:bg-teal-800 dark:hover:bg-teal-500 text-white text-xs font-semibold rounded-xl shadow-xs transition-all cursor-pointer"
              >
                Create My Personalized Mission →
              </button>
              <button
                onClick={() => setActiveTab('toolkit')}
                className="w-full sm:w-auto px-8 py-3.5 border border-slate-300 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-xl transition-all cursor-pointer"
              >
                Plan my IELTS sprint (free, offline)
              </button>
              <button
                onClick={() => setActiveTab('sprint')}
                className="w-full sm:w-auto px-8 py-3.5 border border-slate-300 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-xl transition-all cursor-pointer"
              >
                Read the Sprint Guide
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Diagnostic & Onboarding Modal */}
      <OnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        onPlanGenerated={handlePlanGenerated}
        initialProfile={profile}
      />

      {/* Daily Login Drop & Streak Safeguard Modal */}
      <DailyLoginDropModal
        isOpen={isDailyDropOpen}
        onClose={() => {
          setIsDailyDropOpen(false);
          setIsDailyDropClaimed(true);
        }}
        onStartDailyPractice={() => setActiveTab('today')}
      />

      {/* Clean Relaxing Footer */}
      <footer className="border-t border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-950 py-6 mt-12 text-xs text-slate-500 dark:text-slate-400 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            IELTS Band Booster · Calm & Focused Daily Preparation
          </div>
          <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400">
            <span>Free and open source (MIT)</span>
            <span aria-hidden="true">·</span>
            <span>Not affiliated with the IELTS test owners</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
