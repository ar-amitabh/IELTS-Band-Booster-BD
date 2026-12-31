import React, { useState } from 'react';
import { roundToOverall } from '../core';
import { StudentProfile, ModuleBands, ExamType } from '../types/ielts';
import { DIAGNOSTIC_QUESTIONS } from '../data/diagnosticQuestions';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPlanGenerated: (profile: StudentProfile) => void;
  initialProfile?: StudentProfile | null;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  onPlanGenerated,
  initialProfile,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isFirstTime, setIsFirstTime] = useState<boolean>(initialProfile ? initialProfile.isFirstTime : false);
  const [examType, setExamType] = useState<ExamType>(initialProfile ? initialProfile.examType : 'academic');
  
  // Current bands
  const [currentListening, setCurrentListening] = useState<number>(initialProfile?.currentBands.listening || 6.0);
  const [currentReading, setCurrentReading] = useState<number>(initialProfile?.currentBands.reading || 6.0);
  const [currentWriting, setCurrentWriting] = useState<number>(initialProfile?.currentBands.writing || 5.5);
  const [currentSpeaking, setCurrentSpeaking] = useState<number>(initialProfile?.currentBands.speaking || 6.0);

  // Target bands
  const [targetListening, setTargetListening] = useState<number>(initialProfile?.targetBands.listening || 7.5);
  const [targetReading, setTargetReading] = useState<number>(initialProfile?.targetBands.reading || 7.5);
  const [targetWriting, setTargetWriting] = useState<number>(initialProfile?.targetBands.writing || 7.0);
  const [targetSpeaking, setTargetSpeaking] = useState<number>(initialProfile?.targetBands.speaking || 7.0);

  // Duration & Exam Date
  const [durationPreset, setDurationPreset] = useState<number>(initialProfile?.planDurationDays || 45);
  const [customDays, setCustomDays] = useState<string>(initialProfile?.planDurationDays ? String(initialProfile.planDurationDays) : '45');
  const [isCustomDuration, setIsCustomDuration] = useState<boolean>(false);
  const [examDate, setExamDate] = useState<string>(initialProfile?.examDate || '');
  const [dailyHoursGoal, setDailyHoursGoal] = useState<number>(initialProfile?.dailyHoursGoal || 2.5);
  const [weakAreas, setWeakAreas] = useState<string[]>(initialProfile?.weakAreas || ['Writing Task 2 Cohesion', 'Reading True/False/Not Given']);

  // Diagnostic Quiz State for First-Time Takers
  const [isTakingDiagnostic, setIsTakingDiagnostic] = useState<boolean>(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizCompleted, setQuizCompleted] = useState<boolean>(false);
  const [diagnosticResultScore, setDiagnosticResultScore] = useState<number | null>(null);

  if (!isOpen) return null;

  // Overall band: mean of the four skills rounded to the nearest half band
  // (.25 rounds up to .5, .75 rounds up to the next whole band). See src/core/bands.ts.
  const calculateOverall = (l: number, r: number, w: number, s: number): number =>
    roundToOverall((l + r + w + s) / 4);

  const currentOverall = calculateOverall(currentListening, currentReading, currentWriting, currentSpeaking);
  const targetOverall = calculateOverall(targetListening, targetReading, targetWriting, targetSpeaking);

  // Duration presets required by user:
  // 5 days minimum threshold, 7 days, 15 days, 30 days, 45 days, 60 days (2 months), 90 days (3 months), 120 days (4 months maximum)
  const durationOptions = [
    { days: 5, label: '5 Days', note: 'Emergency Sprint (Min Threshold)' },
    { days: 7, label: '7 Days', note: '1-Week Intensive Crash' },
    { days: 15, label: '15 Days', note: '2-Week Rapid Gap Focus' },
    { days: 30, label: '30 Days', note: '1-Month Standard Plan' },
    { days: 45, label: '45 Days', note: 'Recommended Sweet Spot' },
    { days: 60, label: '60 Days', note: '2-Month Comprehensive' },
    { days: 90, label: '90 Days', note: '3-Month Deep Foundation' },
    { days: 120, label: '120 Days', note: '4-Month Full Mastery (Max)' },
  ];

  // Exam date change handler: sync days remaining
  const handleExamDateChange = (dateStr: string) => {
    setExamDate(dateStr);
    if (dateStr) {
      const today = new Date();
      const exam = new Date(dateStr);
      const diffTime = exam.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays >= 5 && diffDays <= 120) {
        setIsCustomDuration(true);
        setCustomDays(String(diffDays));
        setDurationPreset(diffDays);
      } else if (diffDays < 5) {
        setIsCustomDuration(true);
        setCustomDays('5');
        setDurationPreset(5);
      } else {
        setIsCustomDuration(true);
        setCustomDays('120');
        setDurationPreset(120);
      }
    }
  };

  const handleDiagnosticAnswer = (questionId: number, optionIndex: number) => {
    setQuizAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
  };

  const completeDiagnostic = () => {
    let score = 0;
    DIAGNOSTIC_QUESTIONS.forEach(q => {
      if (quizAnswers[q.id] === q.correctIndex) {
        score++;
      }
    });
    setDiagnosticResultScore(score);
    setQuizCompleted(true);

    // Estimate bands based on score
    let estimated = 5.0;
    if (score >= 7) estimated = 7.0;
    else if (score >= 5) estimated = 6.5;
    else if (score >= 3) estimated = 6.0;
    else estimated = 5.0;

    setCurrentListening(estimated);
    setCurrentReading(estimated);
    setCurrentWriting(Math.max(4.5, estimated - 0.5));
    setCurrentSpeaking(estimated);
  };

  const toggleWeakArea = (area: string) => {
    setWeakAreas(prev =>
      prev.includes(area) ? prev.filter(a => a !== area) : [...prev, area]
    );
  };

  const handleSubmitPlan = () => {
    let finalDays = isCustomDuration ? parseInt(customDays, 10) : durationPreset;
    if (isNaN(finalDays) || finalDays < 5) finalDays = 5;
    if (finalDays > 120) finalDays = 120;

    const profile: StudentProfile = {
      isFirstTime,
      examType,
      currentBands: {
        listening: currentListening,
        reading: currentReading,
        writing: currentWriting,
        speaking: currentSpeaking,
        overall: currentOverall,
      },
      targetBands: {
        listening: targetListening,
        reading: targetReading,
        writing: targetWriting,
        speaking: targetSpeaking,
        overall: targetOverall,
      },
      planDurationDays: finalDays,
      examDate,
      dailyHoursGoal,
      weakAreas,
      createdAt: new Date().toISOString(),
    };

    onPlanGenerated(profile);
    onClose();
  };

  const weakAreaPresets = [
    'Writing Task 2 Cohesion & Arguments',
    'Writing Task 1 Overview & Trends',
    'Reading True/False/Not Given Trap Questions',
    'Reading Timing & Paragraph Headings',
    'Listening Section 3 & 4 Fast Lectures',
    'Listening Spelling & Plural Endings',
    'Speaking Part 2 Long Turn Fluency',
    'Speaking Part 3 Abstract Reasoning',
    'Grammatical Accuracy & Complex Sentences',
    'Academic Collocations & Lexical Resource',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 max-w-2xl w-full max-h-[92vh] flex flex-col my-auto overflow-hidden text-slate-800 dark:text-slate-200">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/60">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white font-serif">
              {step === 1 && "Step 1 of 3: Current IELTS Level Assessment"}
              {step === 2 && "Step 2 of 3: Target Band & Module Goals"}
              {step === 3 && "Step 3 of 3: Study Duration & Daily Schedule"}
            </h2>
            <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              <span>Personalized Diagnostic</span>
              <span aria-hidden="true">·</span>
              <span>5 to 120 Days Timeline</span>
              <span aria-hidden="true">·</span>
              <span>Real-Time Adaptation</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer text-sm"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 text-slate-800 dark:text-slate-200">
          {/* STEP 1: Current Level & Profile */}
          {step === 1 && (
            <div className="space-y-6">
              {/* First time vs Previous taker */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  Test Taker Experience
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsFirstTime(false);
                      setIsTakingDiagnostic(false);
                    }}
                    className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      !isFirstTime
                        ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/50 text-indigo-950 dark:text-indigo-100 font-medium'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <div className="text-sm font-semibold">Previous Taker / Know Bands</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Input your latest or estimated module bands directly.
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsFirstTime(true)}
                    className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      isFirstTime
                        ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/50 text-indigo-950 dark:text-indigo-100 font-medium'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <div className="text-sm font-semibold">First-Time Test Taker</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Take our 3-min quick diagnostic or choose a starting baseline.
                    </div>
                  </button>
                </div>
              </div>

              {/* Exam Type */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  IELTS Module Type
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="radio"
                      name="examType"
                      value="academic"
                      checked={examType === 'academic'}
                      onChange={() => setExamType('academic')}
                      className="text-indigo-600 dark:text-indigo-300 focus:ring-indigo-500"
                    />
                    <span>Academic (University & Higher Education)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="radio"
                      name="examType"
                      value="general"
                      checked={examType === 'general'}
                      onChange={() => setExamType('general')}
                      className="text-indigo-600 dark:text-indigo-300 focus:ring-indigo-500"
                    />
                    <span>General Training (Work & Immigration)</span>
                  </label>
                </div>
              </div>

              {/* Diagnostic Test for First-Time Taker */}
              {isFirstTime && (
                <div className="p-4 rounded-lg bg-amber-50/60 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h4 className="text-sm font-semibold text-amber-950 dark:text-amber-100">
                        Quick 8-Question Diagnostic Level Check
                      </h4>
                      <p className="text-xs text-amber-800 dark:text-amber-300">
                        Test your grammar, reading inference, and academic collocations to calibrate your baseline.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsTakingDiagnostic(!isTakingDiagnostic)}
                      className="px-3 py-1.5 text-xs font-medium bg-amber-800 text-white rounded-md hover:bg-amber-900 transition-colors cursor-pointer"
                    >
                      {isTakingDiagnostic ? 'Hide Diagnostic' : quizCompleted ? 'Review Diagnostic' : 'Take Diagnostic Quiz'}
                    </button>
                  </div>

                  {quizCompleted && diagnosticResultScore !== null && (
                    <div className="mt-3 p-3 bg-white dark:bg-slate-900 rounded-md border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-100">
                      <span className="font-semibold">Diagnostic Result: </span>
                      {diagnosticResultScore} / {DIAGNOSTIC_QUESTIONS.length} correct. Estimated baseline: Band {currentOverall.toFixed(1)}. You can fine-tune module bands below.
                    </div>
                  )}

                  {isTakingDiagnostic && (
                    <div className="mt-4 pt-3 border-t border-amber-200 dark:border-amber-800 space-y-4 max-h-72 overflow-y-auto pr-1">
                      {DIAGNOSTIC_QUESTIONS.map((q, idx) => (
                        <div key={q.id} className="p-3 bg-white dark:bg-slate-900 rounded-md border border-amber-200 dark:border-amber-800 text-xs">
                          <div className="font-semibold text-slate-800 dark:text-slate-100 mb-1">
                            Q{idx + 1} ({q.module}): {q.question}
                          </div>
                          <div className="space-y-1.5 mt-2">
                            {q.options.map((opt, oIdx) => (
                              <label
                                key={oIdx}
                                className={`flex items-start gap-2 p-2 rounded cursor-pointer transition-colors ${
                                  quizAnswers[q.id] === oIdx ? 'bg-indigo-50 dark:bg-indigo-950 text-indigo-950 dark:text-indigo-100 font-medium' : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={`q-${q.id}`}
                                  checked={quizAnswers[q.id] === oIdx}
                                  onChange={() => handleDiagnosticAnswer(q.id, oIdx)}
                                  className="mt-0.5"
                                />
                                <span>{opt}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      ))}
                      {!quizCompleted && (
                        <button
                          type="button"
                          onClick={completeDiagnostic}
                          className="w-full py-2 bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold rounded-md transition-colors cursor-pointer"
                        >
                          Calculate Estimated Baseline Band
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Module Bands Input */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Current Module Bands (0.5 increments)
                  </label>
                  <div className="text-xs font-semibold text-indigo-900 dark:text-indigo-100 bg-indigo-50 dark:bg-indigo-950 px-2.5 py-1 rounded">
                    Overall Estimated: Band {currentOverall.toFixed(1)}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Listening', val: currentListening, set: setCurrentListening },
                    { label: 'Reading', val: currentReading, set: setCurrentReading },
                    { label: 'Writing', val: currentWriting, set: setCurrentWriting },
                    { label: 'Speaking', val: currentSpeaking, set: setCurrentSpeaking },
                  ].map(mod => (
                    <div key={mod.label} className="p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-center">
                      <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{mod.label}</div>
                      <div className="text-xl font-bold font-mono text-slate-900 dark:text-white my-1">
                        {mod.val.toFixed(1)}
                      </div>
                      <input
                        type="range"
                        min="3.5"
                        max="9.0"
                        step="0.5"
                        value={mod.val}
                        onChange={e => mod.set(parseFloat(e.target.value))}
                        className="w-full accent-indigo-700 cursor-pointer"
                      />
                      <div className="flex justify-between text-2xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                        <span>3.5</span>
                        <span>6.5</span>
                        <span>9.0</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Weak Modules */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  Select Your Main Friction Points / Weak Areas
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {weakAreaPresets.map(area => (
                    <button
                      key={area}
                      type="button"
                      onClick={() => toggleWeakArea(area)}
                      className={`p-2.5 rounded-md border text-left transition-colors cursor-pointer flex items-center justify-between ${
                        weakAreas.includes(area)
                          ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/70 text-indigo-950 dark:text-indigo-100 font-medium'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <span>{area}</span>
                      <span className="font-mono text-xs">{weakAreas.includes(area) ? '✓' : '+'}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Target Band & Goals */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="p-4 bg-indigo-50/50 dark:bg-indigo-950/50 rounded-lg border border-indigo-100 dark:border-indigo-800 flex items-center justify-between">
                <div>
                  <div className="text-xs text-indigo-800 dark:text-indigo-300 font-medium">Your Current Overall Band</div>
                  <div className="text-2xl font-bold font-mono text-indigo-950 dark:text-indigo-100">
                    Band {currentOverall.toFixed(1)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-indigo-800 dark:text-indigo-300 font-medium">Target Overall Band</div>
                  <div className="text-2xl font-bold font-mono text-indigo-700 dark:text-indigo-300">
                    Band {targetOverall.toFixed(1)}
                  </div>
                  <div className="text-2xs text-indigo-600 dark:text-indigo-300">
                    Gap: +{(targetOverall - currentOverall > 0 ? targetOverall - currentOverall : 0).toFixed(1)} Band
                  </div>
                </div>
              </div>

              {/* Target Bands Controls */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-3">
                  Target Band Per Module
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Listening', current: currentListening, val: targetListening, set: setTargetListening },
                    { label: 'Reading', current: currentReading, val: targetReading, set: setTargetReading },
                    { label: 'Writing', current: currentWriting, val: targetWriting, set: setTargetWriting },
                    { label: 'Speaking', current: currentSpeaking, val: targetSpeaking, set: setTargetSpeaking },
                  ].map(mod => (
                    <div key={mod.label} className="p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-center">
                      <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{mod.label}</div>
                      <div className="text-xl font-bold font-mono text-indigo-900 dark:text-indigo-100 my-1">
                        {mod.val.toFixed(1)}
                      </div>
                      <div className="text-2xs text-slate-500 dark:text-slate-400 mb-1">
                        From {mod.current.toFixed(1)} (+{Math.max(0, mod.val - mod.current).toFixed(1)})
                      </div>
                      <input
                        type="range"
                        min="5.0"
                        max="9.0"
                        step="0.5"
                        value={mod.val}
                        onChange={e => mod.set(parseFloat(e.target.value))}
                        className="w-full accent-indigo-700 cursor-pointer"
                      />
                      <div className="flex justify-between text-2xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                        <span>5.0</span>
                        <span>7.0</span>
                        <span>9.0</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Common score benchmarks */}
              <div className="p-3.5 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                <div className="font-semibold text-slate-800 dark:text-slate-100">What the bands mean:</div>
                <div className="flex justify-between">
                  <span>Band 6: competent user</span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">6.0</span>
                </div>
                <div className="flex justify-between">
                  <span>Band 7: good user</span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">7.0</span>
                </div>
                <div className="flex justify-between">
                  <span>Band 8: very good user</span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">8.0</span>
                </div>
                <div className="text-2xs text-slate-500 dark:text-slate-400">
                  Universities, employers and visa offices each set their own minimums, often per skill. Check their own website for the exact score you need.
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Duration & Schedule */}
          {step === 3 && (
            <div className="space-y-6">
              {/* Exam Date Picker (Optional sync) */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                  Exam Date (Optional: Automatically computes remaining days)
                </label>
                <input
                  type="date"
                  value={examDate}
                  onChange={e => handleExamDateChange(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-md text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Plan Duration Presets (5 days min to 120 days max) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Plan Duration (Min 5 Days · Max 4 Months)
                  </label>
                  <span className="text-xs text-indigo-900 dark:text-indigo-100 font-semibold font-mono">
                    {isCustomDuration ? `${customDays} Days Custom` : `${durationPreset} Days Selected`}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                  {durationOptions.map(opt => (
                    <button
                      key={opt.days}
                      type="button"
                      onClick={() => {
                        setIsCustomDuration(false);
                        setDurationPreset(opt.days);
                      }}
                      className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                        !isCustomDuration && durationPreset === opt.days
                          ? 'border-indigo-600 bg-indigo-50/60 dark:bg-indigo-950/60 text-indigo-950 dark:text-indigo-100 font-medium'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <div className="text-xs font-bold">{opt.label}</div>
                      <div className="text-2xs text-slate-500 dark:text-slate-400 leading-snug mt-0.5">{opt.note}</div>
                    </button>
                  ))}
                </div>

                {/* Custom Days Input */}
                <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg">
                  <input
                    type="checkbox"
                    id="customDaysCheck"
                    checked={isCustomDuration}
                    onChange={e => setIsCustomDuration(e.target.checked)}
                    className="h-4 w-4 text-indigo-600 dark:text-indigo-300 rounded cursor-pointer"
                  />
                  <label htmlFor="customDaysCheck" className="text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
                    Set Custom Days (5 to 120):
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="120"
                    value={customDays}
                    disabled={!isCustomDuration}
                    onChange={e => setCustomDays(e.target.value)}
                    className="w-24 px-2 py-1 border border-slate-300 dark:border-slate-600 rounded text-xs font-mono text-slate-900 dark:text-white disabled:opacity-50"
                  />
                  <span className="text-xs text-slate-500 dark:text-slate-400">days</span>
                </div>
              </div>

              {/* Daily study commitment */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Target Daily Commitment
                  </label>
                  <span className="text-xs font-mono font-semibold text-slate-800 dark:text-slate-100">
                    {dailyHoursGoal} Hours / Day
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[1.5, 2.5, 3.5, 5.0].map(hrs => (
                    <button
                      key={hrs}
                      type="button"
                      onClick={() => setDailyHoursGoal(hrs)}
                      className={`py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        dailyHoursGoal === hrs
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950 text-indigo-950 dark:text-indigo-100 font-bold'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {hrs}h {hrs >= 4 ? '(Intensive)' : hrs >= 2.5 ? '(Recommended)' : '(Moderate)'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((step - 1) as 1 | 2)}
              className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((step + 1) as 2 | 3)}
              className="px-5 py-2.5 text-xs font-semibold text-white bg-teal-700 dark:bg-teal-600 hover:bg-teal-800 dark:hover:bg-teal-500 rounded-xl transition-colors cursor-pointer"
            >
              Continue to {step === 1 ? 'Target Bands' : 'Study Schedule'} →
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmitPlan}
              className="px-5 py-2.5 text-xs font-semibold text-white bg-teal-700 dark:bg-teal-600 hover:bg-teal-800 dark:hover:bg-teal-500 rounded-xl transition-colors cursor-pointer shadow-xs"
            >
              Generate AI Personalized Study Plan
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
