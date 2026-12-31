import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  IELTSModule,
  ModuleErrorRecord,
  WeaknessTrackerState,
  WritingEvaluation,
  DiagnosticQuestion,
} from '../types/ielts';

const LOCAL_STORAGE_KEY_WEAKNESS_TRACKER = 'ielts_prepmaster_weakness_tracker_v2';

interface WeaknessTrackerContextType {
  state: WeaknessTrackerState;
  recordError: (
    module: IELTSModule,
    skillTag: string,
    description: string,
    severity?: 'critical' | 'moderate' | 'minor',
    context?: {
      submissionType: 'writing' | 'speaking' | 'reading' | 'listening' | 'diagnostic';
      details: string;
      scoreBand?: number;
    }
  ) => void;
  logWritingEvaluation: (evalResult: WritingEvaluation, promptTitle?: string) => void;
  logDiagnosticQuestionResult: (question: DiagnosticQuestion, isCorrect: boolean) => void;
  markErrorStatus: (errorId: string, status: 'active' | 'improving' | 'resolved') => void;
  getRecurringErrors: (module?: IELTSModule) => ModuleErrorRecord[];
  getTopWeaknessesForStudyPlan: () => string[];
  getCalibratedModuleWeights: (baseWeights: {
    listening: number;
    reading: number;
    writing: number;
    speaking: number;
  }) => { listening: number; reading: number; writing: number; speaking: number };
  clearAllWeaknesses: () => void;
}

const WeaknessTrackerContext = createContext<WeaknessTrackerContextType | null>(null);

// New students start with an empty log: only mistakes they really make are tracked.
const DEFAULT_INITIAL_STATE: WeaknessTrackerState = {
  errors: {},
  recurringTripwires: [],
  moduleHealth: {
    Writing: { activeErrorCount: 0, severityScore: 0, dominantWeakness: null },
    Reading: { activeErrorCount: 0, severityScore: 0, dominantWeakness: null },
    Listening: { activeErrorCount: 0, severityScore: 0, dominantWeakness: null },
    Speaking: { activeErrorCount: 0, severityScore: 0, dominantWeakness: null },
  },
  lastUpdated: new Date().toISOString(),
};

function computeModuleHealth(
  errors: Record<string, ModuleErrorRecord>
): Record<IELTSModule, { activeErrorCount: number; severityScore: number; dominantWeakness: string | null }> {
  const modules: IELTSModule[] = ['Listening', 'Reading', 'Writing', 'Speaking'];
  const health: Record<IELTSModule, { activeErrorCount: number; severityScore: number; dominantWeakness: string | null }> = {
    Listening: { activeErrorCount: 0, severityScore: 0, dominantWeakness: null },
    Reading: { activeErrorCount: 0, severityScore: 0, dominantWeakness: null },
    Writing: { activeErrorCount: 0, severityScore: 0, dominantWeakness: null },
    Speaking: { activeErrorCount: 0, severityScore: 0, dominantWeakness: null },
  };

  modules.forEach(mod => {
    const modErrors = Object.values(errors).filter(e => e.module === mod && e.status !== 'resolved');
    const activeCount = modErrors.length;
    let score = 0;
    let dominant: ModuleErrorRecord | null = null;

    modErrors.forEach(e => {
      const weight = e.severity === 'critical' ? 30 : e.severity === 'moderate' ? 18 : 8;
      score += weight * Math.min(e.frequency, 3);
      if (!dominant || e.frequency > dominant.frequency) {
        dominant = e;
      }
    });

    health[mod] = {
      activeErrorCount: activeCount,
      severityScore: Math.min(100, score),
      dominantWeakness: dominant ? (dominant as ModuleErrorRecord).skillTag : null,
    };
  });

  return health;
}

