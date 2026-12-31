import React, { useState } from 'react';
import { Sparkles, CheckCircle2, ArrowRight, Volume2, Mic, RotateCcw, Heart } from 'lucide-react';

interface TenMinuteMinimumMissionProps {
  onComplete: () => void;
  onExit: () => void;
}

interface VocabQuestion {
  id: number;
  word: string;
  pronunciation: string;
  contextSentence: string;
  options: string[];
  correctIndex: number;
  examinerTip: string;
}

const FIVE_VOCAB_QUESTIONS: VocabQuestion[] = [
  {
    id: 1,
    word: 'Precipitate',
    pronunciation: '/prɪˈsɪp.ɪ.teɪt/',
    contextSentence: 'The sudden surge in automated technology may ________ structural shifts in employment patterns.',
    options: ['hinder slowly', 'trigger or accelerate', 'postpone indefinitely', 'eliminate entirely'],
    correctIndex: 1,
    examinerTip: 'Band 8+ verb for Writing Task 2 cause-and-effect body paragraphs instead of basic "causes".',
  },
  {
    id: 2,
    word: 'Substantiate',
    pronunciation: '/səbˈstæn.ʃi.eɪt/',
    contextSentence: 'Candidates who fail to ________ their claims with concrete examples will score Band 5 for Task Response.',
    options: ['elaborate with evidence', 'summarize briefly', 'contradict openly', 'copy verbatim'],
    correctIndex: 0,
    examinerTip: 'Examiners look for empirical evidence. "Substantiate" accurately defines supporting main ideas.',
  },
  {
    id: 3,
    word: 'Infallible',
    pronunciation: '/ɪnˈfæl.ə.bəl/',
    contextSentence: 'Algorithmic grading models are not ________; occasional perceptual errors still necessitate human moderation.',
    options: ['inexpensive', 'flawless / incapable of error', 'comprehensible', 'temporary'],
    correctIndex: 1,
    examinerTip: 'Academic adjective ideal for discussing technology, medical diagnostics, or legal precedents.',
  },
  {
    id: 4,
    word: 'Disparity',
    pronunciation: '/dɪˈspær.ə.ti/',
    contextSentence: 'The data indicates a widening economic ________ between metropolitan zones and regional provinces.',
    options: ['equality', 'great difference / inequality', 'collaboration', 'similarity'],
    correctIndex: 1,
    examinerTip: 'Essential for Writing Task 1 comparing bar charts, gap years, or income strata.',
  },
  {
    id: 5,
    word: 'Pragmatic',
    pronunciation: '/præɡˈmæt.ɪk/',
    contextSentence: 'Rather than pursuing ideological panaceas, policymakers must adopt a more ________ approach to urban transit.',
    options: ['theoretical', 'practical and realistic', 'emotional', 'reckless'],
    correctIndex: 1,
    examinerTip: 'High-scoring conclusion adjective to describe realistic solutions for social or environmental issues.',
  },
];

