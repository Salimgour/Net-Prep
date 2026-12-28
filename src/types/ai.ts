import { RevisionPriority, SubjectName } from "@/types/tracker";

export interface CoachGapItem {
  area: string;
  subject: string;
  urgency: "High" | "Medium";
  reason: string;
}

export interface CoachPlanStep {
  dayLabel: string;
  focus: string;
  durationMinutes: number;
  reason: string;
}

export interface CoachSuggestedRevision {
  topic: string;
  subject: SubjectName | "Mixed / General";
  priority: RevisionPriority;
  daysFromNow: number;
  reason: string;
}

export interface AiCoachAnalysis {
  generatedAt: string;
  modelUsed: string;
  readinessSummary: string;
  paceAssessment: string;
  strengths: string[];
  criticalGaps: CoachGapItem[];
  recommendedPlan: CoachPlanStep[];
  suggestedRevisions: CoachSuggestedRevision[];
}

export interface AiChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  createdAt: string;
}

export interface TrackerCoachSnapshot {
  todayISO: string;
  examTargetLabel: string;
  examTargetDate: string;
  daysUntilExam: number | null;
  prepStartDate: string;
  dailyTargets: {
    totalMinutes: number;
    conceptMinutes: number;
    numericalMinutes: number;
    pyqMinutes: number;
    revisionMinutes: number;
    dailyPyqTarget: number;
    weeklyMockQuestionTarget: number;
  };
  roadmapSummary: {
    completed: number;
    inProgress: number;
    notStarted: number;
    total: number;
    percent: number;
    nextTopics: Array<{
      date: string;
      subject: string;
      topic: string;
      status: string;
      numericalImportance: string;
    }>;
  };
  studySummary: {
    totalHours: number;
    currentStreak: number;
    longestStreak: number;
    todayMinutes: number;
    todayQuestions: number;
    thisWeekMinutes: number;
    thisMonthMinutes: number;
    totalQuestionsSolved: number;
    averagePyqAccuracy: number | null;
    recentLogs: Array<{
      date: string;
      totalMinutes: number;
      questionsSolved: number;
      correctAnswers: number;
      notes: string;
    }>;
  };
  subjectsProgress: Array<{
    name: string;
    completedCount: number;
    totalTopics: number;
    percent: number;
    numericalStrong: number;
    numericalTotal: number;
    remainingSample: string[];
  }>;
  numericalGaps: {
    totalTopics: number;
    strongCount: number;
    practicingCount: number;
    notStartedCount: number;
    priorityGaps: Array<{
      subject: string;
      topic: string;
      status: string;
      questionsPracticed: number;
    }>;
  };
  mockTestsSummary: {
    totalTests: number;
    avgScorePct: number;
    bestScorePct: number;
    avgAccuracyPct: number;
    thisWeekQuestionsAttempted: number;
    recurringWeakTopics: Array<{ topic: string; count: number }>;
    recentTests: Array<{
      testName: string;
      date: string;
      paperOrSubject: string;
      scorePct: number;
      accuracyPct: number;
      weakTopics: string[];
    }>;
  };
  revisionsSummary: {
    overdueCount: number;
    dueTodayCount: number;
    upcomingCount: number;
    completedCount: number;
    urgentItems: Array<{
      topic: string;
      subject: string;
      scheduledDate: string;
      priority: string;
      status: "overdue" | "due-today" | "upcoming";
    }>;
  };
  schedulePreferences?: {
    studyDays: string[];
    restDays: string[];
    highPrioritySubjects: string[];
  };
  pyqProgressSummary?: {
    trackedTopics: number;
    completedTopics: number;
    totalSolved: number;
    totalCorrect: number;
  };
}