export const WeaknessTrackerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<WeaknessTrackerState>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY_WEAKNESS_TRACKER);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed to load weakness tracker state:', e);
    }
    return DEFAULT_INITIAL_STATE;
  });

  const persistState = useCallback((newState: WeaknessTrackerState) => {
    setState(newState);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_WEAKNESS_TRACKER, JSON.stringify(newState));
    } catch (e) {
      console.error('Failed to save weakness tracker state to localStorage:', e);
    }
  }, []);

  const recordError = useCallback(
    (
      module: IELTSModule,
      skillTag: string,
      description: string,
      severity: 'critical' | 'moderate' | 'minor' = 'moderate',
      context?: {
        submissionType: 'writing' | 'speaking' | 'reading' | 'listening' | 'diagnostic';
        details: string;
        scoreBand?: number;
      }
    ) => {
      const errorId = `${module.toLowerCase()}_${skillTag.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
      const existing = state.errors[errorId];

      const frequency = existing ? existing.frequency + 1 : 1;
      const associated = existing ? [...existing.associatedSubmissions] : [];
      if (context) {
        associated.push({
          submissionType: context.submissionType,
          date: new Date().toISOString(),
          details: context.details,
          scoreBand: context.scoreBand,
        });
      }

      const updatedRecord: ModuleErrorRecord = {
        id: errorId,
        module,
        skillTag,
        description: description || existing?.description || skillTag,
        frequency,
        firstSeen: existing ? existing.firstSeen : new Date().toISOString(),
        lastSeen: new Date().toISOString(),
        severity: existing ? (frequency >= 3 ? 'critical' : existing.severity) : severity,
        status: 'active',
        associatedSubmissions: associated.slice(-5), // keep last 5
      };

      const updatedErrors = {
        ...state.errors,
        [errorId]: updatedRecord,
      };

      // Extract recurring tripwires (frequency >= 2)
      const recurring = Object.values(updatedErrors)
        .filter(e => e.frequency >= 2 && e.status === 'active')
        .map(e => `${e.module}: ${e.skillTag}`);

      const moduleHealth = computeModuleHealth(updatedErrors);

      const newState: WeaknessTrackerState = {
        errors: updatedErrors,
        recurringTripwires: recurring,
        moduleHealth,
        lastUpdated: new Date().toISOString(),
      };

      persistState(newState);
    },
    [state, persistState]
  );

  // Automatically parse and analyze actual submission output from WritingEvaluator
  const logWritingEvaluation = useCallback(
    (evalResult: WritingEvaluation, promptTitle: string = 'Writing Task') => {
      const { criteria, estimatedOverallBand } = evalResult;

      // 1. Task Response / Achievement
      if (criteria.taskResponse) {
        if (criteria.taskResponse.band <= 6.0 || criteria.taskResponse.weaknesses) {
          recordError(
            'Writing',
            'Task Response & Evidence Depth',
            criteria.taskResponse.weaknesses || 'Arguments lack concrete exemplification or full task coverage.',
            criteria.taskResponse.band <= 5.5 ? 'critical' : 'moderate',
            {
              submissionType: 'writing',
              details: `${promptTitle} (Score: Band ${criteria.taskResponse.band})`,
              scoreBand: criteria.taskResponse.band,
            }
          );
        }
      }

      // 2. Coherence and Cohesion
      if (criteria.coherenceCohesion) {
        if (criteria.coherenceCohesion.band <= 6.0 || criteria.coherenceCohesion.weaknesses) {
          recordError(
            'Writing',
            'Coherence & Linking Variety',
            criteria.coherenceCohesion.weaknesses || 'Repetitive mechanical connectors or weak paragraph progression.',
            criteria.coherenceCohesion.band <= 5.5 ? 'critical' : 'moderate',
            {
              submissionType: 'writing',
              details: `CC Assessment: ${criteria.coherenceCohesion.strengths ? 'Strengths noted, but: ' : ''}${criteria.coherenceCohesion.weaknesses}`,
              scoreBand: criteria.coherenceCohesion.band,
            }
          );
        }
      }

      // 3. Lexical Resource
      if (criteria.lexicalResource) {
        if (criteria.lexicalResource.band <= 6.0 || (criteria.lexicalResource.improvedCollocations && criteria.lexicalResource.improvedCollocations.length > 0)) {
          recordError(
            'Writing',
            'Lexical Precision & Collocations',
            criteria.lexicalResource.weaknesses || 'Limited academic vocabulary range; relies on everyday informal collocations.',
            'moderate',
            {
              submissionType: 'writing',
              details: `LR Score: Band ${criteria.lexicalResource.band}`,
              scoreBand: criteria.lexicalResource.band,
            }
          );
        }
      }

      // 4. Grammatical Range and Accuracy
      if (criteria.grammaticalRange) {
        if (criteria.grammaticalRange.band <= 6.0 || criteria.grammaticalRange.weaknesses) {
          recordError(
            'Writing',
            'Grammar: Complex Clauses & Punctuation',
            criteria.grammaticalRange.weaknesses || 'Over-reliance on simple sentences; comma splices or article slips.',
            criteria.grammaticalRange.band <= 5.5 ? 'critical' : 'moderate',
            {
              submissionType: 'writing',
              details: `GRA Score: Band ${criteria.grammaticalRange.band}`,
              scoreBand: criteria.grammaticalRange.band,
            }
          );
        }
      }
    },
    [recordError]
  );

  const logDiagnosticQuestionResult = useCallback(
    (question: DiagnosticQuestion, isCorrect: boolean) => {
      if (!isCorrect) {
        const moduleMap: Record<string, IELTSModule> = {
          Grammar: 'Writing',
          Cohesion: 'Writing',
          Reading: 'Reading',
          Vocabulary: 'Writing',
        };
        const mappedModule = moduleMap[question.module] || 'Reading';

        recordError(
          mappedModule,
          `Diagnostic: ${question.module} Question Tripwire`,
          `Failed diagnostic check: "${question.question.slice(0, 80)}..."`,
          'moderate',
          {
            submissionType: 'diagnostic',
            details: `Missed ${question.module} diagnostic item.`,
          }
        );
      }
    },
    [recordError]
  );

  const markErrorStatus = useCallback(
    (errorId: string, status: 'active' | 'improving' | 'resolved') => {
      const existing = state.errors[errorId];
      if (!existing) return;

      const updatedRecord: ModuleErrorRecord = {
        ...existing,
        status,
        lastSeen: new Date().toISOString(),
      };

      const updatedErrors = {
        ...state.errors,
        [errorId]: updatedRecord,
      };

      const recurring = Object.values(updatedErrors)
        .filter(e => e.frequency >= 2 && e.status === 'active')
        .map(e => `${e.module}: ${e.skillTag}`);

      const moduleHealth = computeModuleHealth(updatedErrors);

      const newState: WeaknessTrackerState = {
        ...state,
        errors: updatedErrors,
        recurringTripwires: recurring,
        moduleHealth,
        lastUpdated: new Date().toISOString(),
      };

      persistState(newState);
    },
    [state, persistState]
  );

  const getRecurringErrors = useCallback(
    (module?: IELTSModule): ModuleErrorRecord[] => {
      const list = Object.values(state.errors).filter(e => e.status !== 'resolved');
      const filtered = module ? list.filter(e => e.module === module) : list;
      // Sort by severity (critical first) then frequency descending
      return filtered.sort((a, b) => {
        const severityRank = { critical: 3, moderate: 2, minor: 1 };
        const diff = severityRank[b.severity] - severityRank[a.severity];
        if (diff !== 0) return diff;
        return b.frequency - a.frequency;
      });
    },
    [state.errors]
  );

  // Returns list of strings for feeding into study plan prompt
  const getTopWeaknessesForStudyPlan = useCallback((): string[] => {
    const list = getRecurringErrors();
    if (list.length === 0) {
      return ['General balanced preparation across all 4 modules'];
    }
    return list.slice(0, 5).map(e => `${e.module}: ${e.skillTag} (Recurring x${e.frequency}, Severity: ${e.severity})`);
  }, [getRecurringErrors]);

  // Dynamically rebalances macro plan module weightings based on error density
  const getCalibratedModuleWeights = useCallback(
    (baseWeights: { listening: number; reading: number; writing: number; speaking: number }) => {
      const wSev = state.moduleHealth.Writing.severityScore;
      const rSev = state.moduleHealth.Reading.severityScore;
      const lSev = state.moduleHealth.Listening.severityScore;
      const sSev = state.moduleHealth.Speaking.severityScore;

      const totalSev = wSev + rSev + lSev + sSev;
      if (totalSev === 0) return baseWeights;

      // Blend 65% base band-gap weight + 35% weakness severity density
      const rawW = baseWeights.writing * 0.65 + (wSev / totalSev) * 35;
      const rawR = baseWeights.reading * 0.65 + (rSev / totalSev) * 35;
      const rawL = baseWeights.listening * 0.65 + (lSev / totalSev) * 35;
      const rawS = baseWeights.speaking * 0.65 + (sSev / totalSev) * 35;

      const sum = rawW + rawR + rawL + rawS || 100;
      const adjusted = {
        writing: Math.round((rawW / sum) * 100),
        reading: Math.round((rawR / sum) * 100),
        listening: Math.round((rawL / sum) * 100),
        speaking: Math.round((rawS / sum) * 100),
      };

      const finalSum = adjusted.writing + adjusted.reading + adjusted.listening + adjusted.speaking;
      adjusted.writing += 100 - finalSum;

      return adjusted;
    },
    [state.moduleHealth]
  );

  const clearAllWeaknesses = useCallback(() => {
    const emptyState: WeaknessTrackerState = {
      errors: {},
      recurringTripwires: [],
      moduleHealth: {
        Writing: { activeErrorCount: 0, severityScore: 0, dominantWeakness: null },
        Reading: { activeErrorCount: 0, severityScore: 0, dominantWeakness: null },
        Listening: { activeErrorCount: 0, severityScore: 0, dominantWeakness: null },
        Speaking: { activeErrorCount: 0, severityScore: 0, dominantWeakness: null },
      },
      lastUpdated: new Date().toISOString(),
    };
    persistState(emptyState);
  }, [persistState]);

  const value: WeaknessTrackerContextType = {
    state,
    recordError,
    logWritingEvaluation,
    logDiagnosticQuestionResult,
    markErrorStatus,
    getRecurringErrors,
    getTopWeaknessesForStudyPlan,
    getCalibratedModuleWeights,
    clearAllWeaknesses,
  };

  return <WeaknessTrackerContext.Provider value={value}>{children}</WeaknessTrackerContext.Provider>;
};

export function useWeaknessTracker(): WeaknessTrackerContextType {
  const context = useContext(WeaknessTrackerContext);
  if (!context) {
    throw new Error('useWeaknessTracker must be used within a WeaknessTrackerProvider');
  }
  return context;
}
