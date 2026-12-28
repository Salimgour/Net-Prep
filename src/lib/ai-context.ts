import { CORE_NUMERICAL_TOPICS } from "@/data/numericals";
import { diffDaysISO } from "@/lib/date";
import {
  getAllSubjectsProgress,
  getLogTotalMinutes,
  getMockTestStats,
  getOverallRoadmapStats,
  getRevisionBuckets,
  getRoadmapItemStatus,
  getStudyMetrics,
} from "@/lib/metrics";
import { TrackerCoachSnapshot } from "@/types/ai";
import { TrackerState } from "@/types/tracker";

export function buildCoachSnapshot(
  state: TrackerState,
  todayISO: string
): TrackerCoachSnapshot {
  const topics = state.roadmapTopics;
  const roadmapStats = getOverallRoadmapStats(state.roadmapProgress, topics);
  const subjects = getAllSubjectsProgress(
    state.roadmapProgress,
    state.numericalProgress,
    state.customNumericalTopics,
    topics
  );
  const studyMetrics = getStudyMetrics(state.studyLogs, todayISO, state.settings);
  const mockStats = getMockTestStats(state.mockTests, todayISO);
  const revisions = getRevisionBuckets(state.revisions, todayISO);

  const daysUntilExam =
    todayISO && state.settings.examTargetDate
      ? diffDaysISO(todayISO, state.settings.examTargetDate)
      : null;

  const nextTopics = topics
    .filter(
      (item) => getRoadmapItemStatus(item.id, state.roadmapProgress) !== "Completed"
    )
    .slice(0, 8)
    .map((item) => ({
      date: item.date,
      subject: item.subjectLabel,
      topic: item.topic,
      status: getRoadmapItemStatus(item.id, state.roadmapProgress),
      numericalImportance: item.numericalImportance,
    }));

  const recentLogs = [...state.studyLogs]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 10)
    .map((log) => ({
      date: log.date,
      totalMinutes: getLogTotalMinutes(log),
      questionsSolved: log.questionsSolved,
      correctAnswers: log.correctAnswers,
      notes: log.notes.slice(0, 120),
    }));

  const allNumericals = [
    ...CORE_NUMERICAL_TOPICS,
    ...state.customNumericalTopics,
  ];
  let strongCount = 0;
  let practicingCount = 0;
  let notStartedCount = 0;
  const priorityGaps: TrackerCoachSnapshot["numericalGaps"]["priorityGaps"] = [];

  for (const topic of allNumericals) {
    const prog = state.numericalProgress[topic.id];
    const status = prog?.status ?? "Not Started";
    const count = prog?.questionsPracticed ?? 0;
    if (status === "Strong") {
      strongCount++;
    } else if (status === "Practicing") {
      practicingCount++;
      priorityGaps.push({
        subject: topic.subject,
        topic: topic.topic,
        status,
        questionsPracticed: count,
      });
    } else {
      notStartedCount++;
      priorityGaps.push({
        subject: topic.subject,
        topic: topic.topic,
        status,
        questionsPracticed: count,
      });
    }
  }

  const recentTests = [...state.mockTests]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6)
    .map((t) => ({
      testName: t.testName,
      date: t.date,
      paperOrSubject: t.paperOrSubject,
      scorePct:
        t.totalMarks > 0
          ? Math.round((t.marksObtained / t.totalMarks) * 1000) / 10
          : 0,
      accuracyPct:
        t.questionsAttempted > 0
          ? Math.round((t.correctAnswers / t.questionsAttempted) * 1000) / 10
          : 0,
      weakTopics: t.weakTopics,
    }));

  const urgentItems = [
    ...revisions.overdue.slice(0, 6).map((r) => ({
      topic: r.topic,
      subject: r.subject,
      scheduledDate: r.scheduledDate,
      priority: r.priority,
      status: "overdue" as const,
    })),
    ...revisions.dueToday.slice(0, 4).map((r) => ({
      topic: r.topic,
      subject: r.subject,
      scheduledDate: r.scheduledDate,
      priority: r.priority,
      status: "due-today" as const,
    })),
    ...revisions.upcoming.slice(0, 4).map((r) => ({
      topic: r.topic,
      subject: r.subject,
      scheduledDate: r.scheduledDate,
      priority: r.priority,
      status: "upcoming" as const,
    })),
  ];

  return {
    todayISO,
    examTargetLabel: state.settings.examTargetLabel,
    examTargetDate: state.settings.examTargetDate,
    daysUntilExam,
    prepStartDate: state.settings.prepStartDate,
    dailyTargets: {
      totalMinutes: state.settings.dailyStudyTargetMinutes,
      conceptMinutes: state.settings.conceptTargetMinutes,
      numericalMinutes: state.settings.numericalTargetMinutes,
      pyqMinutes: state.settings.pyqTargetMinutes,
      revisionMinutes: state.settings.revisionTargetMinutes,
      dailyPyqTarget: state.settings.dailyPyqTarget,
      weeklyMockQuestionTarget: state.settings.weeklyMockQuestionTarget,
    },
    roadmapSummary: {
      completed: roadmapStats.completed,
      inProgress: roadmapStats.inProgress,
      notStarted: roadmapStats.notStarted,
      total: roadmapStats.total,
      percent: roadmapStats.percent,
      nextTopics,
    },
    studySummary: {
      totalHours: studyMetrics.totalHours,
      currentStreak: studyMetrics.currentStreak,
      longestStreak: studyMetrics.longestStreak,
      todayMinutes: studyMetrics.todayMinutes,
      todayQuestions: studyMetrics.todayQuestions,
      thisWeekMinutes: studyMetrics.thisWeekMinutes,
      thisMonthMinutes: studyMetrics.thisMonthMinutes,
      totalQuestionsSolved: studyMetrics.totalQuestionsSolved,
      averagePyqAccuracy: studyMetrics.averagePyqAccuracy,
      recentLogs,
    },
    subjectsProgress: subjects.map((s) => ({
      name: s.meta.name,
      completedCount: s.completedCount,
      totalTopics: s.totalTopics,
      percent: s.percent,
      numericalStrong: s.numericalStrong,
      numericalTotal: s.numericalTotal,
      remainingSample: s.remainingTopics.slice(0, 4).map((t) => t.topic),
    })),
    numericalGaps: {
      totalTopics: allNumericals.length,
      strongCount,
      practicingCount,
      notStartedCount,
      priorityGaps: priorityGaps.slice(0, 15),
    },
    mockTestsSummary: {
      totalTests: mockStats.totalTests,
      avgScorePct: mockStats.avgScorePct,
      bestScorePct: mockStats.bestScorePct,
      avgAccuracyPct: mockStats.avgAccuracyPct,
      thisWeekQuestionsAttempted: mockStats.thisWeekQuestionsAttempted,
      recurringWeakTopics: mockStats.weakTopicCounts.slice(0, 10),
      recentTests,
    },
    revisionsSummary: {
      overdueCount: revisions.overdue.length,
      dueTodayCount: revisions.dueToday.length,
      upcomingCount: revisions.upcoming.length,
      completedCount: revisions.completed.length,
      urgentItems,
    },
    schedulePreferences: {
      studyDays: state.settings.studyDays ?? [],
      restDays: state.settings.restDays ?? [],
      highPrioritySubjects: Object.entries(state.settings.subjectPriorities ?? {})
        .filter(([, p]) => p === "High")
        .map(([subject]) => subject),
    },
    pyqProgressSummary: (() => {
      const entries = Object.values(state.pyqProgress ?? {});
      return {
        trackedTopics: entries.length,
        completedTopics: entries.filter((p) => p.completed).length,
        totalSolved: entries.reduce((acc, p) => acc + (p.solvedQuestions || 0), 0),
        totalCorrect: entries.reduce((acc, p) => acc + (p.correctQuestions || 0), 0),
      };
    })(),
  };
}
