import { useCallback, useEffect, useState } from 'react';
import { INITIAL_STORIES } from '../data/stories';
import type {
  CoachPersona,
  EnergyMode,
  PracticeSessionLog,
  RoundEvaluation,
  StoryCard,
  StudioRoom,
  StudioState,
  TargetRole,
} from '../types/studio';

const STORAGE_KEY = 'prawal-atelier-studio-v2';

const DEFAULT_STATE: StudioState = {
  activeRole: 'em',
  energyMode: 'steady',
  activeRoom: 'desk',
  groqModel: 'openai/gpt-oss-120b',
  stories: INITIAL_STORIES,
  solvedDsaIds: [],
  dsaDrafts: {},
  masteredCardIds: [],
  solvedQuizIds: [],
  refreshedFundamentalIds: [],
  completedTaskIds: [],
  sessionLogs: [],
  evaluations: [],
  reviewedChallengeIds: [],
  challengeNotes: {},
  narrativeDraft: {
    hook: 'I have spent nearly ten years growing across three distinct chapters at Successive Digital, from full-stack pod lead to architecting 90+ cross-cloud data connectors and 160K/day US banking pipelines, and now managing two global engagements while driving practical AI/MCP adoption.',
    whyNow:
      'Having earned ESOP ownership and Employee of the Year while scaling teams from 4 to multi-engagement delivery, I want to test my architecture and leadership judgment inside a large-scale product engineering organization.',
    rolePitch:
      'I bridge hands-on cloud, MERN, and AI system judgment with steady people management, so teams ship faster without trading away production reliability.',
  },
  selectedBlueprintId: 'bp-ach-payments',
  selectedCompanyId: 'comp-razorpay',
};

function mergeStories(savedStories?: StoryCard[]): StoryCard[] {
  if (!Array.isArray(savedStories) || savedStories.length === 0) {
    return INITIAL_STORIES;
  }
  const savedById = new Map(savedStories.map((s) => [s.id, s]));
  const mergedDefaults = INITIAL_STORIES.map((base) => {
    const saved = savedById.get(base.id);
    if (!saved) return base;
    return {
      ...base,
      confidence: saved.confidence ?? base.confidence,
      rehearsalCount: saved.rehearsalCount ?? base.rehearsalCount,
      customNotes: saved.customNotes ?? base.customNotes,
      executivePitch90s: saved.executivePitch90s || base.executivePitch90s,
      lastPracticedAt: saved.lastPracticedAt,
    };
  });
  const customOnly = savedStories.filter((s) => s.isCustom);
  return [...mergedDefaults, ...customOnly];
}

const VALID_ROOMS: ReadonlySet<StudioRoom> = new Set([
  'desk',
  'dsa',
  'systems',
  'genai',
  'mern',
  'stories',
  'rehearsal',
]);

function normalizeRoom(room: unknown): StudioRoom {
  if (room === 'architecture') return 'systems';
  if (room === 'atlas') return 'stories';
  if (typeof room === 'string' && VALID_ROOMS.has(room as StudioRoom)) {
    return room as StudioRoom;
  }
  return 'desk';
}

