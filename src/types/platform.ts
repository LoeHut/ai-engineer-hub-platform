export type AppView = 'overview' | 'diagnostic' | 'sandbox' | 'capstone' | 'skill-tree' | 'portfolio';

export type PersonaId = 'swe-transition' | 'cs-grad' | 'career-switcher';

export interface Persona {
  id: PersonaId;
  title: string;
  shortLabel: string;
  background: string;
  goal: string;
  recommendedStartStage: number;
  fastTrackLabel: string;
}

export interface DiagnosticQuestion {
  id: string;
  stage: 1 | 2 | 3 | 4;
  topic: string;
  question: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CurriculumStage {
  stage: 1 | 2 | 3 | 4;
  code: string;
  title: string;
  subtitle: string;
  duration: string;
  topics: string[];
  outcome: string;
  labIds: string[];
  capstoneId?: string;
}

export interface TestCaseResult {
  name: string;
  passed: boolean;
  detail: string;
  latencyMs: number;
}

export interface LabEvaluation {
  passedAll: boolean;
  stdout: string[];
  errorTraceback?: string;
  tests: TestCaseResult[];
  totalLatencyMs: number;
  tokenEstimate: number;
  codeReview: {
    score: number;
    cleanCodeNote: string;
    efficiencyNote: string;
    edgeCaseNote: string;
  };
}

export interface SandboxLab {
  id: string;
  stage: 1 | 2 | 3 | 4;
  code: string;
  title: string;
  readMinutes: number;
  difficulty: 'FOUNDATION' | 'INTERMEDIATE' | 'PRODUCTION';
  tags: string[];
  conceptSummary: string;
  keyTakeaways: string[];
  taskPrompt: string;
  starterCode: string;
  solutionHintCode: string;
  socraticHints: {
    level1: string;
    level2: string;
    level3: string;
  };
  mentorFaq: { keywords: string[]; reply: string }[];
  usesLlmProxy?: boolean;
  proxyDefaultPrompt?: string;
}

export interface CapstoneProject {
  id: string;
  stage: 2 | 3 | 4;
  code: string;
  title: string;
  tagline: string;
  description: string;
  tags: string[];
  targetMetrics: { label: string; target: string }[];
  architectureBlocks: { layer: string; component: string; detail: string }[];
  requirements: string[];
  defenseQuestion: string;
  defenseKeywords: string[];
  sampleRepoUrl: string;
}

export interface CapstoneSubmission {
  capstoneId: string;
  submittedAt: string;
  sourceType: 'sandbox' | 'github';
  repoOrRef: string;
  defenseAnswer: string;
  unitScore: number;
  judgeScore: number;
  latencyMs: number;
  verified: boolean;
  feedback: string;
}

export interface SkillNode {
  id: string;
  stage: 1 | 2 | 3 | 4;
  label: string;
  category: string;
  xp: number;
  linkedLabId?: string;
  linkedCapstoneId?: string;
  prerequisites: string[];
}

export interface InterviewScenario {
  id: string;
  title: string;
  prompt: string;
  constraints: string[];
  keyDimensions: { keyword: string; label: string; tip: string }[];
}

export interface AuthAccount {
  id: number;
  googleSub: string;
  email: string;
  name: string;
  avatarUrl?: string;
}

export type SyncStatus = 'idle' | 'syncing' | 'saved' | 'error';

export interface BackendHealth {
  ok: boolean;
  mysql: {
    connected: boolean;
    host: string;
    port: number;
    database: string;
    error?: string | null;
  };
  userCount: number;
  googleOAuthConfigured: boolean;
}

export interface UserState {
  profile: {
    name: string;
    handle: string;
    role: string;
    bio: string;
  };
  persona: PersonaId;
  diagnosticCompleted: boolean;
  diagnosticScores: Record<number, number>;
  unlockedStages: number[];
  completedLabs: string[];
  capstoneSubmissions: Record<string, CapstoneSubmission>;
  llmCreditsRemaining: number;
  llmCreditsTotal: number;
  weeklyGoalModules: number;
  weeklyCompletedModules: number;
  labCodeDrafts: Record<string, string>;
}
