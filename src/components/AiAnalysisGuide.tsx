import React from 'react';

export const AiAnalysisGuide: React.FC = () => {
  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12 transition-colors">
      {/* Overview Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs">
        <div className="pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-600 dark:text-slate-400 font-medium mb-1">
            <span>Pedagogical & Technical Analysis</span>
            <span aria-hidden="true">·</span>
            <span>Comparative Assessment</span>
            <span aria-hidden="true">·</span>
            <span>AI Studio Integration</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white font-serif">
            Which Feature is the Best Fit for an AI-Powered Tool, and Why?
          </h1>
          <p className="text-sm text-slate-700 dark:text-slate-300 mt-2 leading-relaxed">
            When preparing for IELTS, students typically balance multiple challenges: diagnosing current bands, generating macro timelines (5 to 120 days), and adhering to unpredictable daily schedules. Here is the rigorous evaluation of where AI delivers transformational value versus where rules suffice.
          </p>
        </div>

        {/* Feature Comparison Grid */}
        <div className="mt-8 space-y-6">
          {/* Feature 1: Daily Dynamic Availability Rescheduling */}
          <div className="p-6 rounded-2xl border border-teal-200 dark:border-teal-800 bg-teal-50/50 dark:bg-teal-950/30 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-lg bg-teal-700 text-white text-xs font-mono font-bold">
                  RANK #1 · PEAK AI FIT
                </span>
                <h2 className="text-base font-bold text-teal-950 dark:text-teal-100 font-serif">
                  1. Dynamic Daily Schedule Adaptation ("When are you available today?")
                </h2>
              </div>
              <span className="text-xs font-mono font-bold text-teal-850 dark:text-teal-300">9.8 / 10 AI Value</span>
            </div>

            <div className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed space-y-2">
              <p>
                <strong>Why it is the single best fit:</strong> The #1 reason IELTS candidates fail study plans is <em>schedule fragility</em>. Traditional PDF roadmaps assume a robotic 2.5 hours every day. In reality, a student has 45 minutes on Wednesday night, 20 minutes before work, and 4 hours on Sunday.
              </p>
              <p>
                A static system breaks completely when the schedule slips. An AI-powered scheduler recalculates high-yield, micro-segmented practice sessions into the user's exact available time blocks today (e.g., "I have 45 mins this evening" → prioritize 1 Task 1 timed analysis + 15 min weak vocab drill instead of failing a 3-hour full mock). It acts as an empathetic personal coach that prevents drop-out.
              </p>
              <div className="p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-teal-200 dark:border-teal-800 text-teal-950 dark:text-teal-200">
                <strong>Core Strength:</strong> High contextual reasoning, non-linear prioritization, and real-time cognitive workload balancing.
              </div>
            </div>
          </div>

          {/* Feature 2: Writing & Speaking Qualitative Evaluation */}
          <div className="p-6 rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/30 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-xs font-mono font-bold">
                  RANK #2 · EXTREME AI FIT
                </span>
                <h2 className="text-base font-bold text-emerald-950 dark:text-emerald-100 font-serif">
                  2. Writing & Speaking Qualitative Rubric Evaluation
                </h2>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-800 dark:text-emerald-300">9.6 / 10 AI Value</span>
            </div>

            <div className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed space-y-2">
              <p>
                <strong>Why it is essential:</strong> Reading and Listening have objective answer keys (A, B, C or single-word answers). Writing (Task 1 & Task 2) and Speaking have <em>infinite open-ended permutations</em>.
              </p>
              <p>
                Self-study students constantly stall at Band 5.5 to 6.0 because they cannot objectively score their own Task Response, Coherence & Cohesion, Lexical Resource, or Grammatical Range. Generative AI (specifically Gemini 3.8 Flash) excels at reading natural essays, pinpointing missing overviews, flagging repetitive cohesive devices, and providing Band 8+ academic rewrites in seconds.
              </p>
              <div className="p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200">
                <strong>Core Strength:</strong> Semantic language comprehension, rubric alignment, and customized error correction.
              </div>
            </div>
          </div>

          {/* Feature 3: Macro Study Plan Generation */}
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-800/80 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 dark:bg-slate-700 text-white text-xs font-mono font-bold">
                  RANK #3 · HYBRID FIT
                </span>
                <h2 className="text-base font-bold text-slate-900 dark:text-white font-serif">
                  3. Macro Roadmap Generation (5 Days to 4 Months)
                </h2>
              </div>
              <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">8.0 / 10 AI Value</span>
            </div>

            <div className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed space-y-2">
              <p>
                <strong>Why hybrid architecture is optimal:</strong> Basic timeline division (e.g. Phase 1 Foundations, Phase 2 Drills, Phase 3 Mocks) can be computed mathematically. However, AI adds tremendous value by analyzing the <em>band delta</em> (e.g. jumping from Writing 5.5 to 7.0 requires a completely different tactical strategy than jumping from Reading 6.5 to 7.5).
              </p>
              <p>
                In our architecture, we combine rigorous algorithmic constraints (minimum 5 days threshold, maximum 120 days) with AI qualitative strategy generation for the best of both worlds: zero hallucination + bespoke pedagogical depth.
              </p>
            </div>
          </div>

          {/* Feature 4: Initial Level Diagnostic Check */}
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-800/80 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 dark:bg-slate-700 text-white text-xs font-mono font-bold">
                  RANK #4 · RULE-LEANING
                </span>
                <h2 className="text-base font-bold text-slate-900 dark:text-white font-serif">
                  4. Current Level Diagnostic Check
                </h2>
              </div>
              <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">7.2 / 10 AI Value</span>
            </div>

            <div className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed space-y-2">
              <p>
                <strong>Evaluation:</strong> For students who already know their bands (previous test takers), numerical inputs with official IELTS rounding formulas (mean rounded to nearest 0.5) are purely deterministic.
              </p>
              <p>
                For first-time test takers, AI shines when analyzing a sample diagnostic paragraph or speech recording, while standardized multiple-choice items provide deterministic calibration.
              </p>
            </div>
          </div>
        </div>

        {/* Executive Summary Callout */}
        <div className="mt-8 p-5 rounded-2xl bg-teal-50 dark:bg-teal-950 border border-teal-200 dark:border-teal-800 text-slate-800 dark:text-slate-100 text-xs leading-relaxed space-y-2">
          <div className="font-bold text-slate-900 dark:text-white text-sm font-serif">
            Executive Summary for the IELTS Student:
          </div>
          <p className="text-slate-700 dark:text-slate-200">
            <strong>The best fit for an AI-powered tool is the Daily Schedule Dynamic Adaptation coupled with the Writing/Speaking Rubric Evaluator.</strong>
          </p>
          <p className="text-slate-700 dark:text-slate-200">
            A static study guide cannot know if you woke up with a headache, worked late, or only have 40 minutes on a train. By asking <em>"when are you available today?"</em>, AI dynamically matches your available energy with high-ROI micro-drills that keep you on track to your target band without ever giving up.
          </p>
        </div>
      </div>
    </div>
  );
};