function loadInitialState(): StudioState {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem('prawal-atelier-studio-v1');
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<StudioState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      activeRoom: normalizeRoom(parsed.activeRoom),
      stories: mergeStories(parsed.stories),
      narrativeDraft: {
        ...DEFAULT_STATE.narrativeDraft,
        ...(parsed.narrativeDraft ?? {}),
      },
      solvedDsaIds: Array.isArray(parsed.solvedDsaIds) ? parsed.solvedDsaIds : [],
      dsaDrafts:
        parsed.dsaDrafts && typeof parsed.dsaDrafts === 'object' ? parsed.dsaDrafts : {},
      masteredCardIds: Array.isArray(parsed.masteredCardIds) ? parsed.masteredCardIds : [],
      solvedQuizIds: Array.isArray(parsed.solvedQuizIds) ? parsed.solvedQuizIds : [],
      refreshedFundamentalIds: Array.isArray(parsed.refreshedFundamentalIds)
        ? parsed.refreshedFundamentalIds
        : [],
      completedTaskIds: Array.isArray(parsed.completedTaskIds) ? parsed.completedTaskIds : [],
      sessionLogs: Array.isArray(parsed.sessionLogs) ? parsed.sessionLogs : [],
      evaluations: Array.isArray(parsed.evaluations) ? parsed.evaluations : [],
      reviewedChallengeIds: Array.isArray(parsed.reviewedChallengeIds)
        ? parsed.reviewedChallengeIds
        : [],
      challengeNotes:
        parsed.challengeNotes && typeof parsed.challengeNotes === 'object'
          ? parsed.challengeNotes
          : {},
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export interface RehearsalLaunchIntent {
  persona: CoachPersona;
  topic: string;
  initialDraft?: string;
  contextNote?: string;
  openDrawerOnly?: boolean;
  nonce: number;
}

export function useStudioState() {
  const [state, setState] = useState<StudioState>(() => loadInitialState());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [state]);

  const setActiveRole = useCallback((activeRole: TargetRole) => {
    setState((prev) => ({ ...prev, activeRole }));
  }, []);

  const setEnergyMode = useCallback((energyMode: EnergyMode) => {
    setState((prev) => ({ ...prev, energyMode }));
  }, []);

  const setActiveRoom = useCallback((activeRoom: StudioRoom) => {
    setState((prev) => ({ ...prev, activeRoom }));
  }, []);

  const setGroqModel = useCallback((groqModel: string) => {
    setState((prev) => ({ ...prev, groqModel }));
  }, []);

  const updateStory = useCallback((storyId: string, patch: Partial<StoryCard>) => {
    setState((prev) => ({
      ...prev,
      stories: prev.stories.map((s) => (s.id === storyId ? { ...s, ...patch } : s)),
    }));
  }, []);

  const addCustomStory = useCallback((story: StoryCard) => {
    setState((prev) => ({
      ...prev,
      stories: [{ ...story, isCustom: true }, ...prev.stories],
    }));
  }, []);

  const saveDsaDraft = useCallback((problemId: string, code: string, markSolved?: boolean) => {
    setState((prev) => ({
      ...prev,
      dsaDrafts: { ...prev.dsaDrafts, [problemId]: code },
      solvedDsaIds:
        markSolved && !prev.solvedDsaIds.includes(problemId)
          ? [...prev.solvedDsaIds, problemId]
          : prev.solvedDsaIds,
    }));
  }, []);

  const toggleMasteredCard = useCallback((cardId: string) => {
    setState((prev) => {
      const exists = prev.masteredCardIds.includes(cardId);
      return {
        ...prev,
        masteredCardIds: exists
          ? prev.masteredCardIds.filter((id) => id !== cardId)
          : [...prev.masteredCardIds, cardId],
      };
    });
  }, []);

  const markQuizSolved = useCallback((quizId: string) => {
    setState((prev) =>
      prev.solvedQuizIds.includes(quizId)
        ? prev
        : { ...prev, solvedQuizIds: [...prev.solvedQuizIds, quizId] },
    );
  }, []);

  const toggleFundamentalRefreshed = useCallback((topicId: string) => {
    setState((prev) => {
      const exists = prev.refreshedFundamentalIds.includes(topicId);
      return {
        ...prev,
        refreshedFundamentalIds: exists
          ? prev.refreshedFundamentalIds.filter((id) => id !== topicId)
          : [...prev.refreshedFundamentalIds, topicId],
      };
    });
  }, []);

  const toggleTask = useCallback((taskId: string) => {
    setState((prev) => {
      const exists = prev.completedTaskIds.includes(taskId);
      return {
        ...prev,
        completedTaskIds: exists
          ? prev.completedTaskIds.filter((id) => id !== taskId)
          : [...prev.completedTaskIds, taskId],
      };
    });
  }, []);

  const logSession = useCallback((entry: Omit<PracticeSessionLog, 'id' | 'dateISO'>) => {
    const next: PracticeSessionLog = {
      ...entry,
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      dateISO: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      sessionLogs: [next, ...prev.sessionLogs].slice(0, 140),
    }));
  }, []);

  const addEvaluation = useCallback((evaluation: RoundEvaluation) => {
    setState((prev) => ({
      ...prev,
      evaluations: [evaluation, ...prev.evaluations].slice(0, 60),
    }));
  }, []);

  const saveChallengeNote = useCallback((challengeId: string, note: string, markReviewed?: boolean) => {
    setState((prev) => {
      const nextReviewed =
        markReviewed && !prev.reviewedChallengeIds.includes(challengeId)
          ? [...prev.reviewedChallengeIds, challengeId]
          : prev.reviewedChallengeIds;
      return {
        ...prev,
        reviewedChallengeIds: nextReviewed,
        challengeNotes: {
          ...prev.challengeNotes,
          [challengeId]: note,
        },
      };
    });
  }, []);

  const updateNarrativeDraft = useCallback(
    (patch: Partial<StudioState['narrativeDraft']>) => {
      setState((prev) => ({
        ...prev,
        narrativeDraft: { ...prev.narrativeDraft, ...patch },
      }));
    },
    [],
  );

  const setSelectedBlueprintId = useCallback((selectedBlueprintId: string) => {
    setState((prev) => ({ ...prev, selectedBlueprintId }));
  }, []);

  const setSelectedCompanyId = useCallback((selectedCompanyId: string) => {
    setState((prev) => ({ ...prev, selectedCompanyId }));
  }, []);

  const exportBackupJson = useCallback((): string => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importBackupJson = useCallback((rawJson: string) => {
    const parsed = JSON.parse(rawJson) as Partial<StudioState>;
    setState((prev) => ({
      ...prev,
      ...parsed,
      stories: mergeStories(parsed.stories),
    }));
  }, []);

  return {
    state,
    setActiveRole,
    setEnergyMode,
    setActiveRoom,
    setGroqModel,
    updateStory,
    addCustomStory,
    saveDsaDraft,
    toggleMasteredCard,
    markQuizSolved,
    toggleFundamentalRefreshed,
    toggleTask,
    logSession,
    addEvaluation,
    saveChallengeNote,
    updateNarrativeDraft,
    setSelectedBlueprintId,
    setSelectedCompanyId,
    exportBackupJson,
    importBackupJson,
  };
}
