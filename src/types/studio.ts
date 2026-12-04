export type TargetRole = 'em' | 'tech-lead' | 'ai-lead' | 'architect';

export type EnergyMode = 'low-tide' | 'steady' | 'deep';

export type StudioRoom =
  | 'desk'
  | 'dsa'
  | 'systems'
  | 'genai'
  | 'mern'
  | 'stories'
  | 'rehearsal';

export type CoachPersona = 'warm-coach' | 'bar-raiser' | 'principal-architect' | 'ai-panelist';

export interface RoleMetadata {
  id: TargetRole;
  title: string;
  shortTitle: string;
  tagline: string;
  fitHeadline: string;
  evidenceScore: number;
  articulationFocus: string;
  loopBreakdown: Array<{
    dimension: string;
    weight: number;
    evidenceNote: string;
    drillFocus: string;
  }>;
  bridgeChecklist: string[];
}

export interface CareerChapter {
  id: string;
  years: string;
  roleTitle: string;
  chapterName: string;
  teamScale: string;
  summary: string;
  inflectionPoint: string;
  interviewSoundbite: string;
}

export interface StoryCard {
  id: string;
  title: string;
  domain: 'Fintech & Payments' | 'Media Data & Cloud' | 'People & Delivery' | 'AI & MCP' | 'Open Source & Craft';
  roles: TargetRole[];
  sourceProject: string;
  metrics: string[];
  situation: string;
  task: string;
  action: string;
  result: string;
  leadershipLesson: string;
  executivePitch90s: string;
  toughFollowUps: string[];
  confidence: 1 | 2 | 3 | 4 | 5;
  rehearsalCount: number;
  customNotes: string;
  lastPracticedAt?: string;
  isCustom?: boolean;
}

export interface DsaTestCase {
  name: string;
  args: unknown[];
  expected: unknown;
  compareMode?: 'deep' | 'unorderedArray';
}

export interface DsaProblem {
  id: string;
  title: string;
  pattern:
    | 'Arrays & Hashing'
    | 'Intervals & Windows'
    | 'Trees & Dependency DAGs'
    | 'Heaps & Caching'
    | 'Concurrency & Async'
    | 'Core DP';
  difficulty: 'Foundation' | 'Medium' | 'Senior Bar';
  roles: TargetRole[];
  whyAskedAt10YoE: string;
  prompt: string;
  examples: Array<{ input: string; output: string; note?: string }>;
  functionName: string;
  starterCode: string;
  optimalCode: string;
  timeComplexity: string;
  spaceComplexity: string;
  hints: string[];
  testCases: DsaTestCase[];
}

export interface ConceptFlashcard {
  id: string;
  track: 'genai' | 'mern';
  category: string;
  question: string;
  anchorProject: string;
  coreAnswer: string;
  deepTradeOff: string;
  interviewerFollowUp: string;
}

export interface StackBugQuiz {
  id: string;
  track: 'genai' | 'mern';
  category: string;
  title: string;
  language: 'typescript' | 'javascript' | 'sql' | 'python';
  snippet: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface BlueprintNode {
  id: string;
  label: string;
  layer: 'edge' | 'compute' | 'messaging' | 'data' | 'ai' | 'external';
  x: number;
  y: number;
  techStack: string;
  roleSummary: string;
  throughputNote: string;
  failureMode: string;
  mitigation: string;
  stressImpact?: string;
  interviewerProbe: string;
}

export interface BlueprintEdge {
  from: string;
  to: string;
  label: string;
  isHotOnStress?: boolean;
}

export interface ArchitectureBlueprint {
  id: string;
  title: string;
  origin: 'Your Production System' | 'Big Tech Loop Classic';
  roles: TargetRole[];
  scaleBaseline: string;
  stressScenarioTitle: string;
  stressScenarioSummary: string;
  capacityMath: string[];
  nodes: BlueprintNode[];
  edges: BlueprintEdge[];
  tradeOffs: Array<{
    choice: string;
    alternative: string;
    whyChosen: string;
  }>;
}

export interface PracticalChallenge {
  id: string;
  title: string;
  kind: 'PR & Architecture Review' | 'Practical Implementation';
  roles: TargetRole[];
  estimatedMinutes: number;
  prompt: string;
  language: 'typescript' | 'python';
  starterCode: string;
  hiddenIssues: string[];
  idealTakeaways: string[];
}

export interface WeekMilestone {
  week: number;
  phase: 1 | 2 | 3;
  phaseTitle: string;
  theme: string;
  calmGoal: string;
  tasks: Array<{
    id: string;
    label: string;
    minutes: number;
    room: StudioRoom;
  }>;
}

export interface CompanyLoop {
  id: string;
  company: string;
  tier: 'Global Big Tech' | 'Fintech & Payments' | 'AI & Cloud GCC';
  locationContext: string;
  bestFitRoles: TargetRole[];
  yourUnfairAdvantage: string;
  watchOutFor: string;
  loopStages: string[];
  samplePrompt: string;
}

export interface GroqEnvStatus {
  configured: boolean;
  source: 'env' | 'none';
  defaultModel: string;
}

export interface GroqModelInfo {
  id: string;
  ownedBy: string;
  contextWindow?: number;
  isRecommended?: boolean;
  note?: string;
}

export interface GroqRateLimits {
  remainingRequests?: string;
  limitRequests?: string;
  remainingTokens?: string;
  limitTokens?: string;
  resetRequests?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  persona?: CoachPersona;
  durationSeconds?: number;
  wordCount?: number;
}

export interface RoundEvaluation {
  id: string;
  createdAt: string;
  role: TargetRole;
  persona: CoachPersona;
  topic: string;
  scores: {
    clarity: number;
    impactMetrics: number;
    senioritySignal: number;
    tradeOffDepth: number;
    calmPacing: number;
  };
  overallScore: number;
  whatLanded: string;
  nextUpgrade: string;
  rewrittenHook: string;
}

export interface PracticeSessionLog {
  id: string;
  dateISO: string;
  room: StudioRoom;
  role: TargetRole;
  minutes: number;
  summary: string;
  confidenceDelta?: number;
}

export interface FundamentalTopic {
  id: string;
  pillar: 'dsa' | 'systems' | 'genai' | 'mern' | 'stories';
  category: string;
  term: string;
  definitionOneLiner: string;
  intuitionAndProdLink: string;
  classicTrap: string;
  quickExample?: string;
}

export interface StudioState {
  activeRole: TargetRole;
  energyMode: EnergyMode;
  activeRoom: StudioRoom;
  groqModel: string;
  stories: StoryCard[];
  solvedDsaIds: string[];
  dsaDrafts: Record<string, string>;
  masteredCardIds: string[];
  solvedQuizIds: string[];
  refreshedFundamentalIds: string[];
  completedTaskIds: string[];
  sessionLogs: PracticeSessionLog[];
  evaluations: RoundEvaluation[];
  reviewedChallengeIds: string[];
  challengeNotes: Record<string, string>;
  narrativeDraft: {
    hook: string;
    whyNow: string;
    rolePitch: string;
  };
  selectedBlueprintId: string;
  selectedCompanyId: string;
}
