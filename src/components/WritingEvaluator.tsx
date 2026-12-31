import React, { useEffect, useMemo, useState } from 'react';
import { postApi } from '../lib/api';
import { SAMPLE_WRITING_PROMPTS, WritingPrompt } from '../data/samplePrompts';
import { WritingEvaluation, StudentProfile } from '../types/ielts';
import { useWeaknessTracker } from '../hooks/useWeaknessTracker';
import { useTaskState } from '../hooks/useTaskState';
import { analyzeWriting, countWords } from '../core';
import { getWritingDraft, setWritingDraft } from '../lib/writingDraft';
import { StudentKeyPanel } from './StudentKeyPanel';

interface WritingEvaluatorProps {
  profile: StudentProfile;
}

export const WritingEvaluator: React.FC<WritingEvaluatorProps> = ({ profile }) => {
  const { logWritingEvaluation } = useWeaknessTracker();
  const { completeModuleTaskByActivity } = useTaskState();
  const [selectedPrompt, setSelectedPrompt] = useState<WritingPrompt>(
    () => SAMPLE_WRITING_PROMPTS.find(p => p.id === getWritingDraft()?.promptId) ?? SAMPLE_WRITING_PROMPTS[0]
  );
  const [isCustomPrompt, setIsCustomPrompt] = useState<boolean>(() => getWritingDraft()?.isCustomPrompt ?? false);
  const [customPromptText, setCustomPromptText] = useState<string>(() => getWritingDraft()?.customPrompt ?? '');
  const [essayText, setEssayText] = useState<string>(() => getWritingDraft()?.essay ?? '');
  const [loading, setLoading] = useState<boolean>(false);
  const [evaluation, setEvaluation] = useState<WritingEvaluation | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [evaluationSource, setEvaluationSource] = useState<'ai' | 'algorithmic' | null>(null);
  const [weaknessLoggedAlert, setWeaknessLoggedAlert] = useState<boolean>(false);
  const [taskVerifiedAlert, setTaskVerifiedAlert] = useState<boolean>(false);

  // Keep the essay when the student opens another tab of the app and comes back.
  useEffect(() => {
    setWritingDraft({ essay: essayText, promptId: selectedPrompt.id, isCustomPrompt, customPrompt: customPromptText });
  }, [essayText, selectedPrompt.id, isCustomPrompt, customPromptText]);

  // Mark today's Writing task as done, based on an essay that was really submitted.
  const completeWritingTask = () => {
    const autoCompleted = completeModuleTaskByActivity(
      'Writing',
      isCustomPrompt ? 'Custom Writing Submission' : selectedPrompt.title
    );
    if (autoCompleted) {
      setTaskVerifiedAlert(true);
      setTimeout(() => setTaskVerifiedAlert(false), 4500);
    }
  };

  const wordCount = countWords(essayText);
  const autoChecks = useMemo(() => analyzeWriting(essayText, selectedPrompt.type), [essayText, selectedPrompt.type]);
  const minRequiredWords = selectedPrompt.type === 'task1' ? 150 : 250;

  const handleEvaluate = async () => {
    if (wordCount < 40) {
      setErrorMsg('Please write at least 40 words before requesting an evaluation.');
      return;
    }
    setErrorMsg(null);
    setLoading(true);

    try {
      const data = await postApi('/api/evaluate-writing', {
          taskType: selectedPrompt.type,
          prompt: isCustomPrompt ? customPromptText : selectedPrompt.promptText,
          studentSubmission: essayText,
          targetBand: profile.targetBands.writing,
        });
      if (data.evaluation) {
        setEvaluation(data.evaluation);
        setEvaluationSource(data.source === 'ai' ? 'ai' : 'algorithmic');

        completeWritingTask();

        // Automatically analyze submission data and log weaknesses to WeaknessTracker
        logWritingEvaluation(
          data.evaluation,
          isCustomPrompt ? 'Custom Writing Task' : selectedPrompt.title
        );
        setWeaknessLoggedAlert(true);
        setTimeout(() => setWeaknessLoggedAlert(false), 4000);
      } else {
        setErrorMsg('Failed to evaluate submission. Please try again.');
      }
    } catch (err: any) {
      setErrorMsg('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12 transition-colors">
      {/* Header card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs">
        {taskVerifiedAlert && (
          <div className="mb-4 p-3.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs text-teal-950 dark:text-teal-200 flex items-center justify-between animate-in">
            <span className="font-semibold">
              ✓ Activity Verified: Today's scheduled Writing task has been automatically marked as Completed!
            </span>
            <span className="text-2xs font-mono text-teal-700 dark:text-teal-400">
              Momentum Logged
            </span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 font-medium mb-1">
              <span>The 4 public marking criteria</span>
              <span aria-hidden="true">·</span>
              <span>Target Band {profile.targetBands.writing.toFixed(1)}</span>
              <span aria-hidden="true">·</span>
              <span>Feedback is an estimate, not an official score</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-serif">
              IELTS Writing Lab & Rubric Evaluator
            </h1>
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400 font-mono">
            Min Requirement: <strong className="text-slate-900 dark:text-white">{minRequiredWords} words</strong>
          </div>
        </div>

        {/* Prompt Selector */}
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Choose Practice Prompt
            </label>
            <button
              onClick={() => setIsCustomPrompt(!isCustomPrompt)}
              className="text-xs text-teal-700 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 font-semibold cursor-pointer"
            >
              {isCustomPrompt ? '← Choose a sample prompt' : '+ Use my own prompt'}
            </button>
          </div>

          {!isCustomPrompt ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {SAMPLE_WRITING_PROMPTS.map(p => (
                <button
                  key={p.id}
                  onClick={() => setSelectedPrompt(p)}
                  className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    selectedPrompt.id === p.id
                      ? 'border-2 border-teal-600 dark:border-teal-500 bg-teal-50/90 dark:bg-slate-800 text-teal-950 dark:text-teal-100 font-medium shadow-xs'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800/80'
                  }`}
                >
                  <div className="text-xs font-mono font-bold text-teal-800 dark:text-teal-300">
                    {p.type.toUpperCase()} · {p.topic}
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white mt-1 line-clamp-2">
                    {p.title}
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <textarea
              rows={3}
              placeholder="Paste your custom IELTS Task 1 or Task 2 prompt here..."
              value={customPromptText}
              onChange={e => setCustomPromptText(e.target.value)}
              className="w-full p-3 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white bg-white dark:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
            />
          )}

          {/* Prompt Display Box */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 leading-relaxed shadow-2xs">
            <span className="font-bold text-slate-900 dark:text-white">Task prompt: </span>
            {isCustomPrompt ? customPromptText || 'Paste custom prompt above' : selectedPrompt.promptText}
          </div>

          {/* Model Outline hints */}
          {!isCustomPrompt && selectedPrompt.modelOutline && (
            <div className="p-3.5 bg-amber-50 dark:bg-slate-800 rounded-xl border border-amber-200 dark:border-amber-800/70 text-xs text-amber-950 dark:text-amber-100 shadow-2xs">
              <span className="font-bold text-amber-950 dark:text-amber-300">Recommended 4-Paragraph Outline:</span>
              <ul className="mt-1 space-y-1 list-disc list-inside text-slate-800 dark:text-slate-200">
                {selectedPrompt.modelOutline.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Essay Input Area */}
        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Your Written Response
            </label>
            <div className="text-xs font-mono">
              <span className={`font-bold ${wordCount < minRequiredWords ? 'text-amber-600 dark:text-amber-400' : 'text-teal-700 dark:text-teal-400'}`}>
                {wordCount} words
              </span>
              <span className="text-slate-500 dark:text-slate-400"> / {minRequiredWords} min</span>
            </div>
          </div>

          <textarea
            rows={12}
            value={essayText}
            onChange={e => setEssayText(e.target.value)}
            placeholder="Type or paste your complete essay here. Ensure clear paragraphs with an introduction, 2 body paragraphs, and conclusion..."
            className="w-full p-4 border border-slate-300 dark:border-slate-700 rounded-xl text-xs leading-relaxed font-sans text-slate-900 dark:text-white bg-white dark:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
          />

          {essayText.trim().length > 0 && (
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-xs space-y-2">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600 dark:text-slate-300 font-mono">
                <span>{autoChecks.paragraphs} paragraphs</span>
                <span>{autoChecks.sentences} sentences</span>
                <span>{autoChecks.averageSentenceLength} words per sentence</span>
                <span>{autoChecks.linkersUsed.length} linking words</span>
              </div>
              <ul className="list-disc pl-5 space-y-1 text-slate-800 dark:text-slate-200">
                {autoChecks.notes.map((note, i) => (
                  <li key={i}>{note}</li>
                ))}
              </ul>
              <p className="text-2xs text-slate-500 dark:text-slate-400">
                Automatic checks run on your device and only count what a program can count reliably.
              </p>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200 rounded-xl text-xs border border-rose-200 dark:border-rose-900">
              {errorMsg}
            </div>
          )}

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-2">
            <span className="text-xs text-slate-600 dark:text-slate-400">
              Evaluated against Task Response, Coherence, Lexical Resource, and Grammar.
            </span>
            <button
              onClick={handleEvaluate}
              disabled={loading || wordCount < 30}
              className="w-full sm:w-auto px-6 py-2.5 bg-teal-700 dark:bg-teal-600 hover:bg-teal-800 dark:hover:bg-teal-500 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer shadow-xs disabled:opacity-50"
            >
              {loading ? 'Checking your answer...' : 'Get feedback →'}
            </button>
          </div>
        </div>
      </div>

      {/* Evaluation Results Card */}
      {evaluation && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
          {weaknessLoggedAlert && (
            <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs text-emerald-950 dark:text-emerald-200 flex items-center justify-between animate-in">
              <span className="flex items-center gap-2">
                <span>🎯</span>
                <span><strong>Weakness Tracker Updated:</strong> Errors in Task Response and Cohesion have been logged to calibrate your future study plan.</span>
              </span>
              <span className="font-mono text-2xs text-emerald-700 dark:text-emerald-300 bg-white dark:bg-slate-800 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-700">
                Auto-Synced
              </span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Estimated Band Result</div>
              <h2 className="text-2xl font-bold font-serif text-slate-900 dark:text-white">
                Feedback by criterion
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-3.5 bg-teal-50 dark:bg-slate-800 rounded-xl text-center border border-teal-300 dark:border-teal-700 shadow-2xs">
                <div className="text-xs text-teal-900 dark:text-teal-200 font-bold">Estimated Overall</div>
                <div className="text-2xl font-bold font-mono text-teal-950 dark:text-teal-50">
                  Band {evaluation.estimatedOverallBand.toFixed(1)}
                </div>
              </div>
              <div className="p-3.5 bg-slate-50 dark:bg-slate-800 rounded-xl text-center border border-slate-200 dark:border-slate-700 shadow-2xs">
                <div className="text-xs text-slate-700 dark:text-slate-200 font-bold">Word Count</div>
                <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
                  {evaluation.wordCount}
                </div>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {evaluationSource === 'ai'
              ? 'These bands are an AI estimate to guide practice. Only a certified examiner can give an official score.'
              : 'No AI read this essay, so this is a rough estimate from length and simple patterns. Use the self-check in the Toolkit tab for a fairer picture.'}
          </p>

          {/* 4 Descriptors Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Task Response */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs space-y-2.5 shadow-2xs">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-900 dark:text-white text-sm">1. Task Achievement / Response</span>
                <span className="font-mono font-bold text-teal-800 dark:text-teal-300 bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                  Band {evaluation.criteria.taskResponse.band.toFixed(1)}
                </span>
              </div>
              <div><strong className="text-slate-900 dark:text-white">Strengths:</strong> <span className="text-slate-800 dark:text-slate-200 leading-relaxed font-normal">{evaluation.criteria.taskResponse.strengths}</span></div>
              <div><strong className="text-slate-900 dark:text-white">Weaknesses:</strong> <span className="text-slate-800 dark:text-slate-200 leading-relaxed font-normal">{evaluation.criteria.taskResponse.weaknesses}</span></div>
              {evaluation.criteria.taskResponse.advice && (
                <div className="text-slate-900 dark:text-slate-100 bg-teal-50 dark:bg-slate-850 p-3 rounded-lg border border-teal-200 dark:border-teal-700">
                  <strong className="block mb-0.5 text-teal-900 dark:text-teal-300">Suggestion:</strong>
                  {evaluation.criteria.taskResponse.advice}
                </div>
              )}
            </div>

            {/* Coherence & Cohesion */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs space-y-2.5 shadow-2xs">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-900 dark:text-white text-sm">2. Coherence and Cohesion</span>
                <span className="font-mono font-bold text-teal-800 dark:text-teal-300 bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                  Band {evaluation.criteria.coherenceCohesion.band.toFixed(1)}
                </span>
              </div>
              <div><strong className="text-slate-900 dark:text-white">Strengths:</strong> <span className="text-slate-800 dark:text-slate-200 leading-relaxed font-normal">{evaluation.criteria.coherenceCohesion.strengths}</span></div>
              <div><strong className="text-slate-900 dark:text-white">Weaknesses:</strong> <span className="text-slate-800 dark:text-slate-200 leading-relaxed font-normal">{evaluation.criteria.coherenceCohesion.weaknesses}</span></div>
              {evaluation.criteria.coherenceCohesion.advice && (
                <div className="text-slate-900 dark:text-slate-100 bg-teal-50 dark:bg-slate-850 p-3 rounded-lg border border-teal-200 dark:border-teal-700">
                  <strong className="block mb-0.5 text-teal-900 dark:text-teal-300">Suggestion:</strong>
                  {evaluation.criteria.coherenceCohesion.advice}
                </div>
              )}
            </div>

            {/* Lexical Resource */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs space-y-2.5 shadow-2xs">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-900 dark:text-white text-sm">3. Lexical Resource</span>
                <span className="font-mono font-bold text-teal-800 dark:text-teal-300 bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                  Band {evaluation.criteria.lexicalResource.band.toFixed(1)}
                </span>
              </div>
              <div><strong className="text-slate-900 dark:text-white">Strengths:</strong> <span className="text-slate-800 dark:text-slate-200 leading-relaxed font-normal">{evaluation.criteria.lexicalResource.strengths}</span></div>
              <div><strong className="text-slate-900 dark:text-white">Weaknesses:</strong> <span className="text-slate-800 dark:text-slate-200 leading-relaxed font-normal">{evaluation.criteria.lexicalResource.weaknesses}</span></div>
              {evaluation.criteria.lexicalResource.improvedCollocations && (
                <div className="text-slate-900 dark:text-slate-100 bg-emerald-50 dark:bg-slate-850 p-3 rounded-lg border border-emerald-200 dark:border-emerald-700">
                  <strong className="block mb-1 text-emerald-900 dark:text-emerald-300">Band 7+ Vocabulary Upgrades:</strong>
                  <ul className="list-disc list-inside space-y-0.5">
                    {evaluation.criteria.lexicalResource.improvedCollocations.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Grammatical Range & Accuracy */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs space-y-2.5 shadow-2xs">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-900 dark:text-white text-sm">4. Grammatical Range and Accuracy</span>
                <span className="font-mono font-bold text-teal-800 dark:text-teal-300 bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                  Band {evaluation.criteria.grammaticalRange.band.toFixed(1)}
                </span>
              </div>
              <div><strong className="text-slate-900 dark:text-white">Strengths:</strong> <span className="text-slate-800 dark:text-slate-200 leading-relaxed font-normal">{evaluation.criteria.grammaticalRange.strengths}</span></div>
              <div><strong className="text-slate-900 dark:text-white">Weaknesses:</strong> <span className="text-slate-800 dark:text-slate-200 leading-relaxed font-normal">{evaluation.criteria.grammaticalRange.weaknesses}</span></div>
              {evaluation.criteria.grammaticalRange.sampleCorrection && (
                <div className="text-slate-900 dark:text-slate-100 bg-sky-50 dark:bg-slate-850 p-3 rounded-lg border border-sky-200 dark:border-sky-700">
                  <strong className="block mb-0.5 text-sky-900 dark:text-sky-300">Advanced Syntax Rewrite:</strong>
                  {evaluation.criteria.grammaticalRange.sampleCorrection}
                </div>
              )}
            </div>
          </div>

          {/* Action Steps */}
          {evaluation.priorityNextSteps && (
            <div className="p-5 rounded-xl bg-teal-50 dark:bg-teal-950 border border-teal-200 dark:border-teal-800 text-slate-800 dark:text-slate-100 text-xs">
              <div className="font-bold text-slate-900 dark:text-white mb-2 text-sm">Priority Action Steps to Reach Your Target Band:</div>
              <ul className="space-y-1.5 list-disc list-inside text-slate-700 dark:text-slate-200">
                {evaluation.priorityNextSteps.map((step, idx) => (
                  <li key={idx} className="leading-relaxed">{step}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <StudentKeyPanel
        task={selectedPrompt.type}
        question={isCustomPrompt ? customPromptText : selectedPrompt.promptText}
        essay={essayText}
        onFeedback={completeWritingTask}
      />
    </div>
  );
};
