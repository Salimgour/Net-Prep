import { addDaysISO, formatShortDate } from "@/lib/date";
import type {
  LearningLesson,
  LearningModule,
  LearningProblem,
  LearningTrack,
  ProblemDifficulty,
  ProblemStatus,
  UserLearningSession,
  UserProblemProgress,
} from "@/types/learning";

export interface ModuleProgressSummary {
  moduleId: string;
  slug: string;
  title: string;
  shortTitle: string;
  sortOrder: number;
  total: number;
  solved: number;
  attempted: number;
  needsRevision: number;
  notStarted: number;
  completionPercent: number;
  estimatedHours: number;
}

export interface DifficultyBreakdownItem {
  difficulty: ProblemDifficulty;
  total: number;
  solved: number;
  percent: number;
}

export interface WeeklyActivityDay {
  date: string;
  label: string;
  minutes: number;
  attempts: number;
  solved: number;
}

export interface RecentAttemptItem {
  problem: LearningProblem;
  progress: UserProblemProgress;
}

export interface TrackDashboardStats {
  totalProblems: number;
  solvedCount: number;
  attemptedCount: number;
  needsRevisionCount: number;
  notStartedCount: number;
  completionPercent: number;
  favoritesCount: number;
  totalAttempts: number;
  totalTimeMinutes: number;
  weeklyTargetCount: number;
  weeklySolvedCount: number;
  weeklyMinutes: number;
  weeklyProgressPercent: number;
  moduleProgress: ModuleProgressSummary[];
  difficultyBreakdown: DifficultyBreakdownItem[];
  weeklyActivity: WeeklyActivityDay[];
  recentAttempts: RecentAttemptItem[];
  recommendedNext: {
    problem: LearningProblem;
    module: LearningModule | null;
    lesson: LearningLesson | null;
    reason: string;
  } | null;
}

export function getDefaultProblemProgress(
  problemId: string,
  trackId: string
): UserProblemProgress {
  return {
    problemId,
    trackId,
    status: "Not Started",
    attemptCount: 0,
    timeSpentMinutes: 0,
    lastAttemptedDate: null,
    isFavorite: false,
    hintsUsed: false,
    hintsRevealedCount: 0,
    revisionDate: null,
    solvedAt: null,
    updatedAt: "",
  };
}

export function getProblemStatus(
  problemId: string,
  progressByProblemId: Record<string, UserProblemProgress>
): ProblemStatus {
  return progressByProblemId[problemId]?.status ?? "Not Started";
}

function shortenModuleTitle(title: string): string {
  const cleaned = title.replace(/^\d+\.\s*/, "");
  if (cleaned.length <= 22) return cleaned;
  if (cleaned.includes("&")) {
    return cleaned.split("&")[0].trim();
  }
  return cleaned.slice(0, 20).trim() + "…";
}

