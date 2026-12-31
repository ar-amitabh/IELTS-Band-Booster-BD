/**
 * Rule-based answers used when no AI is available: on a server without a
 * GEMINI_API_KEY, or in the browser when the app runs as a static site (for
 * example the GitHub Pages demo). Same shapes as the AI responses.
 *
 * Pure functions with no external dependencies, shared by server.ts and the browser.
 */

import { analyzeWriting, MIN_WORDS } from './textChecks.ts';

/* eslint-disable @typescript-eslint/no-explicit-any */

export function ruleBasedPlan(data: any) {
  const { durationDays, currentBands, targetBands, examType } = data;
  const currentOverall = currentBands?.overall || 5.5;
  const targetOverall = targetBands?.overall || 7.0;
  const gap = Math.max(0, targetOverall - currentOverall);

  // Compute module weightings based on gaps
  const lGap = Math.max(0, (targetBands?.listening || 7.0) - (currentBands?.listening || currentOverall));
  const rGap = Math.max(0, (targetBands?.reading || 7.0) - (currentBands?.reading || currentOverall));
  const wGap = Math.max(0, (targetBands?.writing || 7.0) - (currentBands?.writing || currentOverall));
  const sGap = Math.max(0, (targetBands?.speaking || 7.0) - (currentBands?.speaking || currentOverall));

  const totalGap = lGap + rGap + wGap + sGap || 1;
  const moduleWeights = {
    listening: Math.round(15 + (lGap / totalGap) * 35),
    reading: Math.round(15 + (rGap / totalGap) * 35),
    writing: Math.round(20 + (wGap / totalGap) * 40),
    speaking: Math.round(15 + (sGap / totalGap) * 35),
  };

  // Adjust to sum to 100
  const sumWeights = moduleWeights.listening + moduleWeights.reading + moduleWeights.writing + moduleWeights.speaking;
  moduleWeights.writing += (100 - sumWeights);

  let phaseCount = 3;
  if (durationDays >= 30) phaseCount = 4;
  if (durationDays <= 7) phaseCount = 2;

  const phases: any[] = [];
  if (phaseCount === 2) {
    phases.push({
      phaseNumber: 1,
      title: "High-Yield Strategy & Question Type Mastery",
      daysRange: `Day 1 - Day ${Math.floor(durationDays / 2)}`,
      focus: "Prioritize highest-weight modules (Writing Task 2 structure & Reading T/F/NG)",
      weeklyHours: 18,
      keyMilestones: [
        "Master standard 4-paragraph argumentative essay template",
        "Practice Section 3 & 4 Audio signpost detection",
        "Complete 3 timed reading passages with vocabulary error log"
      ]
    });
    phases.push({
      phaseNumber: 2,
      title: "Sprint Exam Simulation & Speed Calibration",
      daysRange: `Day ${Math.floor(durationDays / 2) + 1} - Day ${durationDays}`,
      focus: "Strict timed conditions, stamina building, and Part 2 Speaking fluency",
      weeklyHours: 20,
      keyMilestones: [
        "Take 2 full-length simulated mock tests under exam conditions",
        "Review cue-card 1-minute prep strategies for Speaking Part 2",
        "Final checklist of task requirements and time-management limits"
      ]
    });
  } else if (phaseCount === 3) {
    const p1End = Math.floor(durationDays * 0.35);
    const p2End = Math.floor(durationDays * 0.75);
    phases.push({
      phaseNumber: 1,
      title: "Diagnostic Gap Analysis & Question Formats",
      daysRange: `Day 1 - Day ${p1End}`,
      focus: "Identify recurring question tripwires (Headings, Diagram labels, Multiple choice)",
      weeklyHours: 15,
      keyMilestones: [
        "Baseline timed evaluation for all 4 modules",
        "Writing Task 1 chart/graph overview paragraph formula",
        "Top 200 Academic Collocations mastery list"
      ]
    });
    phases.push({
      phaseNumber: 2,
      title: "Targeted Module Intensive & Error Remediation",
      daysRange: `Day ${p1End + 1} - Day ${p2End}`,
      focus: "Elevating Grammatical Range & Coherence in Writing and Speaking",
      weeklyHours: 16,
      keyMilestones: [
        "Draft and review 6 Task 2 essays with band 7+ linking devices",
        "Listening distractors and negative keyword drill",
        "Record and critique 4 Speaking Part 2 long-turns"
      ]
    });
    phases.push({
      phaseNumber: 3,
      title: "Full Mock Testing & Exam Day Conditioning",
      daysRange: `Day ${p2End + 1} - Day ${durationDays}`,
      focus: "Endurance, cognitive pacing, and error elimination",
      weeklyHours: 18,
      keyMilestones: [
        "3 authentic full Cambridge mock tests with strict scoring",
        "Refine time allocation: 20 min Task 1 / 40 min Task 2",
        "Final mental readiness & test-center briefing"
      ]
    });
  } else {
    // 4 phases for 30+ days
    const p1 = Math.floor(durationDays * 0.25);
    const p2 = Math.floor(durationDays * 0.5);
    const p3 = Math.floor(durationDays * 0.8);
    phases.push({
      phaseNumber: 1,
      title: "Foundations & Diagnostic Benchmarking",
      daysRange: `Day 1 - Day ${p1}`,
      focus: "Band descriptors deep-dive, vocabulary expansion, and question breakdown",
      weeklyHours: 14,
      keyMilestones: [
        "Complete official diagnostic benchmark test",
        "Categorize vocabulary lists by frequent topics (Environment, Tech, Education, Society)",
        "Master skimming, scanning, and close-reading strategies"
      ]
    });
    phases.push({
      phaseNumber: 2,
      title: "Core Skill Building & Writing Structural Fluency",
      daysRange: `Day ${p1 + 1} - Day ${p2}`,
      focus: "Transforming 5.5/6.0 patterns into 7.0+ complex structures and cohesion",
      weeklyHours: 15,
      keyMilestones: [
        "Master all Task 1 types (Graphs, Processes, Maps)",
        "Write 8 complete Task 2 essays with high-tier topic sentences",
        "Targeted pronunciation and intonation drills for Speaking Part 3"
      ]
    });
    phases.push({
      phaseNumber: 3,
      title: "Timed Sectionals & Weakness Remediation",
      daysRange: `Day ${p2 + 1} - Day ${p3}`,
      focus: "Sectional speed drills and eliminating recurring mistake patterns",
      weeklyHours: 16,
      keyMilestones: [
        "Listening Section 3 & 4 rapid note-taking drills",
        "Reading 55-minute threshold benchmark (save 5 mins for review)",
        "Daily speaking voice-notes evaluated for lexical resource"
      ]
    });
    phases.push({
      phaseNumber: 4,
      title: "Full-Length Mocks & Peak Performance Tuning",
      daysRange: `Day ${p3 + 1} - Day ${durationDays}`,
      focus: "Real-exam endurance, psychological confidence, and final band stabilization",
      weeklyHours: 18,
      keyMilestones: [
        "Complete 4 full official Cambridge papers in 1 continuous sitting",
        "Consolidate 'Personal Error Blacklist' (articles, spelling, plural endings)",
        "Taper study load 48h before exam for cognitive freshness"
      ]
    });
  }

  const feasibilityVerdict = durationDays < 10 && gap >= 1.5
    ? "Aggressive Sprint: A jump of " + gap.toFixed(1) + " bands in " + durationDays + " days requires ultra-focused test mechanics and 4+ hours daily."
    : durationDays < 20 && gap >= 1.0
    ? "Intensive Challenge: A " + gap.toFixed(1) + " band increase in " + durationDays + " days is achievable with strict error logging and daily writing/speaking reps."
    : "Realistic & Well-Paced: " + durationDays + " days offers an optimal trajectory to build deep linguistic habits and hit Band " + targetOverall.toFixed(1) + ".";

  return {
    overview: {
      planName: `${durationDays}-Day IELTS ${examType === 'general' ? 'General Training' : 'Academic'} Roadmap`,
      durationDays,
      currentOverall,
      targetOverall,
      gap,
      feasibilityVerdict,
      moduleWeights,
      recommendedDailyHours: durationDays <= 15 ? 3.5 : 2.5,
    },
    phases,
    strategicAdvice: [
      "Task 2 counts twice as much as Task 1 in your Writing score, so never steal time from Task 2 to finish Task 1.",
      "In Reading, a common True/False/Not Given mistake is confusing 'False' (contradicted) with 'Not Given' (not mentioned).",
      "For Speaking, fluency and willingness to speak at length trump complex rare words used awkwardly.",
      "Maintain a 1-page 'Mistake Bank' for Listening spelling traps (e.g., double consonants: accommodate, embarrass)."
    ]
  };
}

