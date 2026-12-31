import React, { useState, useEffect } from 'react';
import { SAMPLE_SPEAKING_CUE_CARDS, SpeakingCueCard } from '../data/samplePrompts';
import { StudentProfile } from '../types/ielts';
import { useTaskState } from '../hooks/useTaskState';

interface SpeakingPracticeProps {
  profile: StudentProfile;
}

export const SpeakingPractice: React.FC<SpeakingPracticeProps> = ({ profile }) => {
  const { completeModuleTaskByActivity } = useTaskState();
  const [selectedCard, setSelectedCard] = useState<SpeakingCueCard>(SAMPLE_SPEAKING_CUE_CARDS[0]);
  const [timerMode, setTimerMode] = useState<'idle' | 'prep' | 'speaking'>('idle');
  const [timerSeconds, setTimerSeconds] = useState<number>(60);
  const [timerActive, setTimerActive] = useState<boolean>(false);
  const [taskVerifiedAlert, setTaskVerifiedAlert] = useState<boolean>(false);

  useEffect(() => {
    let interval: any = null;
    if (timerActive && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds(prev => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && timerActive) {
      if (timerMode === 'prep') {
        // Automatically transition from 1-min prep to 2-min speaking!
        setTimerMode('speaking');
        setTimerSeconds(120);
      } else {
        setTimerActive(false);
        setTimerMode('idle');
        const autoCompleted = completeModuleTaskByActivity('Speaking', selectedCard.title);
        if (autoCompleted) {
          setTaskVerifiedAlert(true);
          setTimeout(() => setTaskVerifiedAlert(false), 4500);
        }
      }
    }
    return () => clearInterval(interval);
  }, [timerActive, timerSeconds, timerMode, completeModuleTaskByActivity, selectedCard.title]);

  const startPrepTimer = () => {
    setTimerMode('prep');
    setTimerSeconds(60);
    setTimerActive(true);
  };

  const startSpeakingTimer = () => {
    setTimerMode('speaking');
    setTimerSeconds(120);
    setTimerActive(true);
  };

  const stopTimer = () => {
    setTimerActive(false);
    setTimerMode('idle');
    setTimerSeconds(60);
  };

  const minutes = Math.floor(timerSeconds / 60);
  const seconds = timerSeconds % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12 transition-colors">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs">
        {taskVerifiedAlert && (
          <div className="mb-4 p-3.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs text-teal-950 dark:text-teal-200 flex items-center justify-between animate-in">
            <span className="font-semibold">
              ✓ Activity Verified: Today's scheduled Speaking task has been automatically marked as Completed!
            </span>
            <span className="text-2xs font-mono text-teal-700 dark:text-teal-400">
              Momentum Logged
            </span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 font-medium mb-1">
              <span>Fluency, Pronunciation & Coherence</span>
              <span aria-hidden="true">·</span>
              <span>Target Band {profile.targetBands.speaking.toFixed(1)}</span>
              <span aria-hidden="true">·</span>
              <span>Strict 1-Min Prep & 2-Min Turn</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-serif">
              IELTS Speaking Part 2 & Part 3 Simulator
            </h1>
          </div>
        </div>

        {/* Cue Card Selection */}
        <div className="mt-6 space-y-4">
          <label className="text-xs font-semibold text-slate-800 dark:text-slate-200 block">
            Select Speaking Topic Cue Card
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SAMPLE_SPEAKING_CUE_CARDS.map(card => (
              <button
                key={card.id}
                onClick={() => {
                  setSelectedCard(card);
                  stopTimer();
                }}
                className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                  selectedCard.id === card.id
                    ? 'border-2 border-teal-600 dark:border-teal-500 bg-teal-50/90 dark:bg-slate-800 text-teal-950 dark:text-teal-100 font-medium shadow-xs'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800/80'
                }`}
              >
                <div className="text-xs font-mono text-teal-800 dark:text-teal-300 font-bold">
                  {card.topic}
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                  {card.title}
                </div>
              </button>
            ))}
          </div>

          {/* Cue Card Content */}
          <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 mt-4 space-y-4 shadow-2xs">
            <div>
              <span className="text-xs font-mono text-teal-800 dark:text-teal-300 font-bold block mb-1">
                Candidate Task Card:
              </span>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white font-serif">
                {selectedCard.cuePrompt}
              </h2>
            </div>

            <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-750 text-xs space-y-2">
              <div className="font-bold text-slate-900 dark:text-white text-sm">You should say:</div>
              <ul className="list-disc list-inside space-y-1.5 text-slate-800 dark:text-slate-200 font-normal">
                {selectedCard.bullets.map((b, idx) => (
                  <li key={idx} className="leading-relaxed">{b}</li>
                ))}
              </ul>
              <div className="text-slate-600 dark:text-slate-300 italic pt-1">
                You will have 1 minute to prepare notes and speak for 1 to 2 minutes.
              </div>
            </div>

            {/* Official Exam Timer Section */}
            <div className="p-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-750 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="text-3xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
                  {formattedTime}
                </div>
                <div className="text-xs">
                  <div className="font-bold text-slate-900 dark:text-white capitalize text-sm">
                    {timerMode === 'idle' ? 'Ready to Start' : `${timerMode} Phase Active`}
                  </div>
                  <div className="text-slate-600 dark:text-slate-300">
                    {timerMode === 'prep' ? 'Take bullet notes on paper' : timerMode === 'speaking' ? 'Speak continuously into phone/mic' : 'Select mode below'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {timerMode === 'idle' ? (
                  <>
                    <button
                      onClick={startPrepTimer}
                      className="px-4 py-2 bg-teal-700 dark:bg-teal-600 hover:bg-teal-800 dark:hover:bg-teal-500 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                    >
                      Start 1-Min Prep
                    </button>
                    <button
                      onClick={startSpeakingTimer}
                      className="px-4 py-2 bg-teal-700 dark:bg-slate-800 hover:bg-teal-800 dark:hover:bg-slate-700 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                    >
                      Start 2-Min Speech
                    </button>
                  </>
                ) : (
                  <button
                    onClick={stopTimer}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                  >
                    Stop Timer
                  </button>
                )}
              </div>
            </div>

            {/* Band 8+ Vocabulary Arsenal */}
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 rounded-xl text-xs text-emerald-950 dark:text-emerald-100">
              <span className="font-bold text-emerald-900 dark:text-emerald-200 block mb-2">Band 8+ High-Yield Idiomatic Collocations for this topic:</span>
              <div className="flex flex-wrap gap-2">
                {selectedCard.band8KeyVocab.map((vocab, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-700 rounded-lg text-emerald-900 dark:text-emerald-200 font-semibold"
                  >
                    {vocab}
                  </span>
                ))}
              </div>
            </div>

            {/* Part 3 Abstract Follow-Up Questions */}
            <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 space-y-2">
              <span className="font-bold text-slate-900 dark:text-white text-sm block">
                Part 3 Abstract Discussion Questions (Examiner Follow-Up):
              </span>
              <ul className="list-disc list-inside space-y-1.5 text-slate-700 dark:text-slate-300">
                {selectedCard.followUpQuestions.map((q, idx) => (
                  <li key={idx} className="leading-relaxed">{q}</li>
                ))}
              </ul>
              <div className="text-slate-500 dark:text-slate-400 pt-1 text-2xs">
                Tip: In Part 3, avoid talking about yourself. Speak about society, international trends, and philosophical trade-offs.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