export const TenMinuteMinimumMission: React.FC<TenMinuteMinimumMissionProps> = ({
  onComplete,
  onExit,
}) => {
  const [step, setStep] = useState<'vocab' | 'speaking' | 'completed'>('vocab');
  const [vocabIndex, setVocabIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showAnswerFeedback, setShowAnswerFeedback] = useState<boolean>(false);
  
  // Speaking prompt state
  const [isSpeakingRecording, setIsSpeakingRecording] = useState<boolean>(false);
  const [speakingSeconds, setSpeakingSeconds] = useState<number>(60);
  const [speakingDone, setSpeakingDone] = useState<boolean>(false);

  const currentQ = FIVE_VOCAB_QUESTIONS[vocabIndex];
  const selectedOption = selectedAnswers[currentQ.id];
  const isCorrect = selectedOption === currentQ.correctIndex;

  const handleSelectOption = (idx: number) => {
    if (showAnswerFeedback) return;
    setSelectedAnswers(prev => ({ ...prev, [currentQ.id]: idx }));
    setShowAnswerFeedback(true);
  };

  const handleNextVocab = () => {
    setShowAnswerFeedback(false);
    if (vocabIndex < FIVE_VOCAB_QUESTIONS.length - 1) {
      setVocabIndex(prev => prev + 1);
    } else {
      setStep('speaking');
    }
  };

  // 60-sec Speaking Timer
  const handleStartSpeakingTimer = () => {
    setIsSpeakingRecording(true);
    setSpeakingSeconds(60);
    const interval = setInterval(() => {
      setSpeakingSeconds(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsSpeakingRecording(false);
          setSpeakingDone(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleFinishMission = () => {
    setStep('completed');
    onComplete();
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-teal-200 dark:border-teal-800/80 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6 transition-all">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold text-sm">
            🌿
          </div>
          <div>
            <div className="text-xs font-semibold text-teal-700 dark:text-teal-400 font-mono">
              Recovery Mode · 10-Minute Minimum Mission
            </div>
            <h3 className="text-base font-bold font-serif text-slate-900 dark:text-white">
              Habit-Preserving Micro Session
            </h3>
          </div>
        </div>

        <button
          onClick={onExit}
          className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
        >
          Return to Full Plan
        </button>
      </div>

      {/* Part 1: 5 Rapid Vocabulary Questions */}
      {step === 'vocab' && (
        <div className="space-y-5 animate-in">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono">
            <span>Question {vocabIndex + 1} of 5 · Academic Collocations</span>
            <span className="text-teal-600 dark:text-teal-400 font-bold">~4 Minutes Total</span>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-slate-900 dark:text-white font-serif">
                {currentQ.word}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                {currentQ.pronunciation}
              </span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 italic leading-relaxed">
              "{currentQ.contextSentence}"
            </p>
          </div>

          {/* 4 Choices */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {currentQ.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isRight = idx === currentQ.correctIndex;
              let style = 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-800 dark:text-slate-200';

              if (showAnswerFeedback) {
                if (isRight) {
                  style = 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-200 font-semibold';
                } else if (isSelected) {
                  style = 'border-rose-400 bg-rose-50/70 dark:bg-rose-950/40 text-rose-950 dark:text-rose-200';
                } else {
                  style = 'opacity-40 border-slate-200 dark:border-slate-800';
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(idx)}
                  className={`p-3 rounded-xl border text-left text-xs transition-colors cursor-pointer flex items-center justify-between ${style}`}
                >
                  <span>{opt}</span>
                  {showAnswerFeedback && isRight && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Feedback & Next Button */}
          {showAnswerFeedback && (
            <div className="p-3.5 rounded-xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs text-teal-950 dark:text-teal-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in">
              <div className="space-y-0.5">
                <span className="font-bold block">
                  {isCorrect ? '✓ Spot on!' : '💡 Tip for exam day:'}
                </span>
                <span className="text-2xs text-teal-800/90 dark:text-teal-300/90">
                  {currentQ.examinerTip}
                </span>
              </div>

              <button
                onClick={handleNextVocab}
                className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-xs font-semibold shrink-0 cursor-pointer transition-colors shadow-xs"
              >
                {vocabIndex < 4 ? 'Next Word →' : 'Proceed to Speaking Cue →'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Part 2: 1 Quick Speaking Response */}
      {step === 'speaking' && (
        <div className="space-y-5 animate-in">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono">
            <span>Task 2 of 2 · 60-Second Speaking Flow</span>
            <span className="text-teal-600 dark:text-teal-400 font-bold">~5 Minutes Total</span>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 space-y-2">
            <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
              Today's Quick Reflection Cue:
            </span>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white font-serif">
              "Describe a minor daily habit or piece of advice that has positively influenced your productivity or mindset."
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Focus strictly on <strong>unbroken fluency</strong>. Avoid stalling or translating in your head; keep your speech flowing naturally for 60 seconds.
            </p>
          </div>

          {/* Speaking Action Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/80">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center font-mono font-bold text-sm ${
                  isSpeakingRecording
                    ? 'bg-rose-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {speakingSeconds}s
              </div>
              <div>
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {isSpeakingRecording ? 'Recording active · Speak continuously' : speakingDone ? 'Done! Well practiced' : 'Ready to speak aloud?'}
                </div>
                <div className="text-2xs text-slate-500 dark:text-slate-400">
                  {isSpeakingRecording ? 'Keep going without pausing' : 'Hit start when you are set'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {!isSpeakingRecording && !speakingDone && (
                <button
                  onClick={handleStartSpeakingTimer}
                  className="px-4 py-2 bg-teal-700 dark:bg-teal-600 hover:bg-teal-800 dark:hover:bg-teal-500 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>Start 60s Flow</span>
                </button>
              )}

              {(isSpeakingRecording || speakingDone) && (
                <button
                  onClick={handleFinishMission}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Complete Minimum Mission</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Part 3: Gentle Completion Celebration */}
      {step === 'completed' && (
        <div className="text-center py-6 space-y-4 animate-in">
          <div className="w-14 h-14 mx-auto rounded-full bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 flex items-center justify-center text-2xl">
            🌿
          </div>
          <div className="space-y-1">
            <h4 className="text-lg font-bold font-serif text-slate-900 dark:text-white">
              Minimum Mission Accomplished!
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-sm mx-auto leading-relaxed">
              You kept your IELTS cognitive connection alive today. Even 10 minutes of active collocations and fluency protects your momentum and builds habit resilience.
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={onExit}
              className="px-6 py-2.5 bg-teal-700 dark:bg-teal-600 hover:bg-teal-800 dark:hover:bg-teal-500 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer shadow-xs"
            >
              Back to Home Mission
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