export interface ScheduleInput {
  dayNumber?: number;
  availableMinutesToday?: number;
}

export function clampMinutes(minutes: unknown): number {
  return Math.max(20, Math.min(480, Number(minutes) || 90));
}

export function ruleBasedSchedule(input: ScheduleInput) {
  const dayNumber = input.dayNumber ?? 1;
  const validatedMinutes = clampMinutes(input.availableMinutesToday);
  // Rule-based schedule breakdown
  const tasks: any[] = [];
  if (validatedMinutes <= 45) {
    tasks.push({
      id: 'task-1',
      title: 'High-Yield Timed Writing Drill (Task 1 or Task 2 Intro)',
      module: 'Writing',
      durationMinutes: Math.floor(validatedMinutes * 0.65),
      type: 'timed_practice',
      instructions: 'Write 1 complete Task 2 Introduction and 1 Body Paragraph addressing both sides of a prompt.',
      materials: 'Cambridge IELTS 16-18 prompt or official IELTS writing paper'
    });
    tasks.push({
      id: 'task-2',
      title: 'Vocabulary & Band 7+ Collocations Review',
      module: 'Vocabulary',
      durationMinutes: Math.floor(validatedMinutes * 0.35),
      type: 'active_drill',
      instructions: 'Review 15 academic collocations related to Society/Technology with sample sentences.',
      materials: 'Academic Word List (AWL) Sublist 3'
    });
  } else if (validatedMinutes <= 90) {
    tasks.push({
      id: 'task-1',
      title: 'Reading Passage 2 Timed Execution (Skimming & Scanning)',
      module: 'Reading',
      durationMinutes: Math.round(validatedMinutes * 0.35),
      type: 'timed_practice',
      instructions: 'Complete a full Passage 2 (13 questions) under strict 20-minute timer. Spend 10 minutes reviewing every error.',
      materials: 'Cambridge IELTS Academic Reading Test'
    });
    tasks.push({
      id: 'task-2',
      title: 'Writing Task 2 Cohesion & Complex Sentences Draft',
      module: 'Writing',
      durationMinutes: Math.round(validatedMinutes * 0.45),
      type: 'active_drill',
      instructions: 'Outline and draft a 250+ word essay focusing on clear topic sentences and subordinate clauses (although, whereas, in spite of).',
      materials: 'IELTS Band 7+ Writing Rubric & Timer'
    });
    tasks.push({
      id: 'task-3',
      title: 'Speaking Part 2 One-Minute Bullet Prep & Voice Record',
      module: 'Speaking',
      durationMinutes: validatedMinutes - Math.round(validatedMinutes * 0.35) - Math.round(validatedMinutes * 0.45),
      type: 'active_drill',
      instructions: 'Pick a cue card, prepare for exactly 60 seconds, record yourself speaking for 2 minutes without stopping.',
      materials: 'Phone Voice Recorder + Recent IELTS Speaking Cue Cards'
    });
  } else {
    tasks.push({
      id: 'task-1',
      title: 'Full Sectional Mock: Listening Sections 1-4',
      module: 'Listening',
      durationMinutes: Math.round(validatedMinutes * 0.25),
      type: 'timed_practice',
      instructions: 'Listen to the full audio without pausing. Transfer answers within 10 minutes and log spelling errors.',
      materials: 'Cambridge IELTS Audio Track 4'
    });
    tasks.push({
      id: 'task-2',
      title: 'Full 60-Minute Reading Speed & Accuracy Drill',
      module: 'Reading',
      durationMinutes: Math.round(validatedMinutes * 0.3),
      type: 'timed_practice',
      instructions: 'Aim for 40 questions across Passages 1-3. Mark difficult questions and return later.',
      materials: 'Cambridge Academic Test Paper'
    });
    tasks.push({
      id: 'task-3',
      title: 'Writing Task 2 Full 40-Minute Essay & Self-Audit',
      module: 'Writing',
      durationMinutes: Math.round(validatedMinutes * 0.3),
      type: 'timed_practice',
      instructions: 'Complete a 280-word essay under timed conditions. Audit for paragraphs, linking devices, and variety.',
      materials: 'Official IELTS Writing Answer Sheet'
    });
    tasks.push({
      id: 'task-4',
      title: 'Speaking Fluency Simulation & Idiomatic Phrasing',
      module: 'Speaking',
      durationMinutes: validatedMinutes - Math.round(validatedMinutes * 0.25) - 2 * Math.round(validatedMinutes * 0.3),
      type: 'active_drill',
      instructions: 'Answer 5 Part 3 abstract questions. Focus on hedging (it is widely assumed that, one could argue).',
      materials: 'Speaking Part 3 Topic List'
    });
  }

  return {
    greeting: `Ready for Day ${dayNumber}! You have ${validatedMinutes} minutes scheduled for today.`,
    totalMinutes: validatedMinutes,
    tasks,
    proTip: "Tip: For Reading True/False/Not Given, never use outside knowledge. Judge strictly by what is stated on the page."
  };
}