export function getTrackDashboardStats(params: {
  track: LearningTrack;
  modules: LearningModule[];
  lessons: LearningLesson[];
  problems: LearningProblem[];
  progressByProblemId: Record<string, UserProblemProgress>;
  sessions: UserLearningSession[];
  todayISO: string;
}): TrackDashboardStats {
  const {
    track,
    modules,
    lessons,
    problems,
    progressByProblemId,
    sessions,
    todayISO,
  } = params;

  const sortedProblems = [...problems].sort(
    (a, b) => a.sequenceOrder - b.sequenceOrder
  );
  const moduleMap = new Map(modules.map((m) => [m.id, m]));
  const lessonMap = new Map(lessons.map((l) => [l.id, l]));

  let solvedCount = 0;
  let attemptedCount = 0;
  let needsRevisionCount = 0;
  let notStartedCount = 0;
  let favoritesCount = 0;
  let totalAttempts = 0;
  let totalTimeMinutes = 0;

  const modCounts = new Map<
    string,
    { solved: number; attempted: number; needsRevision: number; notStarted: number; total: number }
  >();
  for (const mod of modules) {
    modCounts.set(mod.id, {
      solved: 0,
      attempted: 0,
      needsRevision: 0,
      notStarted: 0,
      total: 0,
    });
  }

  const diffTotals: Record<ProblemDifficulty, { total: number; solved: number }> = {
    Beginner: { total: 0, solved: 0 },
    Easy: { total: 0, solved: 0 },
    Medium: { total: 0, solved: 0 },
  };

  for (const p of sortedProblems) {
    const prog = progressByProblemId[p.id];
    const status: ProblemStatus = prog?.status ?? "Not Started";
    const mc = modCounts.get(p.moduleId);

    diffTotals[p.difficulty].total++;
    if (mc) mc.total++;

    if (status === "Solved") {
      solvedCount++;
      diffTotals[p.difficulty].solved++;
      if (mc) mc.solved++;
    } else if (status === "Attempted") {
      attemptedCount++;
      if (mc) mc.attempted++;
    } else if (status === "Needs Revision") {
      needsRevisionCount++;
      if (mc) mc.needsRevision++;
    } else {
      notStartedCount++;
      if (mc) mc.notStarted++;
    }

    if (prog?.isFavorite) favoritesCount++;
    if (prog?.attemptCount) totalAttempts += prog.attemptCount;
    if (prog?.timeSpentMinutes) totalTimeMinutes += prog.timeSpentMinutes;
  }

  const totalProblems = sortedProblems.length;
  const completionPercent =
    totalProblems > 0 ? Math.round((solvedCount / totalProblems) * 100) : 0;

  const moduleProgress: ModuleProgressSummary[] = [...modules]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((m) => {
      const c = modCounts.get(m.id) ?? {
        solved: 0,
        attempted: 0,
        needsRevision: 0,
        notStarted: 0,
        total: 0,
      };
      return {
        moduleId: m.id,
        slug: m.slug,
        title: m.title,
        shortTitle: shortenModuleTitle(m.title),
        sortOrder: m.sortOrder,
        total: c.total,
        solved: c.solved,
        attempted: c.attempted,
        needsRevision: c.needsRevision,
        notStarted: c.notStarted,
        completionPercent:
          c.total > 0 ? Math.round((c.solved / c.total) * 100) : 0,
        estimatedHours: m.estimatedHours,
      };
    });

  const difficultyBreakdown: DifficultyBreakdownItem[] = (
    ["Beginner", "Easy", "Medium"] as ProblemDifficulty[]
  ).map((diff) => {
    const item = diffTotals[diff];
    return {
      difficulty: diff,
      total: item.total,
      solved: item.solved,
      percent: item.total > 0 ? Math.round((item.solved / item.total) * 100) : 0,
    };
  });

  // Last 7 days activity window
  const windowDates = Array.from({ length: 7 }, (_, idx) =>
    addDaysISO(todayISO, idx - 6)
  );
  const windowSet = new Set(windowDates);
  const dayStats = new Map<
    string,
    { minutes: number; attempts: number; solved: number }
  >();
  for (const d of windowDates) {
    dayStats.set(d, { minutes: 0, attempts: 0, solved: 0 });
  }

  for (const s of sessions) {
    if (!windowSet.has(s.sessionDate)) continue;
    const bucket = dayStats.get(s.sessionDate);
    if (!bucket) continue;
    bucket.minutes += s.durationMinutes;
    bucket.attempts += s.problemsAttempted;
    bucket.solved += s.problemsSolved;
  }

  // Fallback count if user marked problems solved/attempted recently without explicit session entries
  const solvedThisWeekFromProgress = sortedProblems.filter((p) => {
    const prog = progressByProblemId[p.id];
    if (!prog) return false;
    const dateISO = prog.solvedAt ? prog.solvedAt.slice(0, 10) : prog.lastAttemptedDate;
    return prog.status === "Solved" && dateISO && windowSet.has(dateISO);
  }).length;

  let weeklySolvedFromSessions = 0;
  let weeklyMinutes = 0;
  const weeklyActivity: WeeklyActivityDay[] = windowDates.map((d) => {
    const b = dayStats.get(d) ?? { minutes: 0, attempts: 0, solved: 0 };
    weeklySolvedFromSessions += b.solved;
    weeklyMinutes += b.minutes;
    return {
      date: d,
      label: formatShortDate(d),
      minutes: b.minutes,
      attempts: b.attempts,
      solved: b.solved,
    };
  });

  const weeklySolvedCount = Math.max(
    weeklySolvedFromSessions,
    solvedThisWeekFromProgress
  );
  const weeklyTargetCount = Math.max(1, track.weeklyTargetCount || 7);
  const weeklyProgressPercent = Math.min(
    100,
    Math.round((weeklySolvedCount / weeklyTargetCount) * 100)
  );

  // Recent attempts sorted newest-first
  const recentAttempts: RecentAttemptItem[] = sortedProblems
    .map((p) => {
      const prog = progressByProblemId[p.id];
      if (
        !prog ||
        (prog.attemptCount === 0 &&
          prog.status === "Not Started" &&
          !prog.lastAttemptedDate)
      ) {
        return null;
      }
      return { problem: p, progress: prog };
    })
    .filter((item): item is RecentAttemptItem => item !== null)
    .sort((a, b) => {
      const dateA = a.progress.lastAttemptedDate || a.progress.updatedAt || "";
      const dateB = b.progress.lastAttemptedDate || b.progress.updatedAt || "";
      if (dateA !== dateB) return dateB.localeCompare(dateA);
      return b.progress.updatedAt.localeCompare(a.progress.updatedAt);
    })
    .slice(0, 6);

  // Recommended next problem (guided sequence)
  const dueRevision = sortedProblems.find((p) => {
    const prog = progressByProblemId[p.id];
    if (!prog || prog.status !== "Needs Revision") return false;
    return !prog.revisionDate || prog.revisionDate <= todayISO;
  });
  const anyRevision = sortedProblems.find(
    (p) => progressByProblemId[p.id]?.status === "Needs Revision"
  );
  const inProgress = sortedProblems.find(
    (p) => progressByProblemId[p.id]?.status === "Attempted"
  );
  const nextUnstarted = sortedProblems.find(
    (p) => (progressByProblemId[p.id]?.status ?? "Not Started") === "Not Started"
  );

  let recommendedNext: TrackDashboardStats["recommendedNext"] = null;
  if (dueRevision) {
    const revDate = progressByProblemId[dueRevision.id]?.revisionDate;
    recommendedNext = {
      problem: dueRevision,
      module: moduleMap.get(dueRevision.moduleId) ?? null,
      lesson: dueRevision.lessonId ? lessonMap.get(dueRevision.lessonId) ?? null : null,
      reason: revDate
        ? `Revision scheduled for ${revDate} — reinforce this before advancing.`
        : "Flagged as Needs Revision — review notes & retry without hints.",
    };
  } else if (inProgress) {
    recommendedNext = {
      problem: inProgress,
      module: moduleMap.get(inProgress.moduleId) ?? null,
      lesson: inProgress.lessonId ? lessonMap.get(inProgress.lessonId) ?? null : null,
      reason: "Currently Attempted — finish solving and document your key takeaway.",
    };
  } else if (anyRevision) {
    recommendedNext = {
      problem: anyRevision,
      module: moduleMap.get(anyRevision.moduleId) ?? null,
      lesson: anyRevision.lessonId ? lessonMap.get(anyRevision.lessonId) ?? null : null,
      reason: "Marked Needs Revision — revisit solution pattern for long-term retention.",
    };
  } else if (nextUnstarted) {
    recommendedNext = {
      problem: nextUnstarted,
      module: moduleMap.get(nextUnstarted.moduleId) ?? null,
      lesson: nextUnstarted.lessonId ? lessonMap.get(nextUnstarted.lessonId) ?? null : null,
      reason: `Step #${nextUnstarted.sequenceOrder} in your guided ${track.primaryLanguage} roadmap sequence.`,
    };
  }

  return {
    totalProblems,
    solvedCount,
    attemptedCount,
    needsRevisionCount,
    notStartedCount,
    completionPercent,
    favoritesCount,
    totalAttempts,
    totalTimeMinutes,
    weeklyTargetCount,
    weeklySolvedCount,
    weeklyMinutes,
    weeklyProgressPercent,
    moduleProgress,
    difficultyBreakdown,
    weeklyActivity,
    recentAttempts,
    recommendedNext,
  };
}

