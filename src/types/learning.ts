export type ProblemDifficulty = "Beginner" | "Easy" | "Medium";

export type ProblemStatus =
  | "Not Started"
  | "Attempted"
  | "Solved"
  | "Needs Revision";

export type LearningPlatform = "LeetCode" | "GeeksforGeeks";

export interface LearningTrack {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  primaryLanguage: string;
  weeklyTargetCount: number;
  iconName: string;
  isActive: boolean;
  sortOrder: number;
}

export interface LearningModule {
  id: string;
  trackId: string;
  slug: string;
  title: string;
  description: string;
  prerequisites: string[];
  learnFirstBullets: string[];
  estimatedHours: number;
  sortOrder: number;
}

export interface LearningLesson {
  id: string;
  trackId: string;
  moduleId: string;
  slug: string;
  title: string;
  summary: string;
  keyConcepts: string[];
  prerequisites: string[];
  codeExample: string;
  language: string;
  sortOrder: number;
}

export interface LearningProblem {
  id: string;
  trackId: string;
  moduleId: string;
  lessonId: string | null;
  slug: string;
  title: string;
  topic: string;
  subtopic: string;
  difficulty: ProblemDifficulty;
  summary: string;
  externalPlatform: LearningPlatform;
  externalUrl: string;
  language: string;
  learningObjective: string;
  prerequisites: string[];
  hints: [string, string, string];
  approachExplanation: string;
  timeComplexity: string;
  spaceComplexity: string;
  referenceSolution: string;
  commonMistakes: string[];
  relatedConcepts: string[];
  sequenceOrder: number;
}

export interface LearningTrackBundle {
  track: LearningTrack;
  modules: LearningModule[];
  lessons: LearningLesson[];
  problems: LearningProblem[];
}

export interface UserProblemProgress {
  id?: string;
  problemId: string;
  trackId: string;
  status: ProblemStatus;
  attemptCount: number;
  timeSpentMinutes: number;
  lastAttemptedDate: string | null;
  isFavorite: boolean;
  hintsUsed: boolean;
  hintsRevealedCount: number;
  revisionDate: string | null;
  solvedAt: string | null;
  updatedAt: string;
}

export interface UserLearningNote {
  id?: string;
  problemId: string;
  trackId: string;
  moduleId?: string | null;
  noteText: string;
  codeSnippet: string;
  updatedAt: string;
}

export interface UserLearningSession {
  id: string;
  trackId: string;
  moduleId: string | null;
  problemId: string | null;
  sessionDate: string;
  durationMinutes: number;
  problemsAttempted: number;
  problemsSolved: number;
  actionType: "practice" | "revision" | "lesson" | "attempt";
  notes: string;
  createdAt: string;
}

export interface LearningWorkspacePayload {
  track: LearningTrack;
  modules: LearningModule[];
  lessons: LearningLesson[];
  problems: LearningProblem[];
  progressByProblemId: Record<string, UserProblemProgress>;
  notesByProblemId: Record<string, UserLearningNote>;
  sessions: UserLearningSession[];
  migrationsPending: boolean;
}