export interface WritingInput {
  taskType?: string;
  studentSubmission?: string;
}

export function ruleBasedWritingEvaluation(input: WritingInput) {
  const taskType = input.taskType;
  const studentSubmission = input.studentSubmission ?? '';
  // No AI available: report only what can be counted reliably and give a
  // deliberately rough, conservative estimate. The UI labels it as such.
  const task = taskType === 'task1' ? 'task1' : 'task2';
  const checks = analyzeWriting(String(studentSubmission), task);
  const minWords = MIN_WORDS[task];
  let estimatedBand = 6.0;
  if (checks.words < minWords * 0.6) estimatedBand = 5.0;
  else if (checks.words < minWords) estimatedBand = 5.5;
  if (checks.paragraphs < (task === 'task2' ? 4 : 3)) estimatedBand = Math.max(4.5, estimatedBand - 0.5);
  const lengthNote = checks.notes.find((n) => n.includes('words')) || `Length is fine (${checks.words} words).`;
  const structureNote = checks.notes.find((n) => n.includes('paragraph')) || `${checks.paragraphs} paragraphs, ${checks.sentences} sentences.`;
  const repetitionNote = checks.overusedWords.length
    ? `Repeated words: ${checks.overusedWords.map((w) => w.word).join(', ')}.`
    : 'No heavy word repetition found.';
  const sentenceNote = checks.notes.find((n) => n.includes('sentence')) || `Average sentence length ${checks.averageSentenceLength} words.`;
  const unknown = 'Needs a human or AI reader to judge.';

  return {
    estimatedOverallBand: estimatedBand,
    wordCount: checks.words,
    criteria: {
      taskResponse: {
        band: estimatedBand,
        strengths: lengthNote,
        weaknesses: unknown,
        advice: 'Check you answered every part of the question and explained each idea with an example.',
      },
      coherenceCohesion: {
        band: estimatedBand,
        strengths: structureNote,
        weaknesses: checks.linkersUsed.length < 3 ? 'Few linking words found.' : `Linking words used: ${checks.linkersUsed.slice(0, 6).join(', ')}.`,
        advice: 'Give each body paragraph one clear central idea.',
      },
      lexicalResource: {
        band: estimatedBand,
        strengths: repetitionNote,
        weaknesses: unknown,
        improvedCollocations: [],
      },
      grammaticalRange: {
        band: estimatedBand,
        strengths: sentenceNote,
        weaknesses: unknown,
        sampleCorrection: 'Set GEMINI_API_KEY for sentence-level corrections, or use the self-check in the Toolkit tab.',
      },
    },
    priorityNextSteps: checks.notes.slice(0, 3),
  };
}