export interface ProblemFilterOptions {
  moduleId?: string;
  difficulty?: string;
  status?: string;
  platform?: string;
  favoritesOnly?: boolean;
  searchQuery?: string;
}

export function filterLearningProblems(
  problems: LearningProblem[],
  progressByProblemId: Record<string, UserProblemProgress>,
  options: ProblemFilterOptions
): LearningProblem[] {
  const {
    moduleId = "All",
    difficulty = "All",
    status = "All",
    platform = "All",
    favoritesOnly = false,
    searchQuery = "",
  } = options;
  const q = searchQuery.trim().toLowerCase();

  return [...problems]
    .sort((a, b) => a.sequenceOrder - b.sequenceOrder)
    .filter((p) => {
      if (moduleId !== "All" && p.moduleId !== moduleId) return false;
      if (difficulty !== "All" && p.difficulty !== difficulty) return false;
      if (platform !== "All" && p.externalPlatform !== platform) return false;

      const prog = progressByProblemId[p.id];
      const currentStatus: ProblemStatus = prog?.status ?? "Not Started";
      if (status !== "All" && currentStatus !== status) return false;
      if (favoritesOnly && !prog?.isFavorite) return false;

      if (q) {
        const hay = [
          `#${p.sequenceOrder}`,
          String(p.sequenceOrder),
          p.title,
          p.topic,
          p.subtopic,
          p.externalPlatform,
          ...p.relatedConcepts,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
}