export function ruleBasedWeaknessAnalysis() {
  // Rule-based fallback diagnostic matrix
  const matrix = [
    {
      module: 'Writing',
      trapName: 'Lack of Specific Real-World Evidence & Repetitive Linkers',
      severity: 'critical' as const,
      estimatedBandPenalty: 'Affects Task Response and Coherence',
      surgicalFix: 'Replace generalized claims ("everyone knows this is good") with one specific, believable example (never an invented statistic) and substitute "Firstly/Secondly" with referential subordination ("This trend is underscored by...", "Consequently").'
    },
    {
      module: 'Reading',
      trapName: 'Conflating FALSE with NOT GIVEN & Over-Analyzing',
      severity: 'critical' as const,
      estimatedBandPenalty: 'Affects your Reading score',
      surgicalFix: 'Strict 2-step verification: Only select FALSE if a sentence in the passage directly disproves the premise. If the subject is mentioned but the precise relationship is absent, mark NOT GIVEN without hesitation.'
    },
    {
      module: 'Listening',
      trapName: 'Audio Distractor Traps & Plural "S" Omission',
      severity: 'moderate' as const,
      estimatedBandPenalty: 'Affects your Listening score',
      surgicalFix: 'Expect speakers to correct themselves, and wait for the final answer before writing. Inspect the sentence syntax before audio plays to confirm if the missing noun requires plural "s".'
    },
    {
      module: 'Speaking',
      trapName: 'Part 2 Time Collapse & Monotone Intonation',
      severity: 'moderate' as const,
      estimatedBandPenalty: 'Affects Fluency and Pronunciation',
      surgicalFix: 'Use the 4-part Timeline Note framework (Background, Narrative Arc, Turning Point, Personal Significance) to keep talking until the examiner stops you.'
    }
  ];

  return {
    rootCauseDiagnosis: "The student's primary bottleneck is not lack of general English comprehension, but rather exam-mechanics tripwires. Specifically, under timed pressure, the student defaults to literal keyword matching in Reading instead of conceptual synonyms, and in Writing relies on superficial listing rather than in-depth causal development.",
    overallRiskLevel: "Moderate",
    severityMatrix: matrix,
    targetedDailyDrills: [
      {
        title: "Surgical 15-Minute T/F/NG Distinction Drill",
        module: "Reading",
        durationMinutes: 15,
        instructions: "Extract 5 T/F/NG questions. Write down the exact contradictory sentence for FALSE answers. If no direct contradiction exists, immediately log as NOT GIVEN."
      },
      {
        title: "Task 2 Single-Idea Deep Expansion Rep",
        module: "Writing",
        durationMinutes: 25,
        instructions: "Take one prompt. Draft only one body paragraph using the PEEL formula: 1 Point + 2 Explanation sentences + 1 concrete, believable Example (never an invented statistic)."
      }
    ],
    examinerInsight: "Examiners reward ideas that are well explained and supported, so one point developed fully beats several listed quickly."
  };
}
